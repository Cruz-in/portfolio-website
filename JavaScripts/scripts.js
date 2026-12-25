/* Cruz Plamondon portfolio: site scripts */

document.addEventListener("DOMContentLoaded", () => {
  const htmlRoot = document.documentElement;

  /*
    --- 06. SEARCH DECOUPLING & SELECTION DICTIONARY --- 
    Monitors user input arrays inside the search modal drawer. Matches data 
    against keyword values defined within searchData.js to output synchronous 
    link configurations without a full page reflow.
  */
  const drawerPanel = document.querySelector(".drawer-panel");
  const drawerOverlay = document.querySelector(".drawer-overlay");
  const searchInput = document.getElementById("drawer-search-input");
  const resultsContainer = document.querySelector(".drawer-results");
  const drawerHeader = document.querySelector(".drawer-header");

  if (drawerHeader && !document.getElementById("closeSearchBtn")) {
    const closeBtn = document.createElement("button");
    closeBtn.id = "closeSearchBtn";
    closeBtn.className = "close-search-btn";
    closeBtn.setAttribute("aria-label", "Close Search");
    closeBtn.innerHTML = "&#10005;";
    drawerHeader.appendChild(closeBtn);
  }

  const closeSearchBtn = document.getElementById("closeSearchBtn");
  const searchTriggers = document.querySelectorAll(".js-open-search");

  // Keeps Tab inside the search panel while it is open.
  function lockPage(locked) {
    document
      .querySelectorAll(".site-header, main, .site-footer")
      .forEach((el) => (el.inert = locked));
  }

  function toggleDrawer(forceOpen = false) {
    if (!drawerPanel) return;
    const isClosed = !drawerPanel.classList.contains("is-active");
    if (isClosed || forceOpen) {
      drawerPanel.classList.add("is-active");
      lockPage(true);
      document.body.classList.add("is-locked");
      if (drawerOverlay) drawerOverlay.classList.add("is-active");
      if (searchInput) {
        searchInput.disabled = false;
        setTimeout(() => searchInput.focus(), 200);
        renderSearchResults("");
      }
    } else {
      drawerPanel.classList.remove("is-active");
      document.body.classList.remove("is-locked");
      if (drawerOverlay) drawerOverlay.classList.remove("is-active");
      if (searchInput) searchInput.value = "";
      lockPage(false);
      document
        .querySelector(".site-settings summary")
        ?.focus({ preventScroll: true });
    }
  }

  searchTriggers.forEach((btn) =>
    btn.addEventListener("click", () => toggleDrawer(true)),
  );
  if (closeSearchBtn)
    closeSearchBtn.addEventListener("click", () => toggleDrawer(false));
  if (drawerOverlay)
    drawerOverlay.addEventListener("click", () => toggleDrawer(false));

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      toggleDrawer(true);
    }
    if (
      e.key === "Escape" &&
      drawerPanel &&
      drawerPanel.classList.contains("is-active")
    ) {
      toggleDrawer(false);
    } else if (e.key === "Escape" && settings?.open) {
      settings.open = false;
      settings.querySelector("summary").focus();
    }
  });

  if (searchInput) {
    searchInput.addEventListener("input", (e) =>
      renderSearchResults(e.target.value),
    );
    const searchForm = document.querySelector(".drawer-form");
    if (searchForm)
      searchForm.addEventListener("submit", (e) => e.preventDefault());
  }

  function renderSearchResults(query) {
    if (!resultsContainer || typeof searchData === "undefined") return;
    resultsContainer.innerHTML = "";
    const cleanQuery = query.toLowerCase().trim();

    const matches =
      cleanQuery === ""
        ? searchData
        : searchData.filter((item) => {
            const matchesTitle = item.title.toLowerCase().includes(cleanQuery);
            const matchesKeyword =
              item.keywords &&
              item.keywords.some((k) => k.toLowerCase().includes(cleanQuery));
            return matchesTitle || matchesKeyword;
          });

    document.getElementById("search-said").textContent = !matches.length
      ? "Nothing found. Try another word."
      : `${matches.length} result${matches.length > 1 ? "s" : ""}`;
    if (matches.length === 0) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="drawer-empty">Nothing found. Try another word.</span>`;
      resultsContainer.appendChild(li);
      return;
    }

    matches.forEach((item) => {
      const li = document.createElement("li");
      const link = document.createElement("a");

      if (item.url === "#") {
        link.href = "javascript:void(0);";
        link.addEventListener("click", () =>
          document.getElementById("theme-switch").click(),
        );
      } else {
        link.href = item.url;
      }

      let titleHTML = item.title;
      if (cleanQuery) {
        const regex = new RegExp(`(${cleanQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
        titleHTML = item.title.replace(
          regex,
          `<span class="accent-dot">$1</span>`,
        );
      }

      link.innerHTML = `<span>${titleHTML}</span> <span class="result-category">${item.category || ""}</span>`;
      link.addEventListener("click", () => toggleDrawer(false));
      li.appendChild(link);
      resultsContainer.appendChild(li);
    });
  }

  /* =====================================================================
     08. INTERACTIVE PLAYGROUND COHESION (demos.html)
  ===================================================================== */
  const shakeForm = document.getElementById("live-shake-form");
  shakeForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const field = document.getElementById("live-shake-input");
    const empty = !field.value.trim();
    document.getElementById("live-shake-said").textContent = empty
      ? "Add your phone number so we can call you back."
      : "That works. This is only an example, so nothing was sent.";
    field.setAttribute("aria-invalid", empty);
    shakeForm.classList.remove("is-error-shake");
    if (!empty) return;
    void shakeForm.offsetWidth; // lets it shake again
    shakeForm.classList.add("is-error-shake");
    field.focus();
  });

  const logicBtn = document.getElementById("live-logic-btn");
  const logicForm = document.getElementById("live-logic-form");
  const logicResult = document.getElementById("live-logic-result");

  if (logicBtn && logicForm && logicResult) {
    logicBtn.addEventListener("click", () => {
      const selection = logicForm.querySelector('input[name="q1"]:checked');
      logicResult.textContent = !selection
        ? "Pick an answer first."
        : selection.value === "yes"
          ? "Great. Next, let's make it even easier for them."
          : "Then that's the first thing I'd fix for you.";
    });
  }

  /* =====================================================================
     11. 3D SKEUOMORPHIC THEME TOGGLE HOOK
  ===================================================================== */
  const themeSwitchInput = document.getElementById("theme-switch");
  if (themeSwitchInput) {
    themeSwitchInput.checked = htmlRoot.classList.contains("dark-mode");
    themeSwitchInput.addEventListener("change", (e) => {
      htmlRoot.classList.toggle("dark-mode", e.target.checked);
      const bar = document.querySelector('meta[name="theme-color"]');
      if (bar) bar.content = e.target.checked ? "#0d0d0d" : "#eaddd5";
      localStorage.setItem("system-theme", e.target.checked ? "dark" : "light");
    });
  }

  // The red highlight follows the mouse along the menu, then goes back.
  const lens = document.querySelector(".lens");
  if (lens && matchMedia("(hover: hover)").matches) {
    const links = document.querySelector(".site-links");
    const slide = (link) =>
      (lens.style.transform = `translateX(${link.parentElement.offsetLeft - lens.closest("li").offsetLeft}px)`);
    links.addEventListener("mouseover", (e) => {
      const link = e.target.closest("a");
      if (link) slide(link);
    });
    links.addEventListener("mouseleave", () => (lens.style.transform = ""));
    addEventListener("pageshow", () => (lens.style.transform = "")); // after Back
  }

  // Close the settings menu when you click anywhere else, or open search.
  const settings = document.querySelector(".site-settings");
  document.addEventListener("click", (e) => {
    if (
      settings &&
      (!settings.contains(e.target) || e.target.closest(".js-open-search"))
    )
      settings.open = false;
  });
  settings?.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !settings.contains(e.relatedTarget))
      settings.open = false;
  });
});

