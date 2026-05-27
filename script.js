const pages = [...document.querySelectorAll(".page")];
const navLinks = [...document.querySelectorAll("[data-route]")];
const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".nav");
const pageTransition = document.querySelector(".page-transition");
const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");
const navIndicator = document.querySelector(".nav-indicator");
const heroSlides = [...document.querySelectorAll(".hero-slide")];
const slideButtons = [...document.querySelectorAll("[data-slide]")];
const heroSlider = document.querySelector(".hero-slider");
const logoMarquee = document.querySelector(".logo-marquee");
const langButtons = [...document.querySelectorAll("[data-lang]")];
const translatableItems = [...document.querySelectorAll("[data-en][data-id]")];
const pillarModal = document.querySelector(".pillar-modal");
const pillarModalBackdrop = document.querySelector(".pillar-modal__backdrop");
const pillarModalClose = document.querySelector(".pillar-modal__close");
const musicWidget = document.querySelector(".music-widget");
const musicToggle = document.querySelector(".music-toggle");
const musicPlayButton = document.querySelector('[data-music="play"]');
const musicStopButton = document.querySelector('[data-music="stop"]');
const musicNextButton = document.querySelector('[data-music="next"]');
const musicPrevButton = document.querySelector('[data-music="prev"]');
const musicVolume = document.querySelector(".music-volume");
const waFloat = document.querySelector(".wa-float");
let currentSlide = 0;
let slideTimer;
let lastPointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let activeLanguage = "en";
let audioContext;
let masterGain;
let ambientNodes = [];
let ambientTrack = 0;
let isMusicPlaying = false;
let musicCloseTimer;

const pillarContent = {
  creative: {
    eyebrow: "IDO Creative · The Brand Experience",
    title: "Make the market trust you before the first conversation.",
    copy: "Brand identity, content production, and visual direction shaped to make your business feel premium, clear, and memorable.",
    items: ["Brand Identity", "Content Production", "Visual Strategy"],
    color: "#ff6a3d"
  },
  tech: {
    eyebrow: "IDO Tech & Systems · The Operating Engine",
    title: "Turn messy operations into a digital system that scales.",
    copy: "Websites, applications, dashboards, and enterprise tools that centralize workflow, reduce leaks, and keep the business moving 24/7.",
    items: ["UI/UX Design", "Corporate Web", "Enterprise Solutions"],
    color: "#00786a"
  },
  growth: {
    eyebrow: "IDO Growth & Marketing · The Revenue Fuel",
    title: "Move from attention to measurable traction.",
    copy: "Performance marketing, social media, campaigns, and KOL activation designed to turn spend into learning, leads, sales, and ROI.",
    items: ["Performance Marketing", "Social Media", "Campaign & KOL"],
    color: "#74d66d"
  }
};
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
      }
    });
  },
  { threshold: 0.14 }
);

function observeCurrentPage() {
  document.querySelectorAll(".page.active .reveal, .footer.reveal").forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 70, 280)}ms`;
    [...item.children].forEach((child, childIndex) => {
      child.style.transitionDelay = `${Math.min(childIndex * 90, 540)}ms`;
    });
    revealObserver.observe(item);
  });
}

function updateNavIndicator() {
  const active = document.querySelector(".nav-links a.active");
  if (!active || !navIndicator) return;
  const navRect = active.parentElement.getBoundingClientRect();
  const activeRect = active.getBoundingClientRect();
  navIndicator.style.opacity = "1";
  navIndicator.style.width = `${Math.max(6, activeRect.width)}px`;
  navIndicator.style.transform = `translateX(${activeRect.left - navRect.left}px)`;
}

function applyRoute(route) {
  const target = document.getElementById(route) ? route : "home";

  pages.forEach((page) => {
    page.classList.toggle("active", page.id === target);
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.route === target);
  });

  document.querySelectorAll(".reveal").forEach((item) => {
    if (!item.closest(".footer")) item.classList.remove("in-view");
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
  if (nav) nav.classList.remove("open");
  observeCurrentPage();
  updateParallax();
  requestAnimationFrame(updateNavIndicator);

  if (target === "portfolio") {
    animateCounter();
  }
}

function setRoute(route, animate = true) {
  if (!animate || !pageTransition) {
    applyRoute(route);
    return;
  }

  pageTransition.style.setProperty("--tx", `${lastPointer.x}px`);
  pageTransition.style.setProperty("--ty", `${lastPointer.y}px`);
  pageTransition.classList.add("active");
  window.setTimeout(() => {
    applyRoute(route);
    window.setTimeout(() => pageTransition.classList.remove("active"), 180);
  }, 360);
}

function animateCounter() {
  const counter = document.querySelector("[data-count]");
  if (!counter || counter.dataset.done) return;
  counter.dataset.done = "true";
  const max = Number(counter.dataset.count);
  let current = 0;
  const tick = () => {
    current += Math.ceil(max / 28);
    if (current >= max) {
      counter.textContent = `${max}+`;
      return;
    }
    counter.textContent = `${current}+`;
    requestAnimationFrame(tick);
  };
  tick();
}

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const route = link.dataset.route;
    history.pushState(null, "", `#${route}`);
    setRoute(route);
  });
});

langButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const lang = button.dataset.lang || "en";
    setLanguage(lang);
  });
});

function setLanguage(lang) {
  activeLanguage = lang === "id" ? "id" : "en";
  document.documentElement.lang = activeLanguage;
  document.body.dataset.lang = activeLanguage;
  translatableItems.forEach((item) => {
    const value = item.dataset[activeLanguage];
    if (value) item.innerHTML = value;
  });
  langButtons.forEach((item) => item.classList.toggle("active", item.dataset.lang === activeLanguage));
}

function openPillarModal(key) {
  const content = pillarContent[key];
  if (!pillarModal || !content) return;
  pillarModal.style.setProperty("--pillar-color", content.color);
  pillarModal.querySelector(".pillar-modal__eyebrow").textContent = content.eyebrow;
  pillarModal.querySelector("#pillar-modal-title").textContent = content.title;
  pillarModal.querySelector(".pillar-modal__copy").textContent = content.copy;
  pillarModal.querySelector(".pillar-modal__list").innerHTML = content.items.map((item) => `<span>${item}</span>`).join("");
  pillarModal.classList.add("active");
  pillarModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  window.setTimeout(() => pillarModalClose?.focus(), 120);
}

function closePillarModal() {
  if (!pillarModal) return;
  pillarModal.classList.remove("active");
  pillarModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

document.querySelectorAll("[data-pillar]").forEach((card) => {
  card.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    openPillarModal(card.dataset.pillar);
  });
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPillarModal(card.dataset.pillar);
    }
  });
});

pillarModalBackdrop?.addEventListener("click", closePillarModal);
pillarModalClose?.addEventListener("click", closePillarModal);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePillarModal();
});

function setSlide(index) {
  if (!heroSlides.length) return;
  currentSlide = (index + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === currentSlide);
  });
  slideButtons.forEach((button, buttonIndex) => {
    button.classList.toggle("active", buttonIndex === currentSlide);
  });
}

function startSlider() {
  window.clearInterval(slideTimer);
  slideTimer = window.setInterval(() => setSlide(currentSlide + 1), 7000);
}

slideButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setSlide(Number(button.dataset.slide));
    startSlider();
  });
});

function bindSwipeSlider(element, onSwipe) {
  if (!element) return;
  let startX = 0;
  let startY = 0;
  let isDown = false;

  element.addEventListener("pointerdown", (event) => {
    isDown = true;
    startX = event.clientX;
    startY = event.clientY;
    element.setPointerCapture?.(event.pointerId);
    element.classList.add("dragging");
  });

  element.addEventListener("pointerup", (event) => {
    if (!isDown) return;
    isDown = false;
    element.classList.remove("dragging");
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      onSwipe(deltaX < 0 ? 1 : -1);
    }
  });

  element.addEventListener("pointercancel", () => {
    isDown = false;
    element.classList.remove("dragging");
  });
}

bindSwipeSlider(heroSlider, (direction) => {
  setSlide(currentSlide + direction);
  startSlider();
});

