const API_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Cache-Control": "no-store",
  "Content-Type": "application/json; charset=utf-8"
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: API_HEADERS
  });
}

function redirectResponse(location) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: location,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wantsJson(request) {
  const accept = request.headers.get("Accept") || "";
  return accept.includes("application/json");
}

function localizedMessage(lang, key) {
  const messages = {
    en: {
      invalid: "Please check your name, email address, and message (at least 10 characters).",
      spam: "Verification failed. Please complete the security check and try again.",
      unconfigured: "The contact form is waiting on email settings in Cloudflare. Please see DEPLOYMENT.md or mail our Islandview office.",
      failed: "Could not deliver your message right now. Please try again later.",
      sent: "Thank you. Your message has been sent to our volunteer team."
    },
    fr: {
      invalid: "Veuillez vérifier votre nom, votre courriel et votre message (au moins 10 caractères).",
      spam: "La vérification a échoué. Veuillez compléter le contrôle de sécurité et réessayer.",
      unconfigured: "Le formulaire attend la configuration courriel dans Cloudflare. Consultez DEPLOYMENT.md ou écrivez à notre bureau d'Islandview.",
      failed: "Impossible d'envoyer votre message pour le moment. Veuillez réessayer plus tard.",
      sent: "Merci. Votre message a été transmis à notre équipe bénévole."
    }
  };
  return (messages[lang] || messages.en)[key];
}

async function parseContactPayload(request) {
  const contentType = (request.headers.get("Content-Type") || "").toLowerCase();
  if (contentType.includes("application/json")) {
    const data = await request.json();
    return {
      name: String(data.name || "").trim(),
      email: String(data.email || "").trim(),
      phone: String(data.phone || "").trim(),
      message: String(data.message || "").trim(),
      lang: data.lang === "fr" ? "fr" : "en",
      honeypot: String(data.website_url || "").trim(),
      turnstileToken: String(data["cf-turnstile-response"] || "").trim()
    };
  }

  const form = await request.formData();
  return {
    name: String(form.get("name") || "").trim(),
    email: String(form.get("email") || "").trim(),
    phone: String(form.get("phone") || "").trim(),
    message: String(form.get("message") || "").trim(),
    lang: form.get("lang") === "fr" ? "fr" : "en",
    honeypot: String(form.get("website_url") || "").trim(),
    turnstileToken: String(form.get("cf-turnstile-response") || "").trim()
  };
}

function isValidEmail(email) {
  if (!email || email.length > 160) return false;
  if (/[\r\n]/.test(email)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function verifyTurnstile(secretKey, token, remoteIp) {
  if (!token) return false;
  const body = new URLSearchParams();
  body.set("secret", secretKey);
  body.set("response", token);
  if (remoteIp) body.set("remoteip", remoteIp);

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString()
  });

  if (!res.ok) return false;
  const result = await res.json();
  return Boolean(result && result.success);
}

async function sendViaCloudflare(env, mail) {
  await env.CONTACT_EMAIL.send({
    from: { email: env.CONTACT_FROM_EMAIL, name: "SAR NB RES Website" },
    to: env.CONTACT_TO_EMAIL,
    replyTo: mail.replyTo,
    subject: mail.subject,
    text: mail.text,
    html: mail.html
  });
}