/*
  --- 16. CANVAS LIQUID GRADIENT ENGINE --- 
  Hardware-accelerated rendering module using trigonometric loop models 
  (Math.sin/cos) to paint custom pointer-tracking gradients onto 
  active document canvas element layers.
*/
class LiquidGradient {
  constructor(canvasId, isAggressive = false) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext("2d");
    this.isAggressive = isAggressive;

    this.width = 0;
    this.height = 0;
    this.baseRadius = 0;
    this.time = 0;

    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    this.init();
    this.animate = this.animate.bind(this);
    this.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.touch = matchMedia("(hover: none)").matches;
    // Only draw while it is on screen, to save battery.
    new IntersectionObserver(([entry]) => {
      const wasVisible = this.visible;
      this.visible = entry.isIntersecting;
      if (this.visible && !wasVisible) {
        this.began = performance.now();
        this.start();
      }
    }).observe(this.canvas);
  }

  start() {
    if (this.running || !this.visible) return;
    this.running = true;
    requestAnimationFrame(this.animate);
  }

  init() {
    this.resize();
    window.addEventListener("resize", () => this.resize());

    window.addEventListener("pointermove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.tx = e.clientX - rect.left;
      this.mouse.ty = e.clientY - rect.top;
      this.lastMove = performance.now();
      if (!this.still) this.start();
    });

    this.mouse.x = this.width / 2;
    this.mouse.y = this.height / 2;
    this.mouse.tx = this.width / 2;
    this.mouse.ty = this.height / 2;
  }

  resize() {
    this.width = this.canvas.offsetWidth;
    this.height = this.canvas.offsetHeight;
    // A soft gradient looks the same at 1x, and draws far faster on phones.
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.baseRadius = Math.max(this.width, this.height) * 0.8;
    if (this.still) this.start();
  }

  animate() {
    this.running = false;
    if (!this.visible) return;
    this.time += 0.05;
    if (this.touch && !(performance.now() - this.lastMove < 2000)) {
      this.mouse.tx = this.width * (0.5 + 0.4 * Math.cos(this.time * 0.2));
      this.mouse.ty = this.height * (0.5 + 0.3 * Math.sin(this.time * 0.15));
    }
    const ease = this.isAggressive ? 0.15 : 0.05;
    this.mouse.x += (this.mouse.tx - this.mouse.x) * ease;
    this.mouse.y += (this.mouse.ty - this.mouse.y) * ease;

    let radius = this.baseRadius;
    let offsetX = 0;
    let offsetY = 0;

    if (this.isAggressive) {
      radius += Math.sin(this.time) * 150;
      offsetX = Math.cos(this.time * 1.2) * 80;
      offsetY = Math.sin(this.time * 0.8) * 80;
    }

    if (this.isAggressive) {
      this.ctx.fillStyle = "#141414";
      this.ctx.fillRect(0, 0, this.width, this.height);
    } else {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }

    const x = this.mouse.x + offsetX;
    const y = this.mouse.y + offsetY;
    const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, radius);
    const accent =
      getComputedStyle(this.canvas)
        .getPropertyValue("--accent")
        .trim() || "#d93829";

    gradient.addColorStop(0, accent);
    gradient.addColorStop(1, "transparent");

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // On phones the portrait's glow rests after five seconds, until a touch.
    const now = performance.now();
    const rest =
      this.touch &&
      this.canvas.id === "fluid-hero" &&
      now - this.began > 5000 &&
      !(now - this.lastMove < 2000);
    if (!this.still && !rest) this.start();
  }
}