function bindDragScroll(element) {
  if (!element) return;
  let isDown = false;
  let startX = 0;
  let startScroll = 0;

  element.addEventListener("pointerdown", (event) => {
    isDown = true;
    startX = event.clientX;
    startScroll = element.scrollLeft;
    element.classList.add("dragging");
    element.setPointerCapture?.(event.pointerId);
  });

  element.addEventListener("pointermove", (event) => {
    if (!isDown) return;
    element.scrollLeft = startScroll - (event.clientX - startX);
  });

  element.addEventListener("pointerup", () => {
    isDown = false;
    element.classList.remove("dragging");
  });

  element.addEventListener("pointercancel", () => {
    isDown = false;
    element.classList.remove("dragging");
  });
}

function updateCursor(event) {
  lastPointer = { x: event.clientX, y: event.clientY };
  if (!cursorDot || !cursorRing) return;
  document.body.classList.add("cursor-active");
  document.body.style.setProperty("--cursor-x", `${event.clientX}px`);
  document.body.style.setProperty("--cursor-y", `${event.clientY}px`);
  cursorDot.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
  cursorRing.animate(
    { transform: `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)` },
    { duration: 520, fill: "forwards", easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );
}

window.addEventListener("mousemove", (event) => {
  updateCursor(event);
  const clickable = event.target.closest("a, button, .wa-float, .lang-toggle, [role='button'], input");
  const contentObject = event.target.closest(".case-card, .pillar-card, .mini-case, .logo-track span, .subservices article, .stage-card, .stage-center, .method-grid article, .contact-grid article, .footer-cta, .glass-card");
  document.body.classList.toggle("cursor-hover", Boolean(clickable));
  document.body.classList.toggle("cursor-content", Boolean(!clickable && contentObject));

  document.querySelectorAll(".pillar-card, .subservices article, .mini-case").forEach((card) => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    if (x >= 0 && x <= 100 && y >= 0 && y <= 100) {
      card.style.setProperty("--mx", `${x}%`);
      card.style.setProperty("--my", `${y}%`);
    }
  });
});

window.addEventListener("mouseout", () => {
  document.body.classList.remove("cursor-active", "cursor-hover", "cursor-content", "cursor-down");
});

window.addEventListener("mousedown", () => {
  document.body.classList.add("cursor-down");
  cursorRing?.animate(
    [
      { height: "86px", width: "86px", opacity: 1 },
      { height: "42px", width: "42px", opacity: 0.92 },
      { height: "70px", width: "70px", opacity: 1 }
    ],
    { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );
});

window.addEventListener("mouseup", () => {
  document.body.classList.remove("cursor-down");
});

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    nav.classList.toggle("open");
  });
}

waFloat?.addEventListener("click", () => {
  waFloat.classList.add("clicked");
  window.setTimeout(() => waFloat.classList.remove("clicked"), 620);
});

function updateParallax() {
  const scroll = window.scrollY;
  document.querySelectorAll(".gradient-blob").forEach((blob, index) => {
    const depth = [0.035, -0.025, 0.018][index] || 0.02;
    blob.style.transform = `translate3d(0, ${scroll * depth}px, 0)`;
  });

  document.querySelectorAll(".morph-shape").forEach((shape, index) => {
    const depth = [0.09, -0.06, 0.045][index] || 0.04;
    const spin = scroll * (index % 2 ? -0.025 : 0.025);
    shape.style.translate = `0 ${scroll * depth}px`;
    shape.style.rotate = `${spin}deg`;
  });

  document.querySelectorAll(".page.active .parallax-card").forEach((card) => {
    const rect = card.getBoundingClientRect();
    const depth = Number(card.dataset.depth || 0.03);
    const offset = (window.innerHeight / 2 - rect.top - rect.height / 2) * depth;
    card.style.transform = `translate3d(0, ${offset}px, 0)`;
  });
}

let ticking = false;
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    nav?.classList.toggle("scrolled", window.scrollY > 18);
    updateParallax();
    ticking = false;
  });
});

function clearAmbientNodes() {
  ambientNodes.forEach((node) => {
    try {
      node.stop?.();
      node.disconnect?.();
    } catch {
      node.disconnect?.();
    }
  });
  ambientNodes = [];
}

function ensureAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioContext.createGain();
    masterGain.gain.value = (Number(musicVolume?.value || 35) / 100) * 0.22;
    masterGain.connect(audioContext.destination);
  }
  return audioContext;
}

