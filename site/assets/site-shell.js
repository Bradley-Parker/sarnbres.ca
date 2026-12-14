(function () {
  const SHELL_COPY = {
    en: {
      skipLabel: "Skip to main content",
      brandSub: "Search and Rescue New Brunswick",
      legalName: "New Brunswick Ground Search and Rescue Association Inc. (NBGSARA)",
      emergencyText: "Emergency? Call 9-1-1 right away. Police call out our volunteer teams at no cost to you.",
      emergencyLinkText: "How callouts work",
      emergencyHref: "/activation/",
      switchLabel: "Français",
      defaultAltHref: "/fr/",
      menuLabel: "Menu",
      closeLabel: "Close",
      navLabel: "Main navigation",
      nav: [
        { id: "home", label: "Home", href: "/" },
        { id: "teams", label: "Teams", href: "/teams/" },
        { id: "join", label: "Join", href: "/join/" },
        { id: "activation", label: "Activation", href: "/activation/" },
        { id: "news", label: "News & Reports", href: "/news/" },
        { id: "support", label: "Support", href: "/support/" },
        { id: "contact", label: "Contact", href: "/contact/" }
      ],
      footerMission: "Representing New Brunswick's 9 volunteer Ground Search and Rescue teams since 1986.",
      footerLegalPrefix: "Legal Name:",
      footerNavHeading: "Quick Links",
      footerOfficeHeading: "Office & Address",
      footerEmergency: "Lost or in danger? Call 9-1-1.",
      footerTech: "Static HTML · Zero Build · Strict CSP"
    },
    fr: {
      skipLabel: "Passer au contenu principal",
      brandSub: "Recherche et Sauvetage Nouveau-Brunswick",
      legalName: "Association de recherche et de sauvetage au sol du Nouveau-Brunswick Inc. (ARSSNB)",
      emergencyText: "Urgence? Appelez le 9-1-1 tout de suite. La police mobilise nos équipes bénévoles sans frais.",
      emergencyLinkText: "Comment se fait l'appel",
      emergencyHref: "/fr/activation/",
      switchLabel: "English",
      defaultAltHref: "/",
      menuLabel: "Menu",
      closeLabel: "Fermer",
      navLabel: "Navigation principale",
      nav: [
        { id: "home", label: "Accueil", href: "/fr/" },
        { id: "teams", label: "Équipes", href: "/fr/equipes/" },
        { id: "join", label: "Rejoindre", href: "/fr/rejoindre/" },
        { id: "activation", label: "Activation", href: "/fr/activation/" },
        { id: "news", label: "Nouvelles", href: "/fr/nouvelles/" },
        { id: "support", label: "Soutenir", href: "/fr/soutenir/" },
        { id: "contact", label: "Contact", href: "/fr/contact/" }
      ],
      footerMission: "Au service des 9 équipes bénévoles de recherche et sauvetage au sol du Nouveau-Brunswick depuis 1986.",
      footerLegalPrefix: "Nom légal :",
      footerNavHeading: "Liens rapides",
      footerOfficeHeading: "Bureau et adresse",
      footerEmergency: "Personne perdue ou danger? Appelez le 9-1-1.",
      footerTech: "HTML statique · Sans compilation · CSP stricte"
    }
  };

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [key, val] of Object.entries(attrs)) {
        if (val !== null && val !== undefined) {
          node.setAttribute(key, String(val));
        }
      }
    }
    if (children) {
      for (const child of children) {
        if (typeof child === "string") {
          node.appendChild(document.createTextNode(child));
        } else if (child) {
          node.appendChild(child);
        }
      }
    }
    return node;
  }

  function safePath(href, fallback) {
    if (typeof href === "string" && href.startsWith("/")) {
      return href;
    }
    return fallback;
  }

  class SiteHeader extends HTMLElement {
    connectedCallback() {
      const lang = this.getAttribute("lang") === "fr" ? "fr" : "en";
      const current = this.getAttribute("current") || "";
      const copy = SHELL_COPY[lang];
      const altHref = safePath(this.getAttribute("alt-href"), copy.defaultAltHref);
      const homeHref = lang === "fr" ? "/fr/" : "/";

      this.textContent = "";

      const skipLink = el("a", { class: "skip-link", href: "#main-content" }, [copy.skipLabel]);

      const emergencyBar = el("div", { class: "emergency-bar", role: "region", "aria-label": "9-1-1" }, [
        el("div", { class: "container emergency-bar-inner" }, [
          el("div", { class: "emergency-bar-msg" }, [
            el("span", { class: "badge-911" }, ["9-1-1"]),
            el("span", null, [copy.emergencyText])
          ]),
          el("a", { class: "emergency-bar-link", href: copy.emergencyHref }, [`${copy.emergencyLinkText} ->`])
        ])
      ]);

      const desktopNavLinks = copy.nav.map((item) => {
        const attrs = { class: "nav-link", href: item.href };
        if (item.id === current) attrs["aria-current"] = "page";
        return el("a", attrs, [item.label]);
      });
      desktopNavLinks.push(
        el("a", { class: "lang-switch", href: altHref, hreflang: lang === "fr" ? "en-CA" : "fr-CA" }, [copy.switchLabel])
      );

      const mobileToggleBtn = el("button", {
        type: "button",
        class: "menu-toggle",
        "aria-expanded": "false",
        "aria-controls": "site-mobile-drawer"
      }, [copy.menuLabel]);

      const mobileDrawerLinks = copy.nav.map((item) => {
        const attrs = { class: "nav-link", href: item.href };
        if (item.id === current) attrs["aria-current"] = "page";
        return el("a", attrs, [item.label]);
      });

      const mobileDrawer = el("div", {
        id: "site-mobile-drawer",
        class: "mobile-drawer",
        hidden: ""
      }, [
        el("nav", { class: "mobile-drawer-list", "aria-label": copy.navLabel }, mobileDrawerLinks)
      ]);

      const headerEl = el("header", { class: "site-header" }, [
        el("div", { class: "container header-inner" }, [
          el("a", { class: "brand-link", href: homeHref }, [
            el("img", {
              class: "brand-crest",
              src: "/assets/images/sarnbres-logo.webp",
              width: "48",
              height: "48",
              alt: "SAR NB RES crest"
            }),
            el("span", null, [
              el("span", { class: "brand-title" }, ["SAR NB RES"]),
              el("br"),
              el("span", { class: "brand-sub" }, [copy.brandSub])
            ])
          ]),
          el("nav", { class: "desktop-nav", "aria-label": copy.navLabel }, desktopNavLinks),
          el("div", { class: "mobile-controls" }, [
            el("a", { class: "lang-switch", href: altHref, hreflang: lang === "fr" ? "en-CA" : "fr-CA" }, [copy.switchLabel]),
            mobileToggleBtn
          ])
        ]),
        mobileDrawer
      ]);

      function setOpen(open) {
        if (open) {
          mobileDrawer.removeAttribute("hidden");
          mobileToggleBtn.setAttribute("aria-expanded", "true");
          mobileToggleBtn.textContent = copy.closeLabel;
        } else {
          mobileDrawer.setAttribute("hidden", "");
          mobileToggleBtn.setAttribute("aria-expanded", "false");
          mobileToggleBtn.textContent = copy.menuLabel;
        }
      }

      mobileToggleBtn.addEventListener("click", function () {
        const isOpen = mobileToggleBtn.getAttribute("aria-expanded") === "true";
        setOpen(!isOpen);
      });

      headerEl.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && mobileToggleBtn.getAttribute("aria-expanded") === "true") {
          setOpen(false);
          mobileToggleBtn.focus();
        }
      });

      this.appendChild(skipLink);
      this.appendChild(emergencyBar);
      this.appendChild(headerEl);
    }
  }

  class SiteFooter extends HTMLElement {
    connectedCallback() {
      const lang = this.getAttribute("lang") === "fr" ? "fr" : "en";
      const copy = SHELL_COPY[lang];
      this.textContent = "";

      const navLinks = copy.nav.map((item) => el("a", { href: item.href }, [item.label]));

      const footer = el("footer", { class: "site-footer" }, [
        el("div", { class: "container" }, [
          el("div", { class: "footer-grid" }, [
            el("div", null, [
              el("div", { class: "footer-brand" }, [
                el("img", {
                  class: "footer-crest",
                  src: "/assets/images/sarnbres-logo.webp",
                  width: "46",
                  height: "46",
                  alt: "SAR NB RES crest"
                }),
                el("div", null, [
                  el("div", { class: "footer-brand-title" }, ["SAR NB RES"]),
                  el("div", { class: "footer-brand-sub" }, [copy.brandSub])
                ])
              ]),
              el("p", null, [copy.footerMission]),
              el("p", { class: "footer-legal" }, [
                el("strong", null, [copy.footerLegalPrefix + " "]),
                copy.legalName
              ])
            ]),
            el("div", null, [
              el("div", { class: "footer-heading" }, [copy.footerNavHeading]),
              el("nav", { class: "footer-links", "aria-label": copy.footerNavHeading }, navLinks)
            ]),
            el("div", null, [
              el("div", { class: "footer-heading" }, [copy.footerOfficeHeading]),
              el("p", null, ["3730 Route 102, Islandview, NB", el("br"), "Canada E3E 1G3"]),
              el("p", { class: "footer-emergency" }, [copy.footerEmergency]),
              el("div", { class: "social-list" }, [
                el("span", { class: "social-pill" }, ["Facebook"]),
                el("span", { class: "social-pill" }, ["Instagram"]),
                el("span", { class: "social-pill" }, ["LinkedIn"])
              ])
            ])
          ]),
          el("div", { class: "footer-bottom" }, [
            el("span", null, [`\u00A9 2026 SAR NB RES · ${copy.legalName}`]),
            el("span", null, [copy.footerTech])
          ])
        ])
      ]);

      this.appendChild(footer);
    }
  }

  if (!customElements.get("site-header")) {
    customElements.define("site-header", SiteHeader);
  }
  if (!customElements.get("site-footer")) {
    customElements.define("site-footer", SiteFooter);
  }
})();
