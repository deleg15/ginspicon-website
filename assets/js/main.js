(() => {
  "use strict";

  const header = document.getElementById("site-header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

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
    mobileDrawer.querySelectorAll(".mobile-nav-link").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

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
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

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

      const p = document.createElement("p");
      p.className = "testimonial-quote";
      p.textContent = "\u201C" + item.quote + "\u201D";
      card.appendChild(p);

      const footer = document.createElement("footer");
      if (item.author) {
        const name = document.createElement("div");
        name.className = "testimonial-author";
        name.textContent = item.author;
        footer.appendChild(name);
      }
      const metaParts = [item.role, item.company].filter(Boolean);
      if (metaParts.length > 0) {
        const role = document.createElement("div");
        role.className = "testimonial-role";
        role.textContent = metaParts.join(" · ");
        footer.appendChild(role);
      }
      card.appendChild(footer);
      tGrid.appendChild(card);
    });
    tSection.hidden = false;
  }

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
    lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => {
      el.addEventListener("click", closeLightbox);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("cf-status");
  const submitBtn = document.getElementById("cf-submit");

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
        "mailto:ginspicon@gmail.com?subject=" +
        encodeURIComponent("Project Enquiry: " + service) +
        "&body=" +
        encodeURIComponent(mailtoBody);

      try {
        const res = await fetch("https://formsubmit.co/ajax/ginspicon@gmail.com", {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data,
        });
        if (!res.ok) throw new Error("Form endpoint error");
        statusEl.className = "form-status is-success";
        statusEl.textContent = "Thank you — your enquiry has been sent. We will respond within one business day.";
        form.reset();
      } catch (_err) {
        statusEl.className = "form-status is-error";
        statusEl.innerHTML =
          'We could not submit online right now. <a href="' +
          mailtoHref +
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
