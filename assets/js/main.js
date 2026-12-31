(() => {
  "use strict";

  const cfg = window.GINSPICON_CONFIG || {};
  const BUSINESS_EMAIL = cfg.BUSINESS_EMAIL || "ginspicon@gmail.com";

  // Apply configured business email to links and the contact form
  document.querySelectorAll("[data-email-link]").forEach((a) => {
    a.setAttribute("href", "mailto:" + BUSINESS_EMAIL);
    a.textContent = BUSINESS_EMAIL;
  });
  const contactFormEl = document.getElementById("contact-form");
  if (contactFormEl) contactFormEl.setAttribute("action", "https://formsubmit.co/" + BUSINESS_EMAIL);

  // Sticky header
  const header = document.getElementById("site-header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile drawer
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const closeDrawer = () => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    mobileDrawer.hidden = true;
  };
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      menuToggle.setAttribute("aria-label", expanded ? "Open navigation menu" : "Close navigation menu");
      mobileDrawer.hidden = expanded;
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileDrawer.hidden) {
        closeDrawer();
        menuToggle.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth >= 900) closeDrawer();
    });
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // Testimonials (hidden while the data array is empty)
  const testimonials = Array.isArray(window.GINSPICON_TESTIMONIALS)
    ? window.GINSPICON_TESTIMONIALS.filter((t) => t && t.quote)
    : [];
  const tSection = document.getElementById("testimonials-section");
  const tGrid = document.getElementById("testimonials-grid");
  if (tSection && tGrid && testimonials.length > 0) {
    tGrid.innerHTML = "";
    testimonials.forEach((item) => {
      const card = document.createElement("blockquote");
      card.className = "testimonial-card";
      const para = document.createElement("p");
      para.className = "testimonial-quote";
      para.textContent = "\u201C" + item.quote + "\u201D";
      card.appendChild(para);
      const foot = document.createElement("footer");
      if (item.author) {
        const name = document.createElement("div");
        name.className = "testimonial-author";
        name.textContent = item.author;
        foot.appendChild(name);
      }
      const meta = [item.role, item.company].filter(Boolean);
      if (meta.length) {
        const role = document.createElement("div");
        role.className = "testimonial-role";
        role.textContent = meta.join(" · ");
        foot.appendChild(role);
      }
      card.appendChild(foot);
      tGrid.appendChild(card);
    });
    tSection.hidden = false;
  }

  // Portfolio filters
  const chips = document.querySelectorAll(".filter-chip");
  const portfolioCards = document.querySelectorAll("#portfolio-grid .work-card");
  if (chips.length && portfolioCards.length) {
    const status = document.getElementById("filter-status");
    document.querySelectorAll(".filter-count").forEach((el) => {
      const key = el.getAttribute("data-count-for");
      const n = key === "all" ? portfolioCards.length : Array.from(portfolioCards).filter((c) => c.dataset.category === key).length;
      el.textContent = "(" + n + ")";
    });
    const apply = (key, label) => {
      let shown = 0;
      portfolioCards.forEach((card) => {
        const match = key === "all" || card.dataset.category === key;
        card.hidden = !match;
        if (match) {
          shown++;
          card.classList.add("is-visible");
        }
      });
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === key)));
      if (status) status.textContent = "Showing " + shown + " items" + (key === "all" ? "" : " in " + label);
    };
    chips.forEach((chip) => {
      chip.addEventListener("click", () => apply(chip.dataset.filter, chip.textContent.replace(/\(\d+\)/, "").trim()));
    });
  }

  // Lightbox
  const lightbox = document.getElementById("work-lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbTitle = document.getElementById("lightbox-title");
  const lbPillar = document.getElementById("lightbox-pillar");
  const lbClose = document.getElementById("lightbox-close");
  let lastTrigger = null;
  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger) lastTrigger.focus();
  };
  if (lightbox && lbImg && lbTitle && lbPillar) {
    document.querySelectorAll(".work-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        lastTrigger = btn;
        lbImg.src = btn.dataset.full || "";
        lbImg.alt = btn.dataset.title || "";
        lbTitle.textContent = btn.dataset.title || "";
        lbPillar.textContent = btn.dataset.pillar || "";
        lightbox.hidden = false;
        document.body.style.overflow = "hidden";
        if (lbClose) lbClose.focus();
      });
    });
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => el.addEventListener("click", closeLightbox));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "Tab" && !lightbox.hidden && lbClose) {
        e.preventDefault();
        lbClose.focus();
      }
    });
  }

  // Contact form: preselect service/package from query string
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("cf-status");
  const submitBtn = document.getElementById("cf-submit");
  if (form) {
    const params = new URLSearchParams(window.location.search);
    const select = document.getElementById("cf-service");
    const serviceMap = {
      "social-media-management": "Social Media Management",
      "content-creation-design": "Content Creation & Design",
      "digital-marketing-campaigns": "Digital Marketing Campaigns",
      "social-media-advertising": "Social Media Advertising",
      "branding-strategy": "Branding & Strategy",
      "analytics-reporting": "Analytics & Reporting",
    };
    const packageMap = {
      "starter-presence": "Starter Presence package",
      "growth-engine": "Growth Engine package",
      "brand-partner": "Brand Partner package",
    };
    if (select) {
      const wanted = serviceMap[params.get("service")] || packageMap[params.get("package")];
      if (wanted) {
        Array.from(select.options).forEach((o) => {
          if (o.value === wanted) select.value = wanted;
        });
      }
    }
  }

  if (form && statusEl && submitBtn) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const company = String(data.get("company") || "").trim();
      const service = String(data.get("service") || "").trim();
      const message = String(data.get("message") || "").trim();

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      statusEl.className = "form-status";
      statusEl.textContent = "Submitting your enquiry...";

      const mailtoBody = [
        "Name: " + name,
        "Email: " + email,
        company ? "Company: " + company : "",
        "Service: " + service,
        "",
        message,
      ].filter(Boolean).join("\n");
      const mailtoHref =
        "mailto:" + BUSINESS_EMAIL + "?subject=" +
        encodeURIComponent("Project Enquiry: " + service) +
        "&body=" + encodeURIComponent(mailtoBody);

      try {
        const res = await fetch("https://formsubmit.co/ajax/" + BUSINESS_EMAIL, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || String(json.success) === "false") throw new Error("Form endpoint error");
        statusEl.className = "form-status is-success";
        statusEl.textContent = "Thank you — your enquiry has been sent. We will respond with a clear next step.";
        form.reset();
      } catch (_err) {
        statusEl.className = "form-status is-error";
        statusEl.innerHTML =
          'We could not submit online right now. <a href="' + mailtoHref +
          '">Click here to send via your email app</a> or message us on WhatsApp.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Enquiry";
      }
    });
  }

  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    const y = new Date().getFullYear();
    if (y >= 2026) yearEl.textContent = String(y);
  }
})();
