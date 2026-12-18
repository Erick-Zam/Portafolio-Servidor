import { PROFILE, EXPERIENCE, EDUCATION, SKILL_CATEGORIES, PROJECTS } from "./data.js";
import { getTechIcon, UI_ICONS } from "./icons.js";

const state = {
  activeSkillCategory: SKILL_CATEGORIES[0].id,
  activeProjectCategory: "Todos",
  searchQuery: "",
  viewMode: "grid"
};

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "style") node.setAttribute("style", value);
    else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value !== null && value !== undefined) {
      node.setAttribute(key, String(value));
    }
  }
  for (const child of children) {
    if (child !== null && child !== undefined) {
      node.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
  }
  return node;
}

function svgNode(markup) {
  const template = document.createElement("template");
  template.innerHTML = markup.trim();
  return template.content.firstElementChild;
}

let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
}

/* Theme toggle */
function initTheme() {
  const btn = document.getElementById("theme-toggle");

  function syncTitle() {
    const isDark = document.documentElement.dataset.theme === "dark";
    btn.title = isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
    btn.setAttribute("aria-label", btn.title);
  }

  syncTitle();

  btn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch (_) {
      // Ignore storage errors in restricted environments
    }
    syncTitle();
  });
}

/* Profile & stats */
function renderProfile() {
  document.getElementById("hero-status").textContent = PROFILE.status;
  document.getElementById("hero-role").textContent = PROFILE.role;
  document.getElementById("hero-tagline").textContent = PROFILE.tagline;
  document.getElementById("hero-exp").textContent = PROFILE.yearsExp;
  document.getElementById("cv-link").href = PROFILE.cvUrl;
  document.getElementById("link-github").href = PROFILE.social.github;
  document.getElementById("link-linkedin").href = PROFILE.social.linkedin;
  document.getElementById("link-email").href = `mailto:${PROFILE.email}`;
  document.getElementById("contact-email").textContent = PROFILE.email;
  document.getElementById("contact-location").textContent = PROFILE.location;
  document.getElementById("current-year").textContent = String(new Date().getFullYear());

  const statsGrid = document.getElementById("stats-grid");
  statsGrid.replaceChildren(
    ...PROFILE.stats.map((s) =>
      el("div", {}, [
        el("div", { class: "stat-value", text: s.value }),
        el("div", { class: "stat-label", text: s.label })
      ])
    )
  );
}

/* Skills tabs with brand SVG icons */
function renderSkills() {
  const tabsContainer = document.getElementById("skill-tabs");
  const grid = document.getElementById("skills-grid");

  tabsContainer.replaceChildren(
    ...SKILL_CATEGORIES.map((cat) =>
      el("button", {
        type: "button",
        class: "tab-btn",
        role: "tab",
        "aria-selected": String(cat.id === state.activeSkillCategory),
        text: `${cat.label} (${cat.items.length})`,
        onClick: () => {
          state.activeSkillCategory = cat.id;
          renderSkills();
        }
      })
    )
  );

  const active = SKILL_CATEGORIES.find((c) => c.id === state.activeSkillCategory) || SKILL_CATEGORIES[0];
  grid.replaceChildren(
    ...active.items.map((tech) => {
      const icon = getTechIcon(tech);
      return el("div", { class: "skill-card" }, [
        el("div", { class: "skill-icon-wrap", style: `color: ${icon.color};` }, [
          svgNode(icon.svg)
        ]),
        el("span", { class: "skill-name", text: tech })
      ]);
    })
  );
}

/* Projects */
function getProjectCategories() {
  const unique = Array.from(new Set(PROJECTS.map((p) => p.category)));
  return ["Todos", ...unique];
}

function renderProjectFilters() {
  const container = document.getElementById("project-filters");
  container.replaceChildren(
    ...getProjectCategories().map((cat) =>
      el("button", {
        type: "button",
        class: "tab-btn",
        "aria-selected": String(cat === state.activeProjectCategory),
        text: cat,
        onClick: () => {
          state.activeProjectCategory = cat;
          renderProjectFilters();
          renderProjects();
        }
      })
    )
  );
}

function renderProjects() {
  const grid = document.getElementById("projects-grid");
  grid.classList.toggle("list-view", state.viewMode === "list");

  const query = state.searchQuery.trim().toLowerCase();
  const filtered = PROJECTS.filter((project) => {
    const matchesCat = state.activeProjectCategory === "Todos" || project.category === state.activeProjectCategory;
    if (!matchesCat) return false;
    if (!query) return true;
    const haystack = [
      project.title,
      project.description,
      project.category,
      ...(project.technologies || [])
    ].join(" ").toLowerCase();
    return haystack.includes(query);
  });

  if (filtered.length === 0) {
    grid.replaceChildren(
      el("div", { class: "empty-state", text: "No se encontraron proyectos con ese filtro." })
    );
    return;
  }

  grid.replaceChildren(
    ...filtered.map((project) => {
      const visibleTechs = (project.technologies || []).slice(0, 5);
      const extraCount = (project.technologies || []).length - visibleTechs.length;

      const techChips = visibleTechs.map((t) => el("span", { class: "tech-pill", text: t }));
      if (extraCount > 0) {
        techChips.push(el("span", { class: "tech-pill", text: `+${extraCount}` }));
      }

      const actions = [
        el(
          "button",
          {
            type: "button",
            class: "btn btn-primary",
            onClick: () => openProjectDialog(project)
          },
          [svgNode(UI_ICONS.eye), el("span", { text: "Ver detalle" })]
        )
      ];

      if (project.githubUrl && !project.isPrivate) {
        actions.push(
          el(
            "a",
            {
              class: "btn btn-outline",
              href: project.githubUrl,
              target: "_blank",
              rel: "noopener noreferrer"
            },
            [svgNode(UI_ICONS.github), el("span", { text: "GitHub" })]
          )
        );
      }

      return el("article", { class: "project-card" }, [
        el("div", { class: "project-top" }, [
          el("span", { class: "category-tag", text: project.category }),
          el("span", { class: "year-tag", text: String(project.year) })
        ]),
        el("h3", { class: "project-title", text: project.title }),
        el("p", { class: "project-desc", text: project.description }),
        el("div", { class: "tech-list" }, techChips),
        el("div", { class: "project-footer" }, actions)
      ]);
    })
  );
}

