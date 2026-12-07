//=============== POLICY MODAL ===============
function initPolicyModal() {
  const modal = document.getElementById("policyModal");
  if (!modal) return;

  const closeBtn = modal.querySelector(".modal-close");

  const openModal = () => {
    modal.showModal();
    document.body.classList.add("modal-open");
  };

  const closeModal = () => {
    modal.classList.add("closing");
    setTimeout(() => {
      modal.close();
      modal.classList.remove("closing");
      document.body.classList.remove("modal-open");
    }, 200);
  };

  document.querySelectorAll('a[href="#policyModal"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      openModal();
    });
  });

  closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  modal.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeModal();
  });
}

//=============== SIDENAV ===============
function initSideNav() {
  const hamburgerBtn = document.getElementById("navbar-hamburger-btn");
  const closeBtn = document.querySelector(".navbar-inner-sidenav-closebtn");
  const sidenav = document.getElementById("navbar-inner-sidenav");
  const overlay = document.getElementById("menuOverlay");
  if (!hamburgerBtn || !closeBtn || !sidenav) return;

  const openMenu = () => {
    sidenav.classList.add("is-open");
    if (overlay) overlay.classList.add("is-open");
    document.body.classList.add("menu-open");
  };

  const closeMenu = () => {
    sidenav.classList.remove("is-open");
    if (overlay) overlay.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };

  hamburgerBtn.addEventListener("click", openMenu);
  closeBtn.addEventListener("click", closeMenu);
  if (overlay) overlay.addEventListener("click", closeMenu);

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1100) closeMenu();
  });
}

//=============== SEARCH ===============
function initSearchBar() {
  const searchContainer = document.getElementById("navbar-search-container");
  const navbarSearch = document.getElementById("navbar-search");
  const navbarInputSearch = document.getElementById("navbar-input-search");
  const navbar = document.getElementById("navbar");
  if (!searchContainer || !navbarSearch || !navbarInputSearch || !navbar) return;

  navbarSearch.addEventListener("click", (e) => {
    e.preventDefault();
    searchContainer.classList.toggle("active");
    navbar.classList.toggle("search-active");

    if (searchContainer.classList.contains("active")) {
      setTimeout(() => navbarInputSearch.focus(), 300);
    } else {
      navbarInputSearch.blur();
    }
  });

  document.addEventListener("click", (e) => {
    if (!searchContainer.contains(e.target)) {
      searchContainer.classList.remove("active");
      navbar.classList.remove("search-active");
    }
  });
}

//=============== TAKE DATA FROM API ===============
const PROJECTS_API = "/api/projects";

async function fetchProjects({ page = 1, limit = 12, search = "", signal } = {}) {
  const params = new URLSearchParams({ page, limit });
  if (search) params.set("search", search);

  const response = await fetch(`${PROJECTS_API}?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Gagal memuat project (status ${response.status})`);
  }
  return response.json();
}

//=============== PROJECTS: HELPER CREATE ELEMENT ===============
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function formatDate(isoString) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(isoString));
}

//=============== PROJECTS: CREATE CARD ===============
function createCard(project) {
  const article = el("article", "projects-card");

  // --- img ---
  const imgContainer = el("div", "projects-card-img-container");
  const img = el("img");
  img.src = project.project_img;
  img.alt = project.project_title;
  img.loading = "lazy";
  imgContainer.append(img);

  // --- title ---
  const title = el("div", "projects-card-desc-title bungee");
  title.append(el("h2", "", project.project_title));

  // --- desc ---
  const body = el("div", "projects-card-desc-body inria");
  body.append(el("p", "", project.project_desc ?? ""));

  // --- date ---
  const createDate = el("div", "projects-card-desc-createdate inria");
  createDate.append(el("span", "", `Created at ${formatDate(project.created_at)}`));

  // --- btn view + difficulty tag ---
  const actions = el("div", "projects-card-desc-button inria");
  const link = el("a", "btn btn-primary", "View");
  link.href = project.project_path.startsWith("/projects/") ? project.project_path : "#";
  actions.append(link, el("span", "tag tag-primary", project.project_difficulty));

  // --- ALL TOGETHER ---
  const desc = el("div", "projects-card-desc");
  desc.append(title, body, createDate, actions);
  article.append(imgContainer, desc);
  return article;
}