async function sendViaResend(env, mail) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: `SAR NB RES Website <${env.CONTACT_FROM_EMAIL}>`,
      to: [env.CONTACT_TO_EMAIL],
      reply_to: mail.replyTo,
      subject: mail.subject,
      text: mail.text,
      html: mail.html
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend HTTP ${res.status}: ${errText.slice(0, 120)}`);
  }
}

async function handleContactPost(request, env) {
  let payload;
  try {
    payload = await parseContactPayload(request);
  } catch {
    return jsonResponse({ ok: false, code: "BAD_REQUEST", message: localizedMessage("en", "invalid") }, 400);
  }

  const contactPath = payload.lang === "fr" ? "/fr/contact/" : "/contact/";

  // Honeypot trap: pretend success for automated bots
  if (payload.honeypot.length > 0) {
    if (wantsJson(request)) {
      return jsonResponse({ ok: true, message: localizedMessage(payload.lang, "sent") }, 200);
    }
    return redirectResponse(`${contactPath}?sent=1`);
  }

  const validName = payload.name.length >= 1 && payload.name.length <= 120;
  const validEmail = isValidEmail(payload.email);
  const validPhone = payload.phone.length <= 40;
  const validMessage = payload.message.length >= 10 && payload.message.length <= 5000;

  if (!validName || !validEmail || !validPhone || !validMessage) {
    if (wantsJson(request)) {
      return jsonResponse({ ok: false, code: "VALIDATION_ERROR", message: localizedMessage(payload.lang, "invalid") }, 400);
    }
    return redirectResponse(`${contactPath}?status=invalid`);
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const ip = request.headers.get("CF-Connecting-IP") || "";
    const passed = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, payload.turnstileToken, ip);
    if (!passed) {
      if (wantsJson(request)) {
        return jsonResponse({ ok: false, code: "TURNSTILE_FAILED", message: localizedMessage(payload.lang, "spam") }, 403);
      }
      return redirectResponse(`${contactPath}?status=spam`);
    }
  }

  const hasCloudflareMailer = Boolean(env.CONTACT_EMAIL && env.CONTACT_FROM_EMAIL && env.CONTACT_TO_EMAIL);
  const hasResendMailer = Boolean(env.RESEND_API_KEY && env.CONTACT_FROM_EMAIL && env.CONTACT_TO_EMAIL);

  if (!hasCloudflareMailer && !hasResendMailer) {
    if (wantsJson(request)) {
      return jsonResponse({ ok: false, code: "MAILER_UNCONFIGURED", message: localizedMessage(payload.lang, "unconfigured") }, 503);
    }
    return redirectResponse(`${contactPath}?status=unconfigured`);
  }

  const cleanName = payload.name.replace(/[\r\n]+/g, " ");
  const cleanPhone = payload.phone ? payload.phone.replace(/[\r\n]+/g, " ") : "Not provided";
  const subject = `[sarnbres.ca] Website Contact from ${cleanName}`;
  const text = [
    "New contact message from sarnbres.ca",
    `Language: ${payload.lang.toUpperCase()}`,
    `Name: ${cleanName}`,
    `Email: ${payload.email}`,
    `Phone: ${cleanPhone}`,
    "",
    "Message:",
    payload.message
  ].join("\n");

  const html = `
    <h2>New contact message from sarnbres.ca</h2>
    <p><strong>Language:</strong> ${escapeHtml(payload.lang.toUpperCase())}</p>
    <p><strong>Name:</strong> ${escapeHtml(cleanName)}</p>
    <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(cleanPhone)}</p>
    <hr />
    <p>${escapeHtml(payload.message).replace(/\r?\n/g, "<br />")}</p>
  `;

  try {
    if (hasCloudflareMailer) {
      await sendViaCloudflare(env, { replyTo: payload.email, subject, text, html });
    } else {
      await sendViaResend(env, { replyTo: payload.email, subject, text, html });
    }
  } catch (err) {
    console.error("Contact delivery failed:", err && (err.code || err.message || String(err)));
    if (wantsJson(request)) {
      return jsonResponse({ ok: false, code: "DELIVERY_FAILED", message: localizedMessage(payload.lang, "failed") }, 502);
    }
    return redirectResponse(`${contactPath}?status=failed`);
  }

  if (wantsJson(request)) {
    return jsonResponse({ ok: true, message: localizedMessage(payload.lang, "sent") }, 200);
  }
  return redirectResponse(`${contactPath}?sent=1`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return jsonResponse({ ok: false, code: "METHOD_NOT_ALLOWED" }, 405);
      }
      const hasEmailBinding = Boolean(env.CONTACT_EMAIL);
      const hasResendKey = Boolean(env.RESEND_API_KEY);
      const hasFromEmail = Boolean(env.CONTACT_FROM_EMAIL);
      const hasToEmail = Boolean(env.CONTACT_TO_EMAIL);
      const mailer = hasEmailBinding
        ? "cloudflare-email"
        : (hasResendKey ? "resend" : "unconfigured");
      const mailerReady = Boolean((hasEmailBinding || hasResendKey) && hasFromEmail && hasToEmail);

      return jsonResponse({
        ok: true,
        service: "sarnbres-ca",
        turnstileConfigured: Boolean(env.TURNSTILE_SECRET_KEY),
        mailer,
        mailerReady,
        contactFromConfigured: hasFromEmail,
        contactToConfigured: hasToEmail
      }, 200);
    }

    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") {
        return jsonResponse({ ok: false, code: "METHOD_NOT_ALLOWED" }, 405);
      }
      return handleContactPost(request, env);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not Found", { status: 404 });
  }
};
