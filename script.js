const progress = document.getElementById("scroll-progress");
const cursor = document.querySelector(".cursor-orbit");
const visualCard = document.querySelector(".visual-card");
const activeVisual = document.getElementById("active-visual");
const activeNumber = document.getElementById("active-number");
const activeLabel = document.getElementById("active-label");
const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const value = max > 0 ? Math.round((window.scrollY / max) * 100) : 0;
  if (progress) progress.textContent = `${value}%`;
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
  window.addEventListener("pointermove", (event) => {
    document.documentElement.style.setProperty("--x", `${event.clientX}px`);
    document.documentElement.style.setProperty("--y", `${event.clientY}px`);
  });

  document.querySelectorAll("a, .work-item, .visual-card").forEach((item) => {
    item.addEventListener("pointerenter", () => cursor?.classList.add("is-large"));
    item.addEventListener("pointerleave", () => cursor?.classList.remove("is-large"));
  });
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

updateProgress();
bindWorkItems();
revealVisible();