// ================ PROJECTS: SUBMIT TO PAGE ================
function showMessage(text) {
  const list = document.getElementById("projects-lists");
  if (!list) return;
  list.replaceChildren(el("p", "projects-message inria", text));
}

function renderProjects(projects, search = "") {
  const list = document.getElementById("projects-lists");
  if (!list) return;

  if (projects.length === 0) {
    showMessage(search ? `No projects found for "${search}".` : "No projects found.");
    return;
  }
  list.replaceChildren(...projects.map(createCard));
}

// ================ PROJECTS: STATE & LOAD DATA ================
const PROJECTS_PER_PAGE = 5;

let currentPage = 1;
let currentSearch = "";
let projectsRequest = null;

async function loadProjects({ page = 1, search = currentSearch, showLoading = false, scrollToList = false } = {}) {
  const list = document.getElementById("projects-lists");
  if (!list) return;

  if (projectsRequest) projectsRequest.abort();
  projectsRequest = new AbortController();
  const { signal } = projectsRequest;

  if (showLoading) showMessage("Loading projects...");

  try {
    const { data, pagination } = await fetchProjects({
      page,
      limit: PROJECTS_PER_PAGE,
      search,
      signal,
    });

    if (data.length === 0 && pagination.totalPages > 0 && page > pagination.totalPages) {
      return loadProjects({ page: pagination.totalPages, search });
    }

    currentPage = pagination.page;
    currentSearch = search;
    renderProjects(data, search);
    renderPagination(pagination);

    if (scrollToList) {
      list.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } catch (error) {
    if (error.name === "AbortError") return;
    console.error(error);
    showMessage("Failed to load projects. Please try again.");
    renderPagination({ page: 1, limit: PROJECTS_PER_PAGE, total: 0, totalPages: 0 });
  }
}

function getPageItems(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

  const items = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push("...");
    items.push(p);
  });
  return items;
}

function createPageButton(label, targetPage, { disabled = false, current = false, ariaLabel } = {}) {
  const variant = current ? "btn-secondary is-current" : "btn-primary";
  const button = el("button", `btn ${variant} pagination-btn`, label);
  button.type = "button";
  button.disabled = disabled;
  button.dataset.page = targetPage;
  if (ariaLabel) button.setAttribute("aria-label", ariaLabel);
  if (current) button.setAttribute("aria-current", "page");
  return button;
}

function renderPagination({ page, limit, total, totalPages }) {
  const nav = document.getElementById("projects-pagination");
  if (!nav) return;

  if (totalPages <= 1) {
    nav.replaceChildren();
    return;
  }

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  const info = el("p", "pagination-info", `Showing ${start}–${end} of ${total}`);

  const prev = createPageButton("Prev", page - 1, {
    disabled: page === 1,
    ariaLabel: "Previous page",
  });
  const next = createPageButton("Next", page + 1, {
    disabled: page === totalPages,
    ariaLabel: "Next page",
  });

  const numbers = getPageItems(page, totalPages).map((item) => {
    if (item === "...") {
      const dots = el("span", "pagination-ellipsis", "…");
      dots.setAttribute("aria-hidden", "true");
      return dots;
    }
    return createPageButton(String(item), item, {
      current: item === page,
      ariaLabel: `Page ${item}`,
    });
  });

  nav.replaceChildren(info, prev, ...numbers, next);
}

function initPagination() {
  const nav = document.getElementById("projects-pagination");
  if (!nav) return;

  nav.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-page]");
    if (!button || button.disabled) return;

    const page = Number(button.dataset.page);
    if (!Number.isInteger(page) || page === currentPage) return;

    loadProjects({ page, scrollToList: true });
  });
}

function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ================ SEARCH: CONNECT TO API ================
function initProjectSearch() {
  const input = document.getElementById("navbar-input-search");
  if (!input) return;

  let lastSearch = "";

  const runSearch = () => {
    const term = input.value.trim();
    if (term === lastSearch) return;
    lastSearch = term;
    loadProjects({ search: term, page: 1 });
  };

  input.addEventListener("input", debounce(runSearch, 300));

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runSearch();
    }
    if (e.key === "Escape") {
      input.value = "";
      runSearch();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initPolicyModal();
  initSideNav();
  initSearchBar();
  initProjectSearch();
  initPagination();
  loadProjects({ showLoading: true });
});
