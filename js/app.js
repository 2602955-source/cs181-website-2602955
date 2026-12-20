/* Chai & Crumbs - Main JavaScript */
const THEME_KEY = "chai_crumbs_theme";
let allItems = [];
let activeCategory = "All";

/* BOM: Current Year & Back to Top */
const setupFooterHelpers = () => {
  const yearSpan = document.getElementById("current-year");
  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }

  const backToTopBtn = document.getElementById("back-to-top");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
};

/* Mobile Menu Toggle */
const setupMobileMenu = () => {
  const menuBtn = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  if (!menuBtn || !nav) {
    return;
  }

  menuBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });
};

/* Dark Mode with localStorage */
const setupThemeToggle = () => {
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem(THEME_KEY);

  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    if (themeBtn) {
      themeBtn.textContent = "Light Mode";
    }
  }

  if (!themeBtn) {
    return;
  }

  themeBtn.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    themeBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
  });
};

/* Gallery: Render cards safely with createElement & textContent */
const renderMenuItems = (items) => {
  const grid = document.getElementById("menu-grid");
  const status = document.getElementById("menu-status");
  if (!grid || !status) {
    return;
  }

  grid.textContent = "";

  if (items.length === 0) {
    status.textContent = "No menu items match your filter.";
    return;
  }

  status.textContent = `Showing ${items.length} item${items.length === 1 ? "" : "s"}.`;

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card menu-card";

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.name;

    const meta = document.createElement("div");
    meta.className = "menu-meta";

    const category = document.createElement("span");
    category.textContent = item.category;

    const price = document.createElement("span");
    price.className = "price";
    price.textContent = `PKR ${item.price}`;

    meta.append(category, price);

    const title = document.createElement("h3");
    title.textContent = item.name;

    const desc = document.createElement("p");
    desc.textContent = item.description;

    card.append(img, meta, title, desc);
    grid.append(card);
  });
};

/* Gallery: Filter & Search */
const applyFilters = () => {
  const searchInput = document.getElementById("search-input");
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

  const filtered = allItems.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesQuery =
      query === "" ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  renderMenuItems(filtered);
};

/* Gallery: Fetch JSON with async/await and try/catch */
const loadMenuData = async () => {
  const grid = document.getElementById("menu-grid");
  const status = document.getElementById("menu-status");
  if (!grid || !status) {
    return;
  }

  try {
    status.textContent = "Loading menu...";
    const response = await fetch("data/items.json");
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
    allItems = await response.json();
    renderMenuItems(allItems);
  } catch (error) {
    status.textContent = "Could not load menu items. Open with Live Server or GitHub Pages.";
    console.error("Failed to fetch menu items:", error);
  }

  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category || "All";
      applyFilters();
    });
  });

  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }
};

/* Contact Form Validation */
const setupContactForm = () => {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  if (!form || !feedback) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("full-name").value.trim();
    const email = document.getElementById("email").value.trim();
    const inquiry = document.getElementById("inquiry-type").value;
    const message = document.getElementById("message").value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name === "" || email === "" || inquiry === "" || message === "") {
      feedback.textContent = "Please fill in all required fields before submitting.";
      feedback.className = "form-feedback error";
      return;
    }

    if (!emailPattern.test(email)) {
      feedback.textContent = "Please enter a valid email address.";
      feedback.className = "form-feedback error";
      return;
    }

    feedback.textContent = `Thank you, ${name}! Your ${inquiry.toLowerCase()} message has been received.`;
    feedback.className = "form-feedback success";
    form.reset();
  });
};

/* Initialize */
document.addEventListener("DOMContentLoaded", () => {
  setupFooterHelpers();
  setupMobileMenu();
  setupThemeToggle();
  loadMenuData();
  setupContactForm();
});
