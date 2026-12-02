const header = document.getElementById("siteHeader");
const progressBar = document.querySelector(".scroll-progress span");
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
const filterButtons = [...document.querySelectorAll(".filter-btn")];
const workCards = [...document.querySelectorAll(".work-card")];
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCounter = document.getElementById("lightboxCounter");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const heroImage = document.querySelector(".hero-image-wrap img");

let visibleCards = workCards.slice();
let currentIndex = 0;
let lastFocusedElement = null;
let ticking = false;

const yearElement = document.getElementById("year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* ---------- 滚动进度 / 导航栏 / 首屏视差 ---------- */

function updateScrollState() {
  const scrollTop = window.scrollY;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (scrollTop / scrollable) * 100 : 0;

  if (header) header.classList.toggle("scrolled", scrollTop > 24);
  if (progressBar) progressBar.style.width = `${progress}%`;

  if (heroImage && window.innerWidth > 980 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const offset = Math.min(scrollTop, window.innerHeight) * 0.12;
    heroImage.style.transform = `translateY(calc(-4% + ${offset}px))`;
  }

  ticking = false;
}

window.addEventListener("scroll", () => {
  if (!ticking) {
    window.requestAnimationFrame(updateScrollState);
    ticking = true;
  }
}, { passive: true });

window.addEventListener("resize", updateScrollState);
updateScrollState();

/* ---------- 移动端菜单 ---------- */

if (menuToggle && mobileMenu) {
  function closeMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开菜单");
    mobileMenu.classList.remove("open");
    mobileMenu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
      return;
    }

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "关闭菜单");
    mobileMenu.classList.add("open");
    mobileMenu.setAttribute("aria-hidden", "false");
    document.body.classList.add("menu-open");
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu.classList.contains("open")) {
      closeMenu();
      menuToggle.focus();
    }
  });
}

/* ---------- 作品分类筛选 ---------- */

function cardMatchesFilter(card, filter) {
  if (filter === "all") return true;
  const tags = (card.dataset.tags || "").split(" ").filter(Boolean);
  return tags.includes(filter);
}

function updateFilterCounts() {
  filterButtons.forEach((button) => {
    const filter = button.dataset.filter;
    const count = workCards.filter((card) => cardMatchesFilter(card, filter)).length;
    const countElement = button.querySelector("span");
    if (countElement) {
      countElement.textContent = String(count).padStart(2, "0");
    }
  });
}

if (filterButtons.length && workCards.length) {
  updateFilterCounts();

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((item) => {
        const isActive = item === button;
        item.classList.toggle("active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });

      workCards.forEach((card) => {
        const show = cardMatchesFilter(card, filter);
        card.classList.toggle("hidden", !show);
        if (show) {
          card.classList.add("visible");
        }
      });

      visibleCards = workCards.filter((card) => !card.classList.contains("hidden"));
    });
  });
}

/* ---------- 作品大图灯箱 ---------- */

if (lightbox && lightboxImage && lightboxCaption && lightboxCounter && lightboxClose && lightboxPrev && lightboxNext) {
  function openLightbox(card) {
    const index = visibleCards.indexOf(card);
    if (index === -1) return;

    currentIndex = index;
    lastFocusedElement = document.activeElement;
    updateLightbox();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    lightboxImage.src = "";
    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  function updateLightbox() {
    const card = visibleCards[currentIndex];
    if (!card) return;

    const image = card.querySelector("img");
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = card.dataset.caption || image.alt;
    lightboxCounter.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(visibleCards.length).padStart(2, "0")}`;
  }

  function showPrevious() {
    if (!visibleCards.length) return;
    currentIndex = (currentIndex - 1 + visibleCards.length) % visibleCards.length;
    updateLightbox();
  }

  function showNext() {
    if (!visibleCards.length) return;
    currentIndex = (currentIndex + 1) % visibleCards.length;
    updateLightbox();
  }

  workCards.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", showPrevious);
  lightboxNext.addEventListener("click", showNext);

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("open")) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showPrevious();
    if (event.key === "ArrowRight") showNext();

    if (event.key === "Tab") {
      const focusable = [lightboxClose, lightboxPrev, lightboxNext];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/* ---------- 入场动画 ---------- */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}

// 后台标签页中 IntersectionObserver 可能不会触发，避免内容一直保持隐藏。
if (document.hidden) {
  window.setTimeout(() => {
    revealElements.forEach((element) => element.classList.add("visible"));
  }, 120);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    revealElements.forEach((element) => element.classList.add("visible"));
  }
});
