(() => {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const state = {
    lang: localStorage.getItem("portfolio_lang") || "en",
    theme: localStorage.getItem("portfolio_theme") || "dark",
    filter: "all",
    search: "",
    lightbox: { images: [], index: 0, title: "" }
  };

  const ICONS = {
    external: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    code: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    lock: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    globe: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    expand: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
    moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    layers: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`
  };

  const escapeHtml = (str) =>
    String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");

  const t = (key) => DATA.i18n[state.lang]?.[key] ?? DATA.i18n.en[key] ?? key;

  const isAr = () => state.lang === "ar";

  const pick = (obj, base) => (isAr() ? obj[`${base}Ar`] ?? obj[`${base}En`] : obj[`${base}En`]);

  function showToast(message) {
    let toast = document.getElementById("app-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "app-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.innerHTML = state.theme === "dark" ? ICONS.sun : ICONS.moon;
      btn.setAttribute("aria-label", state.theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
  }

  function applyStaticTranslations() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = isAr() ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", t(key));
    });

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.textContent = isAr() ? "EN" : "العربية";
      langBtn.setAttribute("aria-label", isAr() ? "Switch language to English" : "التبديل إلى اللغة العربية");
    }

    const heroName = document.getElementById("hero-name");
    if (heroName) heroName.textContent = isAr() ? DATA.profile.nameAr : DATA.profile.name;

    const heroRole = document.getElementById("hero-role");
    if (heroRole) heroRole.textContent = isAr() ? `${DATA.profile.roleAr} — ${DATA.profile.roleFocusAr}` : `${DATA.profile.role} — ${DATA.profile.roleFocus}`;

    const heroSummary = document.getElementById("hero-summary");
    if (heroSummary) heroSummary.textContent = isAr() ? DATA.profile.summaryAr : DATA.profile.summaryEn;

    const heroLocation = document.getElementById("hero-location");
    if (heroLocation) heroLocation.textContent = isAr() ? DATA.profile.locationAr : DATA.profile.location;
  }

  function statusBadgeHtml(statusType) {
    const map = {
      live: { cls: "badge-live", text: t("statusLive") },
      "docs-live": { cls: "badge-live", text: t("statusDocsLive") },
      offline: { cls: "badge-offline", text: t("statusOffline") },
      "frontend-only": { cls: "badge-offline", text: t("statusFrontendOnly") },
      repo: { cls: "badge-public", text: t("statusRepoOnly") }
    };
    const cfg = map[statusType] || map.repo;
    return `<span class="badge ${cfg.cls}">${escapeHtml(cfg.text)}</span>`;
  }

  function visibilityBadgeHtml(visibility) {
    const isPrivate = visibility === "private";
    return `<span class="badge ${isPrivate ? "badge-private" : "badge-public"}">${isPrivate ? ICONS.lock : ICONS.globe} ${escapeHtml(t(isPrivate ? "visibilityPrivate" : "visibilityPublic"))}</span>`;
  }

  function renderFeaturedProjects() {
    const root = document.getElementById("featured-projects-list");
    if (!root) return;

    root.innerHTML = DATA.featuredProjects
      .map((proj) => {
        const hasGallery = proj.gallery && proj.gallery.length > 0;
        const firstImg = hasGallery ? proj.gallery[0] : null;
        const firstAlt = firstImg ? (isAr() ? firstImg.altAr : firstImg.altEn) : "";
        const thumbsHtml =
          hasGallery && proj.gallery.length > 1
            ? `<div class="media-thumbs" role="group" aria-label="${escapeHtml(proj.title)} screenshots">
                ${proj.gallery
                  .map(
                    (g, idx) => `
                  <button type="button" class="thumb-btn ${idx === 0 ? "active" : ""}" data-proj="${proj.id}" data-idx="${idx}" aria-label="View screenshot ${idx + 1} for ${escapeHtml(proj.title)}">
                    <img src="${escapeHtml(g.src)}" alt="${escapeHtml(isAr() ? g.altAr : g.altEn)}" loading="lazy" />
                  </button>`
                  )
                  .join("")}
               </div>`
            : "";

        const mediaHtml = hasGallery
          ? `<div class="featured-media">
              <div class="media-stage">
                <img id="stage-img-${proj.id}" src="${escapeHtml(firstImg.src)}" alt="${escapeHtml(firstAlt)}" loading="lazy" data-lightbox-proj="${proj.id}" data-lightbox-idx="0" />
                <button type="button" class="media-zoom-btn" data-lightbox-proj="${proj.id}" data-lightbox-idx="0" aria-label="${escapeHtml(t("zoomImage"))} ${escapeHtml(proj.title)}">
                  ${ICONS.expand} <span>${escapeHtml(t("zoomImage"))}</span>
                </button>
              </div>
              ${thumbsHtml}
            </div>`
          : `<div class="featured-media">
              <div class="media-placeholder">
                <div class="media-placeholder-icon">${ICONS.layers}</div>
                <div class="media-placeholder-title">${escapeHtml(proj.title)} — ${escapeHtml(t("visibilityPrivate"))}</div>
                <p class="media-placeholder-note">${escapeHtml(
                  isAr()
                    ? "نظام خلفي خاص؛ رابط التوثيق السابق غير متاح حاليًا لذا لا تُعرض لقطات غير مطابقة."
                    : "Private backend system; its API documentation endpoint was offline during verification, so no placeholder mockup is shown."
                )}</p>
              </div>
            </div>`;

        const features = (isAr() ? proj.featuresAr : proj.featuresEn)
          .map((f) => `<li>${escapeHtml(f)}</li>`)
          .join("");

        const stack = proj.stack.map((s) => `<span class="tech-chip">${escapeHtml(s)}</span>`).join("");

        const actions = proj.links
          .map(
            (lnk) => `
            <a class="btn btn-sm ${lnk.primary ? "btn-primary" : "btn-secondary"}" href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener noreferrer">
              ${lnk.primary ? ICONS.external : ICONS.code}
              <span>${escapeHtml(isAr() ? lnk.labelAr : lnk.labelEn)}</span>
            </a>`
          )
          .join("");

        return `
          <article class="featured-card" id="project-${escapeHtml(proj.id)}">
            ${mediaHtml}
            <div class="featured-body">
              <div class="project-badges">
                <span class="badge badge-rank">#${escapeHtml(proj.rank)}</span>
                ${statusBadgeHtml(proj.statusType)}
                ${visibilityBadgeHtml(proj.visibility)}
              </div>
              <h3 class="project-title">${escapeHtml(proj.title)}</h3>
              <p class="project-tagline">${escapeHtml(pick(proj, "tagline"))}</p>
              <div class="project-meta-block">
                <p><strong>${escapeHtml(t("problemLabel"))}:</strong> ${escapeHtml(pick(proj, "problem"))}</p>
                <p><strong>${escapeHtml(t("roleLabel"))}:</strong> ${escapeHtml(pick(proj, "role"))}</p>
              </div>
              <ul class="project-features" aria-label="${escapeHtml(t("featuresLabel"))}">${features}</ul>
              <div class="tech-chips">${stack}</div>
              ${actions ? `<div class="project-actions">${actions}</div>` : ""}
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderAdditionalSelected() {
    const root = document.getElementById("additional-projects-grid");
    if (!root) return;

    root.innerHTML = DATA.additionalSelectedProjects
      .map((proj) => {
        const mediaHtml = proj.image
          ? `<img src="${escapeHtml(proj.image)}" alt="${escapeHtml(isAr() ? proj.altAr || proj.altEn : proj.altEn)}" loading="lazy" data-lightbox-single="${escapeHtml(proj.image)}" data-lightbox-title="${escapeHtml(proj.title)}" />`
          : `<div class="media-placeholder">
              <div class="media-placeholder-icon">${ICONS.code}</div>
              <div class="media-placeholder-title">${escapeHtml(t("noScreenshotTitle"))}</div>
              <p class="media-placeholder-note">${escapeHtml(t("noScreenshotNote"))}</p>
            </div>`;

        const stack = proj.stack.map((s) => `<span class="tech-chip">${escapeHtml(s)}</span>`).join("");
        const actions = proj.links
          .map(
            (lnk) => `
            <a class="btn btn-sm ${lnk.primary ? "btn-primary" : "btn-secondary"}" href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener noreferrer">
              ${lnk.primary ? ICONS.external : ICONS.code}
              <span>${escapeHtml(isAr() ? lnk.labelAr : lnk.labelEn)}</span>
            </a>`
          )
          .join("");

        return `
          <article class="project-card">
            <div class="project-card-media">${mediaHtml}</div>
            <div class="project-card-body">
              <div class="project-badges">
                ${statusBadgeHtml(proj.statusType)}
                ${visibilityBadgeHtml(proj.visibility)}
              </div>
              <h3>${escapeHtml(proj.title)}</h3>
              <p>${escapeHtml(pick(proj, "summary"))}</p>
              <p class="project-card-role">${escapeHtml(pick(proj, "role"))}</p>
              <div class="tech-chips">${stack}</div>
              <div class="project-actions">${actions}</div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderExperiences() {
    const root = document.getElementById("experience-timeline");
    if (!root) return;

    root.innerHTML = DATA.experiences
      .map((exp) => {
        const bullets = (isAr() ? exp.bulletsAr : exp.bulletsEn).map((b) => `<li>${escapeHtml(b)}</li>`).join("");
        const stack = exp.stack.map((s) => `<span class="tech-chip">${escapeHtml(s)}</span>`).join("");
        return `
          <article class="timeline-card">
            <div class="timeline-top">
              <div>
                <h3 class="timeline-role">${escapeHtml(pick(exp, "role"))}</h3>
                <div class="timeline-org">${escapeHtml(pick(exp, "org"))}</div>
              </div>
              <div class="timeline-meta">
                <span class="badge badge-rank">${escapeHtml(pick(exp, "period"))}</span>
                <span>${escapeHtml(pick(exp, "location"))}</span>
              </div>
            </div>
            <ul class="timeline-bullets">${bullets}</ul>
            <div class="tech-chips" style="margin-bottom:0">${stack}</div>
          </article>
        `;
      })
      .join("");
  }

  function renderSkills() {
    const root = document.getElementById("skills-grid");
    if (!root) return;

    root.innerHTML = DATA.skills
      .map(
        (grp) => `
        <section class="skill-group" aria-labelledby="skill-${escapeHtml(grp.key)}">
          <h3 id="skill-${escapeHtml(grp.key)}">${escapeHtml(pick(grp, "title"))}</h3>
          <ul class="skill-list">
            ${grp.items.map((item) => `<li class="skill-item">${escapeHtml(item)}</li>`).join("")}
          </ul>
        </section>
      `
      )
      .join("");
  }

  function renderEducation() {
    const root = document.getElementById("education-grid");
    if (!root) return;
    const edu = DATA.education;

    root.innerHTML = `
      <div class="info-card">
        <h3>${escapeHtml(pick(edu, "degree"))}</h3>
        <p style="color:var(--accent);font-weight:600;margin-bottom:0.4rem;">${escapeHtml(pick(edu, "university"))}</p>
        <p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:1.1rem;">${escapeHtml(pick(edu, "period"))} • ${escapeHtml(pick(edu, "location"))}</p>
        <h4 style="font-size:0.95rem;margin-bottom:0.65rem;">${escapeHtml(t("languagesTitle"))}</h4>
        <ul class="cert-list">
          ${edu.languages
            .map(
              (l) => `<li class="cert-item"><span>${escapeHtml(pick(l, "name"))}</span><span style="color:var(--text-muted)">${escapeHtml(pick(l, "level"))}</span></li>`
            )
            .join("")}
        </ul>
      </div>
      <div class="info-card">
        <h3>${escapeHtml(t("certificationsTitle"))}</h3>
        <ul class="cert-list">
          ${edu.certifications
            .map(
              (c) => `<li class="cert-item"><span>${escapeHtml(pick(c, "name"))}</span><span class="badge badge-public">${escapeHtml(c.provider)}</span></li>`
            )
            .join("")}
        </ul>
      </div>
    `;
  }

  function getAllArchiveItems() {
    const featured = DATA.featuredProjects.map((p) => ({
      title: p.title,
      category: "featured",
      visibility: p.visibility,
      statusType: p.statusType,
      summaryEn: p.problemEn,
      summaryAr: p.problemAr,
      stack: p.stack,
      image: p.gallery?.[0]?.src || null,
      altEn: p.gallery?.[0]?.altEn || p.title,
      altAr: p.gallery?.[0]?.altAr || p.title,
      links: p.links
    }));

    const selected = DATA.additionalSelectedProjects.map((p) => ({
      title: p.title,
      category: "fullstack",
      visibility: p.visibility,
      statusType: p.statusType,
      summaryEn: p.summaryEn,
      summaryAr: p.summaryAr,
      stack: p.stack,
      image: p.image,
      altEn: p.altEn || p.title,
      altAr: p.altAr || p.title,
      links: p.links
    }));

    const rest = DATA.archiveProjects.map((p) => {
      const links = [];
      if (p.liveUrl) links.push({ labelEn: "Live Demo", labelAr: "التجربة الحية", url: p.liveUrl, primary: true });
      if (p.repoUrl) links.push({ labelEn: "Source Code", labelAr: "الكود المصدري", url: p.repoUrl, primary: false });
      return {
        title: p.title,
        category: p.category,
        visibility: p.visibility,
        statusType: p.statusType,
        summaryEn: p.summaryEn,
        summaryAr: p.summaryAr,
        stack: p.stack,
        image: p.image,
        altEn: p.altEn || p.title,
        altAr: p.altEn || p.title,
        links
      };
    });

    return [...featured, ...selected, ...rest];
  }

  function renderArchiveGrid() {
    const root = document.getElementById("all-projects-grid");
    if (!root) return;

    const query = state.search.trim().toLowerCase();
    const items = getAllArchiveItems().filter((item) => {
      const catMatch =
        state.filter === "all" ||
        (state.filter === "featured" && item.category === "featured") ||
        (state.filter === "fullstack" && (item.category === "fullstack" || item.category === "featured")) ||
        (state.filter === "frontend" && item.category === "frontend");
      if (!catMatch) return false;
      if (!query) return true;
      const hay = `${item.title} ${item.summaryEn} ${item.summaryAr} ${item.stack.join(" ")}`.toLowerCase();
      return hay.includes(query);
    });

    if (items.length === 0) {
      root.innerHTML = `<p style="color:var(--text-muted);grid-column:1/-1;text-align:center;padding:2rem 0;">${escapeHtml(t("noMatches"))}</p>`;
      return;
    }

    root.innerHTML = items
      .map((item) => {
        const mediaHtml = item.image
          ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(isAr() ? item.altAr : item.altEn)}" loading="lazy" data-lightbox-single="${escapeHtml(item.image)}" data-lightbox-title="${escapeHtml(item.title)}" />`
          : `<div class="media-placeholder">
              <div class="media-placeholder-icon">${ICONS.code}</div>
              <div class="media-placeholder-title">${escapeHtml(item.title)}</div>
              <p class="media-placeholder-note">${escapeHtml(item.visibility === "private" ? t("visibilityPrivate") : t("noScreenshotTitle"))}</p>
            </div>`;
        const stack = item.stack.map((s) => `<span class="tech-chip">${escapeHtml(s)}</span>`).join("");
        const actions = item.links
          .map(
            (lnk) => `
            <a class="btn btn-sm ${lnk.primary ? "btn-primary" : "btn-secondary"}" href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener noreferrer">
              ${lnk.primary ? ICONS.external : ICONS.code}
              <span>${escapeHtml(isAr() ? lnk.labelAr : lnk.labelEn)}</span>
            </a>`
          )
          .join("");

        return `
          <article class="project-card">
            <div class="project-card-media">${mediaHtml}</div>
            <div class="project-card-body">
              <div class="project-badges">
                ${statusBadgeHtml(item.statusType)}
                ${visibilityBadgeHtml(item.visibility)}
              </div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(isAr() ? item.summaryAr : item.summaryEn)}</p>
              <div class="tech-chips">${stack}</div>
              ${actions ? `<div class="project-actions">${actions}</div>` : ""}
            </div>
          </article>
        `;
      })
      .join("");
  }

  function openLightbox(images, index, title) {
    const modal = document.getElementById("lightbox");
    if (!modal || !images.length) return;
    state.lightbox = { images, index, title };
    updateLightboxView();
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.getElementById("lightbox-close")?.focus();
  }

  function closeLightbox() {
    const modal = document.getElementById("lightbox");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.getElementById("lightbox-img")?.removeAttribute("src");
  }

  function updateLightboxView() {
    const { images, index, title } = state.lightbox;
    const item = images[index];
    if (!item) return;
    const imgEl = document.getElementById("lightbox-img");
    const titleEl = document.getElementById("lightbox-title");
    const captionEl = document.getElementById("lightbox-caption");
    const counterEl = document.getElementById("lightbox-counter");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");

    if (imgEl) {
      imgEl.src = item.src;
      imgEl.alt = isAr() ? item.altAr || item.altEn : item.altEn;
    }
    if (titleEl) titleEl.textContent = title;
    if (captionEl) captionEl.textContent = isAr() ? item.altAr || item.altEn : item.altEn;
    if (counterEl) counterEl.textContent = `${index + 1} / ${images.length}`;
    if (prevBtn) prevBtn.style.visibility = images.length > 1 ? "visible" : "hidden";
    if (nextBtn) nextBtn.style.visibility = images.length > 1 ? "visible" : "hidden";
  }

  function renderAll() {
    applyTheme();
    applyStaticTranslations();
    renderFeaturedProjects();
    renderAdditionalSelected();
    renderExperiences();
    renderSkills();
    renderEducation();
    renderArchiveGrid();
  }

  function bindEvents() {
    window.addEventListener("scroll", () => {
      document.querySelector(".site-header")?.classList.toggle("scrolled", window.scrollY > 8);
    });

    const menuToggle = document.getElementById("menu-toggle");
    const navMenu = document.getElementById("nav-menu");
    if (menuToggle && navMenu) {
      menuToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
      });
      navMenu.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          navMenu.classList.remove("open");
          menuToggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    document.getElementById("lang-toggle")?.addEventListener("click", () => {
      state.lang = state.lang === "en" ? "ar" : "en";
      localStorage.setItem("portfolio_lang", state.lang);
      renderAll();
    });

    document.getElementById("theme-toggle")?.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      localStorage.setItem("portfolio_theme", state.theme);
      applyTheme();
    });

    document.addEventListener("click", (e) => {
      const thumbBtn = e.target.closest(".thumb-btn");
      if (thumbBtn) {
        const projId = thumbBtn.dataset.proj;
        const idx = Number(thumbBtn.dataset.idx);
        const proj = DATA.featuredProjects.find((p) => p.id === projId);
        if (proj && proj.gallery[idx]) {
          const g = proj.gallery[idx];
          const stageImg = document.getElementById(`stage-img-${projId}`);
          if (stageImg) {
            stageImg.src = g.src;
            stageImg.alt = isAr() ? g.altAr : g.altEn;
            stageImg.dataset.lightboxIdx = String(idx);
          }
          const zoomBtn = thumbBtn.closest(".featured-media")?.querySelector(".media-zoom-btn");
          if (zoomBtn) zoomBtn.dataset.lightboxIdx = String(idx);
          thumbBtn.parentElement.querySelectorAll(".thumb-btn").forEach((b) => b.classList.remove("active"));
          thumbBtn.classList.add("active");
        }
        return;
      }

      const lbProjTrigger = e.target.closest("[data-lightbox-proj]");
      if (lbProjTrigger) {
        const proj = DATA.featuredProjects.find((p) => p.id === lbProjTrigger.dataset.lightboxProj);
        if (proj && proj.gallery.length) {
          openLightbox(proj.gallery, Number(lbProjTrigger.dataset.lightboxIdx || 0), proj.title);
        }
        return;
      }

      const lbSingleTrigger = e.target.closest("[data-lightbox-single]");
      if (lbSingleTrigger) {
        openLightbox(
          [{ src: lbSingleTrigger.dataset.lightboxSingle, altEn: lbSingleTrigger.alt, altAr: lbSingleTrigger.alt }],
          0,
          lbSingleTrigger.dataset.lightboxTitle || ""
        );
        return;
      }

      const copyBtn = e.target.closest("[data-copy]");
      if (copyBtn) {
        const text = copyBtn.dataset.copy;
        navigator.clipboard?.writeText(text).then(() => showToast(`${t("copiedMsg")}: ${text}`));
        return;
      }

      const filterBtn = e.target.closest(".filter-tab");
      if (filterBtn) {
        state.filter = filterBtn.dataset.filter;
        document.querySelectorAll(".filter-tab").forEach((b) => b.classList.remove("active"));
        filterBtn.classList.add("active");
        renderArchiveGrid();
      }
    });

    document.getElementById("project-search")?.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderArchiveGrid();
    });

    document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
    document.getElementById("lightbox")?.addEventListener("click", (e) => {
      if (e.target.id === "lightbox") closeLightbox();
    });
    document.getElementById("lightbox-prev")?.addEventListener("click", () => {
      const len = state.lightbox.images.length;
      if (len > 1) {
        state.lightbox.index = (state.lightbox.index - 1 + len) % len;
        updateLightboxView();
      }
    });
    document.getElementById("lightbox-next")?.addEventListener("click", () => {
      const len = state.lightbox.images.length;
      if (len > 1) {
        state.lightbox.index = (state.lightbox.index + 1) % len;
        updateLightboxView();
      }
    });

    document.addEventListener("keydown", (e) => {
      const modal = document.getElementById("lightbox");
      if (modal?.classList.contains("open")) {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") document.getElementById("lightbox-prev")?.click();
        if (e.key === "ArrowRight") document.getElementById("lightbox-next")?.click();
      } else if (e.key === "Escape" && navMenu?.classList.contains("open")) {
        navMenu.classList.remove("open");
        menuToggle?.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderAll();
    bindEvents();
  });
})();
