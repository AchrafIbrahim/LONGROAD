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

async function fetchProjects({ page = 1, limit = 12, search = "" } = {}) {
  const params = new URLSearchParams({ page, limit });
  if (search) params.set("search", search);

  const response = await fetch(`${PROJECTS_API}?${params}`);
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

function renderProjects(projects) {
  const list = document.getElementById("projects-lists");
  if (!list) return;

  if (projects.length === 0) {
    showMessage("No projects found.");
    return;
  }
  list.replaceChildren(...projects.map(createCard));
}

async function loadProjects() {
  if (!document.getElementById("projects-lists")) return;

  showMessage("Loading projects...");
  try {
    const { data } = await fetchProjects({ limit: 50 });
    renderProjects(data);
  } catch (error) {
    console.error(error);
    showMessage("Failed to load projects. Please try again.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initPolicyModal();
  initSideNav();
  initSearchBar();
  loadProjects();
});