new LiquidGradient("fluid-hero", false);
new LiquidGradient("fluid-lab", false);
new LiquidGradient("fluid-404", true);
new LiquidGradient("fluid-fullscreen", true);

/* 
  --- 18. NATIVE AUDIO REVELATION ENGINE --- 
  A short tick when you press something. Nothing plays in the background.
*/
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;
let isAudioInitialized = false;

// Sound is off until a visitor turns it on in settings.
let isSystemMuted = true;
try {
  isSystemMuted = localStorage.getItem("system-audio-muted") !== "false";
} catch {} // storage switched off: stay silent, and let the rest of this file run

const audioSwitchInputs = document.querySelectorAll(".audio-switch-input");
audioSwitchInputs.forEach((input) => {
  input.checked = !isSystemMuted;

  input.addEventListener("change", (e) => {
    isSystemMuted = !e.target.checked;
    try {
      localStorage.setItem("system-audio-muted", isSystemMuted);
    } catch {}

    if (isSystemMuted) {
      if (audioCtx && audioCtx.state === "running") audioCtx.suspend();
    } else {
      if (!isAudioInitialized) {
        initAudioEngine();
      } else if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      playHapticTick();
    }
  });
});

function initAudioEngine() {
  if (isAudioInitialized || isSystemMuted) return;
  audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") audioCtx.resume();
  isAudioInitialized = true;
}

