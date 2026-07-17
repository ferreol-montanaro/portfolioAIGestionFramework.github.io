import { initMiniGraph } from "./mini-graph.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const MORPH_CAPTIONS = [
  "Vue d’ensemble — ampleur du graphe (623 chunks).",
  "Sélection — traits cyan isolant les connexions d’un nœud.",
  "Zoom — une réponse reliée à ses concepts sources.",
  "Inspecteur — traçabilité jusqu’au fichier source et aux lignes.",
];

/* —— Sticky nav + scene progress —— */
function initNav() {
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  const links = menu?.querySelectorAll("a") ?? [];
  const progress = document.getElementById("nav-progress");

  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    menu?.classList.toggle("is-open", !open);
  });

  links.forEach((a) => {
    a.addEventListener("click", () => {
      toggle?.setAttribute("aria-expanded", "false");
      menu?.classList.remove("is-open");
    });
  });

  const navMap = [
    { id: "acte-voir", key: "acte-voir" },
    { id: "scene-constat", key: "acte-voir" },
    { id: "scene-cerveau", key: "acte-voir" },
    { id: "scene-rag", key: "acte-voir" },
    { id: "scene-workspace", key: "acte-voir" },
    { id: "seuil", key: "acte-voir" },
    { id: "acte-comprendre", key: "acte-comprendre" },
    { id: "memoire", key: "acte-comprendre" },
    { id: "fonctionnement", key: "acte-comprendre" },
    { id: "devs", key: "acte-comprendre" },
    { id: "philosophie", key: "acte-comprendre" },
    { id: "roadmap", key: "roadmap" },
    { id: "contact", key: "contact" },
  ];

  const observed = navMap
    .map(({ id, key }) => {
      const el = document.getElementById(id);
      return el ? { el, key } : null;
    })
    .filter(Boolean);

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const match = observed.find((o) => o.el === entry.target);
        if (!match) return;
        links.forEach((a) => {
          const href = a.getAttribute("href")?.slice(1);
          a.setAttribute("aria-current", href === match.key ? "true" : "false");
        });
      });
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
  );
  observed.forEach(({ el }) => navObserver.observe(el));

  /* Scene progress indicator (Act I only) */
  const scenes = [...document.querySelectorAll(".scene[data-scene]")];
  const total = scenes.length;
  const sceneObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const n = entry.target.dataset.scene;
        const label = entry.target.dataset.sceneLabel || "";
        if (progress && n) {
          progress.hidden = false;
          progress.textContent = `Scène ${n}/${total} — ${label}`;
        }
      });
    },
    { rootMargin: "-40% 0px -40% 0px", threshold: 0 }
  );
  scenes.forEach((s) => sceneObserver.observe(s));

  const hideProgressOn = ["hero", "seuil", "acte-comprendre", "roadmap", "contact"];
  const hideObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && progress) {
          progress.hidden = true;
        }
      });
    },
    { rootMargin: "-40% 0px -40% 0px", threshold: 0 }
  );
  hideProgressOn.forEach((id) => {
    const el = document.getElementById(id);
    if (el) hideObs.observe(el);
  });
}

/* —— Hero video —— */
function initHeroVideo() {
  const video = document.getElementById("hero-video");
  if (!video || reduceMotion) return;

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    },
    { threshold: 0.25 }
  );
  io.observe(video);
}

/* —— Profile orbit triggers —— */
function initProfileOrbit() {
  const orbit = document.getElementById("profile-orbit");
  const toggle = orbit?.querySelector(".profile-orbit__toggle");
  const triggers = document.querySelectorAll("[data-open-profile]");
  if (!orbit || !toggle || !triggers.length) return;

  function openOrbit() {
    orbit.open = true;
    toggle.focus();
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      openOrbit();
    });
  });

  document.addEventListener("click", (event) => {
    if (!orbit.open || orbit.contains(event.target)) return;
    orbit.open = false;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !orbit.open) return;
    orbit.open = false;
    toggle.focus();
  });
}

