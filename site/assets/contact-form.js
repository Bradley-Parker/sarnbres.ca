(function () {
  const MESSAGES = {
    en: {
      sending: "Sending your message...",
      sent: "Thank you. Your message has been sent to our volunteer team.",
      invalid: "Please check your name, email address, and message (at least 10 characters).",
      spam: "Security verification did not pass. Please try again.",
      unconfigured: "Preview notice: the contact mailer is not configured in Cloudflare yet. Please check DEPLOYMENT.md to turn on email delivery.",
      failed: "We could not send your message right now. Please try again later."
    },
    fr: {
      sending: "Envoi de votre message en cours...",
      sent: "Merci. Votre message a été transmis à notre équipe bénévole.",
      invalid: "Veuillez vérifier votre nom, votre courriel et votre message (au moins 10 caractères).",
      spam: "La vérification de sécurité a échoué. Veuillez réessayer.",
      unconfigured: "Note d'aperçu : la messagerie n'est pas encore configurée dans Cloudflare. Consultez DEPLOYMENT.md pour activer l'envoi de courriels.",
      failed: "Impossible d'envoyer votre message pour le moment. Veuillez réessayer plus tard."
    }
  };

  function showStatus(box, variantClass, text) {
    if (!box) return;
    box.className = `alert ${variantClass}`;
    box.textContent = text;
    box.removeAttribute("hidden");
  }

  const form = document.getElementById("contact-form");
  const statusBox = document.getElementById("contact-status");
  if (!form || !statusBox) return;

  const langInput = form.querySelector('input[name="lang"]');
  const lang = langInput && langInput.value === "fr" ? "fr" : "en";
  const textMap = MESSAGES[lang];

  // Show status when redirected back from a no-JS form POST
  const params = new URLSearchParams(window.location.search);
  if (params.get("sent") === "1") {
    showStatus(statusBox, "alert-success", textMap.sent);
  } else if (params.get("status") === "invalid") {
    showStatus(statusBox, "alert-warning", textMap.invalid);
  } else if (params.get("status") === "spam") {
    showStatus(statusBox, "alert-warning", textMap.spam);
  } else if (params.get("status") === "unconfigured") {
    showStatus(statusBox, "alert-info", textMap.unconfigured);
  } else if (params.get("status") === "failed") {
    showStatus(statusBox, "alert-warning", textMap.failed);
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalLabel = submitBtn ? submitBtn.textContent : "";

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = textMap.sending;
    }

    try {
      const response = await fetch(form.getAttribute("action") || "/api/contact", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      });

      const data = await response.json().catch(function () {
        return {};
      });

      if (response.ok && data.ok) {
        showStatus(statusBox, "alert-success", data.message || textMap.sent);
        form.reset();
        if (window.turnstile && typeof window.turnstile.reset === "function") {
          window.turnstile.reset();
        }
      } else if (data.code === "MAILER_UNCONFIGURED") {
        showStatus(statusBox, "alert-info", data.message || textMap.unconfigured);
      } else if (data.code === "TURNSTILE_FAILED") {
        showStatus(statusBox, "alert-warning", data.message || textMap.spam);
      } else if (data.code === "VALIDATION_ERROR") {
        showStatus(statusBox, "alert-warning", data.message || textMap.invalid);
      } else {
        showStatus(statusBox, "alert-warning", data.message || textMap.failed);
      }
    } catch {
      showStatus(statusBox, "alert-warning", textMap.failed);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });
})();