/* Native Dialog */
function openProjectDialog(project) {
  const dialog = document.getElementById("project-dialog");
  document.getElementById("dialog-category").textContent = project.category;
  document.getElementById("dialog-year").textContent = String(project.year);
  document.getElementById("dialog-title").textContent = project.title;

  const body = document.getElementById("dialog-body");
  const nodes = [
    el("p", { style: "margin:0; color:var(--fg-muted);", text: project.description }),
    el("div", {}, [
      el("h3", { class: "dialog-section-title", text: "Tecnologías" }),
      el("div", { class: "tech-list" }, (project.technologies || []).map((t) => el("span", { class: "tech-pill", text: t })))
    ])
  ];

  if (project.features && project.features.length > 0) {
    nodes.push(
      el("div", {}, [
        el("h3", { class: "dialog-section-title", text: "Funcionalidades clave" }),
        el("ul", { class: "feature-list" }, project.features.map((f) => el("li", { text: f })))
      ])
    );
  }

  if (project.architecture && project.architecture.length > 0) {
    nodes.push(
      el("div", {}, [
        el("h3", { class: "dialog-section-title", text: "Arquitectura" }),
        el(
          "div",
          { class: "arch-grid" },
          project.architecture.map((item) =>
            el("div", { class: "arch-item" }, [
              el("strong", { text: item.title }),
              el("span", { text: item.detail })
            ])
          )
        )
      ])
    );
  }

  body.replaceChildren(...nodes);

  const footer = document.getElementById("dialog-footer");
  const footerNodes = [];

  if (project.githubUrl) {
    footerNodes.push(
      el(
        "a",
        {
          class: "btn btn-outline",
          href: project.githubUrl,
          target: "_blank",
          rel: "noopener noreferrer"
        },
        [
          svgNode(UI_ICONS.github),
          el("span", { text: project.isPrivate ? "Repositorio en GitHub (Privado)" : "Ver código en GitHub" }),
          svgNode(UI_ICONS.external)
        ]
      )
    );
  }

  footerNodes.push(
    el("button", {
      type: "button",
      class: "btn btn-primary",
      text: "Cerrar",
      onClick: () => dialog.close()
    })
  );

  footer.replaceChildren(...footerNodes);
  dialog.showModal();
}

function initDialog() {
  const dialog = document.getElementById("project-dialog");
  document.getElementById("dialog-close").addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}

/* Experience & Education */
function renderTimeline() {
  const expList = document.getElementById("experience-list");
  expList.replaceChildren(
    ...EXPERIENCE.map((item) =>
      el("article", { class: "timeline-card" }, [
        el("span", { class: "timeline-period", text: item.period }),
        el("h3", { text: item.role }),
        el("p", { class: "timeline-org", text: item.organization }),
        el("p", { text: item.summary })
      ])
    )
  );

  const eduList = document.getElementById("education-list");
  eduList.replaceChildren(
    ...EDUCATION.map((item) =>
      el("article", { class: "timeline-card" }, [
        el("span", { class: "timeline-period", text: item.period }),
        el("h3", { text: item.title }),
        el("p", { class: "timeline-org", text: item.institution }),
        el("p", { text: item.note })
      ])
    )
  );
}

/* Controls & Contact */
function initControls() {
  const searchInput = document.getElementById("project-search");
  searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderProjects();
  });

  const gridBtn = document.getElementById("view-grid");
  const listBtn = document.getElementById("view-list");

  gridBtn.addEventListener("click", () => {
    state.viewMode = "grid";
    gridBtn.setAttribute("aria-pressed", "true");
    listBtn.setAttribute("aria-pressed", "false");
    renderProjects();
  });

  listBtn.addEventListener("click", () => {
    state.viewMode = "list";
    gridBtn.setAttribute("aria-pressed", "false");
    listBtn.setAttribute("aria-pressed", "true");
    renderProjects();
  });

  document.getElementById("copy-email-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      showToast("Correo copiado al portapapeles");
    } catch (_) {
      showToast(PROFILE.email);
    }
  });

  document.getElementById("contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();

    const subject = encodeURIComponent(`Contacto desde portafolio — ${name}`);
    const body = encodeURIComponent(`Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${message}`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    showToast("Abriendo cliente de correo...");
  });
}

/* Init */
initTheme();
renderProfile();
renderSkills();
renderProjectFilters();
renderProjects();
renderTimeline();
initDialog();
initControls();