/* —— Morph gallery (scene cerveau) —— */
function initMorph() {
  const stage = document.getElementById("morph-stage");
  const caption = document.getElementById("morph-caption");
  const buttons = document.querySelectorAll("[data-morph]");
  const images = stage ? [...stage.querySelectorAll("[data-morph-img]")] : [];
  if (!stage || !images.length) return;
  let currentIdx = Math.max(0, images.findIndex((img) => img.classList.contains("is-active")));

  if (!stage.querySelector("[data-morph-step]")) {
    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "media-stage__nav media-stage__nav--prev";
    prev.dataset.morphStep = "-1";
    prev.setAttribute("aria-label", "Capture precedente");
    prev.textContent = "<";

    const next = document.createElement("button");
    next.type = "button";
    next.className = "media-stage__nav media-stage__nav--next";
    next.dataset.morphStep = "1";
    next.setAttribute("aria-label", "Capture suivante");
    next.textContent = ">";

    stage.append(prev, next);
  }

  const stepButtons = [...stage.querySelectorAll("[data-morph-step]")];
  stage.setAttribute("tabindex", "0");

  function go(i) {
    const idx = Math.max(0, Math.min(i, images.length - 1));
    currentIdx = idx;
    images.forEach((img, n) => {
      const active = n === idx;
      img.classList.toggle("is-active", active);
      if (active) {
        img.removeAttribute("hidden");
        img.setAttribute("aria-hidden", "false");
      } else {
        img.setAttribute("hidden", "");
        img.setAttribute("aria-hidden", "true");
      }
    });
    buttons.forEach((b) => {
      b.setAttribute("aria-pressed", String(Number(b.dataset.morph) === idx));
    });
    if (caption) caption.textContent = MORPH_CAPTIONS[idx] || "";
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => go(Number(btn.dataset.morph)));
  });

  stepButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const step = Number(btn.dataset.morphStep) || 0;
      const nextIdx = (currentIdx + step + images.length) % images.length;
      go(nextIdx);
      autoIdx = nextIdx;
    });
  });

  stage.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowLeft" ? -1 : 1;
    const nextIdx = (currentIdx + step + images.length) % images.length;
    go(nextIdx);
    autoIdx = nextIdx;
  });

  /* Auto-advance morph when scene is in view (gentle) */
  const scene = document.getElementById("scene-cerveau");
  let autoIdx = currentIdx;
  if (scene && !reduceMotion) {
    let timer = null;
    const start = () => {
      if (timer) return;
      timer = setInterval(() => {
        autoIdx = (autoIdx + 1) % images.length;
        go(autoIdx);
      }, 4000);
    };
    const stop = () => {
      clearInterval(timer);
      timer = null;
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) start();
        else stop();
      },
      { threshold: 0.35 }
    );
    io.observe(scene);
    buttons.forEach((btn) => btn.addEventListener("click", () => {
      autoIdx = Number(btn.dataset.morph);
    }));
  }
}

/* —— Flip cards —— */
function initFlipCards() {
  document.querySelectorAll(".flip-card").forEach((card) => {
    const btn = card.querySelector(".flip-card__btn");
    btn?.addEventListener("click", () => {
      const flipped = card.classList.toggle("is-flipped");
      btn.setAttribute("aria-expanded", String(flipped));
    });
  });
}

/* —— Agent diagram —— */
const AGENT_LEGENDS = {
  standalone:
    "<strong>Standalone&nbsp;:</strong> mémoire propre et isolée. Un agent solo forme un cluster indépendant dans Observer.",
  projet:
    "<strong>En projet&nbsp;:</strong> mémoire partagée. <code>architecte_biblio</code> et <code>dev_biblio</code> coexistent dans <code>lab</code>.",
  subagent:
    "<strong>Subagent&nbsp;:</strong> LLM invoqué comme un outil. Apparaît comme nœud outil (ex. Outil 3.1), pas comme session utilisateur.",
};

function initAgents() {
  const blocks = document.querySelectorAll(".agent-block");
  const legend = document.getElementById("agent-legend");
  blocks.forEach((btn) => {
    btn.addEventListener("click", () => {
      blocks.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      const key = btn.dataset.agent;
      if (legend && key) legend.innerHTML = AGENT_LEGENDS[key] ?? "";
    });
  });
}

/* —— RAG toggle —— */
function initRagToggle() {
  const buttons = document.querySelectorAll("[data-rag-toggle]");
  const wiki = document.getElementById("rag-img-wiki");
  const semantic = document.getElementById("rag-img-semantic");
  const caption = document.getElementById("rag-toggle-caption");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.ragToggle;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      const isWiki = mode === "wiki";
      wiki?.classList.toggle("is-hidden", !isWiki);
      semantic?.classList.toggle("is-hidden", isWiki);
      if (caption) {
        caption.textContent = isWiki
          ? "Wikilinks : relations structurelles explicites (traits pleins)."
          : "Sémantique : similarité vectorielle (traits pointillés) — Live RAG.";
      }
    });
  });
}