function playHapticTick() {
  if (!audioCtx || isSystemMuted) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(250, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.05);

  gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + 0.05);
}

const interactiveElements = document.querySelectorAll(
  "a, button, input, .setting",
);

interactiveElements.forEach((element) => {
  element.addEventListener("mousedown", () => {
    if (!isSystemMuted) {
      initAudioEngine();
      playHapticTick();
    }
  });

  element.addEventListener(
    "touchstart",
    () => {
      if (!isSystemMuted) {
        initAudioEngine();
        playHapticTick();
      }
    },
    { passive: true },
  );
});

document.body.addEventListener(
  "click",
  () => {
    if (!isSystemMuted) initAudioEngine();
  },
  { once: true },
);

/* --- 19. CONTACT FORM ---
   Sends to worker/index.js, which emails it. The typed text is never cleared
   unless the server confirms the message went out. */
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  const button = contactForm.querySelector("[type=submit]");
  const error = document.getElementById("form-error");
  const said = document.getElementById("form-said");
  const label = button.innerHTML;

  // Two short steps. Without this script it is simply one longer form.
  const steps = [...contactForm.querySelectorAll(".form-step")];
  const showStep = (n) => steps.forEach((step, i) => (step.hidden = i !== n));
  const goTo = (n) => {
    showStep(n);
    steps[n].focus({ preventScroll: true });
    contactForm.parentElement.scrollIntoView();
  };
  const next = document.getElementById("form-next");
  const back = document.getElementById("form-back");
  next.hidden = back.hidden = false;
  contactForm.noValidate = true; // the messages below replace the browser's own
  showStep(0);

  // A button on another page can pick for you: contact.html?need=domain
  const asked = new URLSearchParams(location.search).get("need");
  const wanted = asked && document.getElementById(`n-${asked}`);
  if (wanted) {
    wanted.checked = true;
    wanted.closest(".picks").prepend(wanted.parentElement); // so they see it
    document.getElementById("need-legend").textContent =
      "I picked this one for you. Add more if you like.";
  }
  // The name they tried on the example sites on Home.
  try {
    contactForm.elements.business.value ||= sessionStorage.getItem("business") ?? "";
  } catch {}

  const check = (field) => {
    const { validity, dataset, id } = field;
    const empty = !field.value.trim();
    const ok = validity.valid && !(field.required && empty);
    let note = document.getElementById(`${id}-error`);
    if (!note) {
      note = document.createElement("p");
      note.id = `${id}-error`;
      note.className = "field-error";
      field.after(note);
      field.setAttribute(
        "aria-describedby",
        `${field.getAttribute("aria-describedby") ?? ""} ${note.id}`.trim(),
      );
    }
    note.textContent = ok ? "" : empty ? dataset.missing : dataset.wrong;
    field.setAttribute("aria-invalid", !ok);
    return ok;
  };
  // Step one is all taps: one pick is enough, or a message instead.
  const needs = [...contactForm.elements.need];
  const needError = document.getElementById("need-error");
  const checkNeeds = () => {
    const ok =
      needs.some((n) => n.checked) || contactForm.elements.message.value.trim();
    needError.textContent = ok ? "" : "Pick at least one so I know how to help.";
    return Boolean(ok);
  };
  const checkStep = (n) => {
    if (n === 0 && !checkNeeds()) {
      needs[0].focus();
      return false;
    }
    const wrong = [...steps[n].querySelectorAll("[required]")].filter((f) => !check(f));
    wrong[0]?.focus();
    return !wrong.length;
  };
  // Once a mistake is showing, clear it as soon as it's fixed.
  contactForm.addEventListener("input", ({ target }) => {
    if (target.getAttribute("aria-invalid") === "true") check(target);
    if (needError.textContent) checkNeeds();
  });

  const goNext = () => {
    if (!checkStep(0)) return;
    history.replaceState({ step: 0 }, "");
    history.pushState({ step: 1 }, ""); // so the phone's Back button works too
    goTo(1);
  };
  next.addEventListener("click", goNext);
  back.addEventListener("click", () => goTo(0));
  addEventListener("popstate", (e) => {
    // "Back to top" also lands here, with no step: leave the form alone then.
    if (!contactForm.hidden && e.state?.step != null) goTo(e.state.step);
  });

  // A typo in the email would lose the reply, so let them fix it and resend.
  document.getElementById("done-fix").addEventListener("click", () => {
    document.getElementById("contact-done").hidden = true;
    contactForm.hidden = false;
    goTo(1);
    contactForm.elements.email.select();
  });

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (steps[1].hidden) return goNext(); // Enter pressed on step one
    if (button.ariaDisabled === "true" || !checkStep(1)) return;
    error.textContent = "";
    button.ariaDisabled = "true"; // not "disabled", which would drop the keyboard's place
    button.textContent = "Sending...";
    said.textContent = "Sending your message";
    try {
      const res = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) 
        throw Object.assign(new Error(data.error || ""), { status: res.status });
      document.getElementById("done-email").textContent =
        contactForm.elements.email.value;
      const done = document.getElementById("contact-done");
      contactForm.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
      done.parentElement.scrollIntoView();
    } catch (err) {
      if (steps[1].hidden) goNext(); // they went back while it was sending
      const reason = err instanceof TypeError ? "" : err.message;
      error.textContent =
        (reason || "Your message didn't send.") +
        ([403, 503].includes(err.status) // trying again can't fix these
          ? " Nothing was sent. Copy your message and try again another day."
          : " Everything you typed is still here, so you can try again.");
      error.scrollIntoView({ block: "nearest" }); // clear of the bottom menu
    } finally {
      button.ariaDisabled = "false";
      said.textContent = "";
      button.innerHTML = label;
    }
  });
}

