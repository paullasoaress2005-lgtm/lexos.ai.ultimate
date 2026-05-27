const progress = document.getElementById("scroll-progress");
const mobileProgress = document.getElementById("mobile-progress-bar");
const cursor = document.querySelector(".cursor-orbit");
const visualCard = document.querySelector(".visual-card");
const activeVisual = document.getElementById("active-visual");
const activeNumber = document.getElementById("active-number");
const activeLabel = document.getElementById("active-label");
const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const value = max > 0 ? Math.round((window.scrollY / max) * 100) : 0;
  if (progress) progress.textContent = `${value}%`;
  if (mobileProgress) {
    mobileProgress.style.width = `${value}%`;
    document.documentElement.style.setProperty("--mobile-progress", `${value}%`);
  }
}

function setActiveWork(item) {
  document.querySelectorAll(".work-item").forEach((entry) => entry.classList.remove("active"));
  item.classList.add("active");

  if (!activeVisual) return;
  visualCard?.classList.add("is-changing");

  window.setTimeout(() => {
    activeVisual.src = item.dataset.visual;
    activeVisual.alt = item.dataset.alt;
    activeNumber.textContent = item.dataset.number;
    activeLabel.textContent = item.dataset.label;
    visualCard?.classList.remove("is-changing");
  }, 180);
}

function bindWorkItems() {
  const items = document.querySelectorAll(".work-item");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveWork(entry.target);
      });
    },
    { threshold: 0.5 },
  );

  items.forEach((item) => {
    observer.observe(item);
    item.addEventListener("pointerenter", () => setActiveWork(item));
    item.addEventListener("touchstart", () => setActiveWork(item), { passive: true });
  });
}

function bindMobileDock() {
  const links = document.querySelectorAll("[data-section-link]");
  const sections = document.querySelectorAll("[data-section-id]");
  if (!links.length || !sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.dataset.sectionId;
        links.forEach((link) => {
          link.classList.toggle("is-active", link.dataset.sectionLink === id);
        });
      });
    },
    { threshold: 0.45 },
  );

  sections.forEach((section) => observer.observe(section));
}

function bindTapFeedback() {
  document.querySelectorAll("a, .method-grid article").forEach((element) => {
    element.addEventListener(
      "pointerdown",
      (event) => {
        const rect = element.getBoundingClientRect();
        element.style.setProperty("--tap-x", `${event.clientX - rect.left}px`);
        element.style.setProperty("--tap-y", `${event.clientY - rect.top}px`);
        element.classList.remove("is-tapping");
        window.requestAnimationFrame(() => element.classList.add("is-tapping"));
      },
      { passive: true },
    );

    element.addEventListener("animationend", () => {
      element.classList.remove("is-tapping");
    });
  });
}

function revealVisible() {
  const targets = document.querySelectorAll("[data-reveal]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );

  targets.forEach((target) => observer.observe(target));
}

if (motionOk) {
  const updatePointer = (event) => {
    document.documentElement.style.setProperty("--x", `${event.clientX}px`);
    document.documentElement.style.setProperty("--y", `${event.clientY}px`);
  };

  window.addEventListener("pointermove", updatePointer, { passive: true });

  window.addEventListener(
    "touchmove",
    (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      document.documentElement.style.setProperty("--x", `${touch.clientX}px`);
      document.documentElement.style.setProperty("--y", `${touch.clientY}px`);
    },
    { passive: true },
  );

  if (!coarsePointer) {
    document.querySelectorAll("a, .work-item, .visual-card").forEach((item) => {
      item.addEventListener("pointerenter", () => cursor?.classList.add("is-large"));
      item.addEventListener("pointerleave", () => cursor?.classList.remove("is-large"));
    });
  }
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

updateProgress();
bindWorkItems();
bindMobileDock();
bindTapFeedback();
revealVisible();