function startAmbient(track = ambientTrack) {
  const context = ensureAudio();
  context.resume?.();
  clearAmbientNodes();
  ambientTrack = (track + 3) % 3;
  const presets = [
    [146.83, 220, 329.63],
    [164.81, 246.94, 392],
    [130.81, 196, 293.66]
  ];
  presets[ambientTrack].forEach((frequency, index) => {
    const osc = context.createOscillator();
    const gain = context.createGain();
    const pan = context.createStereoPanner();
    osc.type = index === 1 ? "triangle" : "sine";
    osc.frequency.value = frequency;
    gain.gain.value = 0.035 / (index + 1);
    pan.pan.value = [-0.45, 0.24, 0.48][index];
    osc.connect(gain).connect(pan).connect(masterGain);
    osc.start();
    ambientNodes.push(osc, gain, pan);
  });
  isMusicPlaying = true;
  musicWidget?.classList.add("playing", "open");
  if (musicPlayButton) musicPlayButton.textContent = "Pause";
}

function pauseAmbient() {
  ensureAudio();
  if (audioContext?.state === "running") {
    audioContext.suspend();
    isMusicPlaying = false;
    musicWidget?.classList.remove("playing");
    if (musicPlayButton) musicPlayButton.textContent = "Play";
  } else {
    audioContext?.resume();
    isMusicPlaying = true;
    musicWidget?.classList.add("playing");
    if (musicPlayButton) musicPlayButton.textContent = "Pause";
  }
}

function stopAmbient() {
  clearAmbientNodes();
  isMusicPlaying = false;
  musicWidget?.classList.remove("playing");
  if (musicPlayButton) musicPlayButton.textContent = "Play";
}

musicToggle?.addEventListener("click", () => {
  musicWidget?.classList.toggle("open");
  scheduleMusicClose();
});

musicWidget?.addEventListener("mouseleave", () => {
  scheduleMusicClose(650);
});

musicWidget?.addEventListener("mouseenter", () => {
  window.clearTimeout(musicCloseTimer);
});

function scheduleMusicClose(delay = 5200) {
  window.clearTimeout(musicCloseTimer);
  musicCloseTimer = window.setTimeout(() => musicWidget?.classList.remove("open"), delay);
}

musicPlayButton?.addEventListener("click", () => {
  if (!audioContext || !ambientNodes.length) startAmbient();
  else pauseAmbient();
  scheduleMusicClose();
});

musicStopButton?.addEventListener("click", stopAmbient);
musicNextButton?.addEventListener("click", () => startAmbient(ambientTrack + 1));
musicPrevButton?.addEventListener("click", () => startAmbient(ambientTrack - 1));
musicVolume?.addEventListener("input", () => {
  if (masterGain) masterGain.gain.value = (Number(musicVolume.value) / 100) * 0.22;
});

document.querySelectorAll(".filter-bar button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    const caseRail = document.querySelector(".case-rail");
    const projectGrid = document.querySelector(".project-grid");
    caseRail?.classList.add("category-switching");
    projectGrid?.classList.add("category-switching");

    document.querySelectorAll(".filter-bar button").forEach((item) => {
      item.classList.toggle("active", item === button && filter !== "all");
    });

    if (filter === "all") {
      document.querySelector('[data-filter="all"]').classList.add("active");
    }

    document.querySelectorAll("[data-category]").forEach((card) => {
      card.classList.toggle("hidden-by-filter", filter !== "all" && card.dataset.category !== filter);
    });

    const visible = document.querySelectorAll("[data-category]:not(.hidden-by-filter)").length;
    const empty = document.querySelector(".empty-state");
    if (empty) empty.style.display = visible ? "none" : "block";
    window.setTimeout(() => {
      caseRail?.classList.remove("category-switching");
      projectGrid?.classList.remove("category-switching");
      updateParallax();
    }, 360);
  });
});

window.addEventListener("popstate", () => {
  setRoute(location.hash.replace("#", "") || "home", false);
});

window.addEventListener("hashchange", () => {
  setRoute(location.hash.replace("#", "") || "home", false);
});

observeCurrentPage();
updateParallax();
setSlide(0);
setLanguage("en");
startSlider();
requestAnimationFrame(updateNavIndicator);
nav?.classList.toggle("scrolled", window.scrollY > 18);
if (location.hash) {
  setRoute(location.hash.replace("#", ""), false);
}