/* --- 20. ENTRANCES ---
   Devices slide up, and the small examples play, the first time each
   one is on screen. Everything is visible without this. */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const play = (threshold) =>
    new IntersectionObserver(
      (entries, watcher) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.classList.replace("wait", "in") || target.classList.add("in");
          watcher.unobserve(target);
        }),
      { threshold },
    );
  const arrivals = play(0.12);
  const comeIn = (selector, kind = "") =>
    document.querySelectorAll(selector).forEach((el) => {
      // Already on screen: leave it alone, or it would blink.
      const { top, bottom } = el.getBoundingClientRect();
      if (top < innerHeight && bottom > 0) return;
      el.classList.add("enter", "wait");
      if (kind) el.classList.add(kind);
      const row = [...el.parentElement.children].filter((x) => x.matches(selector));
      el.style.setProperty("--n", row.indexOf(el) % 4);
      arrivals.observe(el);
    });
  comeIn(".head > *, .who > :not(.points, .facts), .bar, .name, .about > *, .end > h2, .catch, .why, .cms-top > *, .cms .edit, .cms-real, .domain > *, .end-words, .foot-name, .foot-open");
  comeIn(".builds > *, .troubles > li, .facts > li, .parts > li, .can > div, .points > li, .steps > li, .tenets > section, .foot-links > a, .case, .demo-card, .lead-job .stage, .jobs > article, .project > .stage", "enter-box");
  comeIn(".shot, .about-pic", "enter-pic");
  const devices = play(0);
  document.querySelectorAll(".rise").forEach((el) => devices.observe(el));
  const forms = play(0.3);
  document.querySelectorAll("[data-play]").forEach((el) => {
    el.classList.add("wait");
    forms.observe(el);
  });
}
