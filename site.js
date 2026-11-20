const player = document.querySelector("#player");
const video = player.querySelector("video");
const videoStatus = player.querySelector(".video-status");
const stage = document.querySelector(".hero-stage");
const hero = document.querySelector(".hero");
const film = document.querySelector(".hero-film");
const motionToggle = document.querySelector(".motion-toggle");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let motionPaused = false;
let lastTrigger;
let animationFrame;

function updateHero() {
  animationFrame = undefined;
  const bounds = hero.getBoundingClientRect();
  const travel = hero.offsetHeight - stage.offsetHeight;
  const headerHeight = document.querySelector(".header").offsetHeight;
  const scroll = Math.max(0, headerHeight - bounds.top);
  const progress = travel > 0 ? Math.min(1, scroll / travel) : 0;
  stage.style.setProperty("--shift", motionPaused || reducedMotion.matches ? 0 : progress);
  const visible = bounds.bottom > 0 && bounds.top < innerHeight;
  if (visible && !player.open && !motionPaused && !reducedMotion.matches) {
    if (film.paused) film.play().catch(() => {});
  } else {
    film.pause();
  }
}

function queueHeroUpdate() {
  if (animationFrame === undefined) animationFrame = requestAnimationFrame(updateHero);
}

function updateMotionPreference() {
  motionToggle.hidden = reducedMotion.matches;
  motionToggle.textContent = motionPaused ? "Resume background motion" : "Pause background motion";
  queueHeroUpdate();
}

motionToggle.addEventListener("click", () => {
  motionPaused = !motionPaused;
  updateMotionPreference();
});
reducedMotion.addEventListener("change", updateMotionPreference);
window.addEventListener("scroll", queueHeroUpdate, { passive: true });
window.addEventListener("resize", queueHeroUpdate);
updateMotionPreference();

document.querySelectorAll("[data-video]").forEach(button => {
  button.addEventListener("click", () => {
    lastTrigger = button;
    videoStatus.hidden = true;
    player.querySelector("#player-title").textContent = button.dataset.title;
    video.src = new URL(button.dataset.video, document.baseURI).href;
    player.showModal();
    film.pause();
    video.play().catch(() => {});
  });
});

video.addEventListener("error", () => {
  if (player.open) videoStatus.hidden = false;
});
player.querySelector(".close").addEventListener("click", () => player.close());
player.addEventListener("close", () => {
  video.pause();
  video.removeAttribute("src");
  video.load();
  lastTrigger?.focus({ preventScroll: true });
  queueHeroUpdate();
});

const filters = document.querySelectorAll("[data-filter]");
const projects = document.querySelectorAll("[data-group]");
filters.forEach(filter => {
  filter.addEventListener("click", () => {
    const selected = filter.dataset.filter;
    filters.forEach(button => button.setAttribute("aria-pressed", String(button === filter)));
    projects.forEach(project => {
      project.hidden = selected !== "all" && project.dataset.group !== selected;
    });
  });
});

const form = document.querySelector("#contactForm");
const status = document.querySelector("#form-status");
form.append(status);
form.addEventListener("submit", async event => {
  event.preventDefault();
  const submit = form.querySelector("button");
  submit.disabled = true;
  status.textContent = "Sending…";
  try {
    const response = await fetch(form.action, { method: "POST", body: new FormData(form) });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error("Form submission failed");
    form.reset();
    status.textContent = "Message sent.";
  } catch {
    status.textContent = "Message could not be sent. Please try again or use the email link.";
  } finally {
    submit.disabled = false;
  }
});