/* —— Code tabs —— */
function initTabs() {
  const tabs = document.querySelectorAll('[role="tab"]');
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        const p = document.getElementById(t.getAttribute("aria-controls"));
        if (p) {
          p.classList.toggle("is-active", selected);
          p.hidden = !selected;
        }
      });
    });
  });
}

/* —— Video chapters —— */
function initChapters() {
  const video = document.getElementById("workspace-video");
  const buttons = document.querySelectorAll("[data-chapter]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = Number(btn.dataset.chapter);
      if (video && !Number.isNaN(t)) {
        video.currentTime = t;
        video.play().catch(() => {});
      }
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });
}

/* —— Image lightbox —— */
function initImageLightbox() {
  const images = [...document.querySelectorAll(
    ".media-stage img, .rag-vignette img, .frame-card img, .media-frame img"
  )].filter((img) => !img.classList.contains("media-stage__blur"));

  if (!images.length) return;

  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.hidden = true;
  lightbox.setAttribute("aria-hidden", "true");
  lightbox.innerHTML = `
    <div class="lightbox__backdrop" data-lightbox-close></div>
    <figure class="lightbox__figure" role="dialog" aria-modal="true" aria-label="Apercu image">
      <button type="button" class="lightbox__close" aria-label="Fermer l'apercu">×</button>
      <img class="lightbox__img" alt="">
      <figcaption class="lightbox__caption" hidden></figcaption>
    </figure>
  `;
  document.body.appendChild(lightbox);

  const closeBtn = lightbox.querySelector(".lightbox__close");
  const preview = lightbox.querySelector(".lightbox__img");
  const caption = lightbox.querySelector(".lightbox__caption");
  let lastFocused = null;

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("body--lightbox");
    preview.removeAttribute("src");
    preview.alt = "";
    if (lastFocused instanceof HTMLElement) lastFocused.focus();
  }

  function openLightbox(img) {
    lastFocused = document.activeElement;
    preview.src = img.currentSrc || img.src;
    preview.alt = img.alt || "";
    if (caption) {
      caption.textContent = img.alt || "";
      caption.hidden = !img.alt;
    }
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("body--lightbox");
    closeBtn?.focus();
  }

  images.forEach((img) => {
    const label = img.alt ? `Afficher en grand : ${img.alt}` : "Afficher l'image en grand";
    img.classList.add("zoomable-image");
    img.setAttribute("role", "button");
    img.setAttribute("tabindex", "0");
    img.setAttribute("aria-label", label);
    img.addEventListener("click", () => openLightbox(img));
    img.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(img);
      }
    });
  });

  lightbox.addEventListener("click", (event) => {
    if (
      event.target instanceof HTMLElement &&
      (event.target.matches("[data-lightbox-close]") || event.target.closest(".lightbox__close"))
    ) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });
}

/* —— Philosophy reveal —— */
function initReveal() {
  const blocks = document.querySelectorAll("[data-reveal]");
  if (reduceMotion) {
    blocks.forEach((b) => b.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  blocks.forEach((b) => io.observe(b));
}

/* —— Counters —— */
function animateCount(el, to, duration = 1200) {
  if (reduceMotion) {
    el.textContent = String(to);
    return;
  }
  const start = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - (1 - t) ** 3;
    el.textContent = String(Math.round(to * eased));
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function initCounters() {
  const root = document.querySelector("[data-counters]");
  if (!root) return;
  let done = false;
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || done) return;
      done = true;
      root.querySelectorAll("[data-count-to]").forEach((el) => {
        animateCount(el, Number(el.dataset.countTo));
      });
    },
    { threshold: 0.4 }
  );
  io.observe(root);
}

/* —— Boot —— */
initNav();
initHeroVideo();
initProfileOrbit();
initMorph();
initFlipCards();
initAgents();
initRagToggle();
initTabs();
initChapters();
initImageLightbox();
initReveal();
initCounters();
initMiniGraph(
  document.getElementById("mini-graph"),
  document.getElementById("inspector")
);
