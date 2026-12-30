const pages = [
  { title: "Home", href: "index.html", text: "mission livelihoods communities" },
  { title: "About Us", href: "about.html", text: "founder story approach network" },
  { title: "Our Programs", href: "programs.html", text: "enterprise skills labs civic grants" },
  { title: "Our Impact", href: "impact.html", text: "reports outcomes stories" },
  { title: "Stories", href: "stories.html", text: "voices field notes" },
  { title: "Get Involved", href: "involved.html", text: "partner volunteer fund" },
  { title: "Contact", href: "contact.html", text: "offices email" },
  { title: "Privacy", href: "privacy.html", text: "privacy policy" },
  { title: "Terms", href: "terms.html", text: "terms of use" }
];

const menuToggle = document.querySelector("[data-menu]");
const nav = document.querySelector("[data-nav]");

function setMenu(open) {
  if (!menuToggle || !nav) return;
  nav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    setMenu(!nav.classList.contains("open"));
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });
}

const searchModal = document.querySelector("[data-search]");
const searchInput = document.querySelector("[data-search-input]");
const searchList = document.querySelector("[data-search-list]");
const searchBox = document.querySelector(".search-box");
let searchOpener = null;

function closeSearch() {
  if (!searchModal?.classList.contains("open")) return;
  searchModal.classList.remove("open");
  searchOpener?.focus();
}

function renderSearch(query = "") {
  if (!searchList) return;
  const q = query.trim().toLowerCase();
  const matches = pages.filter((page) =>
    `${page.title} ${page.text}`.toLowerCase().includes(q)
  );
  searchList.innerHTML = matches.length
    ? matches.map((page) => `<li><a href="${page.href}">${page.title}</a></li>`).join("")
    : "<li>No matching pages.</li>";
}

if (searchBox && !searchBox.querySelector("[data-search-close]")) {
  const close = document.createElement("button");
  close.type = "button";
  close.className = "search-close";
  close.dataset.searchClose = "";
  close.textContent = "Close";
  searchBox.prepend(close);
  close.addEventListener("click", closeSearch);
}

document.querySelectorAll("[data-open-search]").forEach((button) => {
  button.addEventListener("click", () => {
    searchOpener = button;
    setMenu(false);
    searchModal?.classList.add("open");
    renderSearch("");
    searchInput?.focus();
  });
});

searchModal?.addEventListener("click", (event) => {
  if (event.target === searchModal) closeSearch();
});

searchInput?.addEventListener("input", (event) => {
  renderSearch(event.target.value);
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeSearch();
  setMenu(false);
});

document.querySelectorAll("form[data-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    if (location.protocol !== "file:") return;
    event.preventDefault();
    const notice = form.querySelector("[data-notice]");
    notice?.classList.add("show");
    form.reset();
  });
});

const sent = new URLSearchParams(location.search).get("sent");
if (sent === "1" || sent === "0") {
  const notice = document.querySelector("[data-notice]");
  if (notice) {
    if (sent === "0") {
      notice.textContent = notice.dataset.err || "We could not send that. Please try again.";
      notice.classList.add("error");
    }
    notice.classList.add("show");
  }
}

document.querySelectorAll("[data-filters]").forEach((bar) => {
  const buttons = [...bar.querySelectorAll("button")];
  const cards = [...document.querySelectorAll("[data-program]")];
  const empty = document.querySelector("[data-empty]");

  function apply(filter) {
    buttons.forEach((item) => {
      const on = item.dataset.filter === filter;
      item.classList.toggle("active", on);
      item.setAttribute("aria-pressed", String(on));
    });
    cards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.program !== filter;
    });
    const visible = cards.filter((card) => !card.hidden).length;
    empty?.classList.toggle("show", visible === 0);
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";
      apply(filter);
      const next = filter === "all" ? location.pathname : `#${filter}`;
      history.replaceState(null, "", next);
    });
  });

  const hash = location.hash.replace("#", "");
  if (buttons.some((button) => button.dataset.filter === hash)) apply(hash);
});

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Private browsing can block storage. The banner can simply close. */
  }
}

if (storageGet("bagh-cookie") !== "ok" && !document.querySelector("[data-cookie]")) {
  const aside = document.createElement("aside");
  aside.className = "cookie";
  aside.dataset.cookie = "";
  aside.innerHTML = '<p>We store a single preference in this browser so this note stays closed. Read the <a href="privacy.html">privacy note</a>.</p><button class="btn" type="button" data-cookie-accept>Accept</button>';
  document.body.appendChild(aside);
}

const cookie = document.querySelector("[data-cookie]");
if (cookie && storageGet("bagh-cookie") === "ok") cookie.remove();
document.querySelector("[data-cookie-accept]")?.addEventListener("click", () => {
  storageSet("bagh-cookie", "ok");
  cookie?.remove();
});

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());
