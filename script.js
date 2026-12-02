(function () {
  const header = document.querySelector(".header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#nav");

  if (header && toggle && nav) {
    const closeMenu = () => {
      header.classList.remove("is-open");
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Открыть меню");
    };

    const openMenu = () => {
      header.classList.add("is-open");
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Закрыть меню");
    };

    toggle.addEventListener("click", () => {
      if (nav.classList.contains("is-open")) closeMenu();
      else openMenu();
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const root = document.querySelector("[data-slider]");
  if (!root) return;

  const viewport = root.querySelector(".slider__viewport");
  const track = root.querySelector(".slider__track");
  const slides = Array.from(root.querySelectorAll(".slider__slide"));
  const prevBtn = root.querySelector(".slider__btn--prev");
  const nextBtn = root.querySelector(".slider__btn--next");
  const dotsWrap = root.querySelector(".slider__dots");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const total = slides.length;
  let index = 0;
  let timer = null;
  let startX = 0;
  let deltaX = 0;
  let dragging = false;

  const dots = slides.map((_, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slider__dot";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-label", "Слайд " + (i + 1) + " из " + total);
    btn.addEventListener("click", () => goTo(i, true));
    dotsWrap.appendChild(btn);
    return btn;
  });

  function goTo(next, userAction) {
    index = (next + total) % total;
    track.style.transform = "translateX(" + -index * 100 + "%)";
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle("is-active", active);
      if (active) slide.removeAttribute("hidden");
      else slide.setAttribute("hidden", "");
    });
    dots.forEach((dot, i) => {
      dot.setAttribute("aria-selected", i === index ? "true" : "false");
    });
    if (userAction) restart();
  }

  function next() {
    goTo(index + 1, false);
  }

  function start() {
    stop();
    if (reduceMotion || total < 2) return;
    timer = window.setInterval(next, 5500);
  }

  function stop() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function restart() {
    start();
  }

  prevBtn.addEventListener("click", () => goTo(index - 1, true));
  nextBtn.addEventListener("click", () => goTo(index + 1, true));

  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1, true);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1, true);
    }
  });

  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragging = true;
    startX = event.clientX;
    deltaX = 0;
    stop();
  });

  viewport.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    deltaX = event.clientX - startX;
  });

  function endPointer() {
    if (!dragging) return;
    dragging = false;
    if (Math.abs(deltaX) > 40) goTo(index + (deltaX < 0 ? 1 : -1), true);
    else restart();
  }

  viewport.addEventListener("pointerup", endPointer);
  viewport.addEventListener("pointercancel", endPointer);
  viewport.addEventListener("pointerleave", () => {
    if (dragging) endPointer();
  });

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget)) start();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  goTo(0, false);
  start();
})();

(function () {
  const players = document.querySelectorAll("[data-psych-player]");
  players.forEach((root) => {
    const video = root.querySelector("video");
    const button = root.querySelector(".phone__play");
    if (!video || !button) return;

    const playWithSound = () => {
      video.muted = false;
      video.setAttribute("controls", "");
      root.classList.add("is-playing");
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          root.classList.remove("is-playing");
          video.removeAttribute("controls");
        });
      }
    };

    button.addEventListener("click", playWithSound);

    video.addEventListener("ended", () => {
      root.classList.remove("is-playing");
      video.removeAttribute("controls");
      video.currentTime = 0;
    });
  });
})();

(function () {
  const dialog = document.querySelector("[data-call-dialog]");
  const triggers = document.querySelectorAll("[data-call-trigger]");
  if (!dialog || !triggers.length) return;

  const panel = dialog.querySelector(".call-dialog__panel");
  const closeEls = dialog.querySelectorAll("[data-call-close]");
  let lastFocus = null;

  const focusable = () =>
    [...dialog.querySelectorAll("button, a[href]")].filter(
      (el) => !el.hasAttribute("disabled") && el.offsetParent !== null
    );

  const setExpanded = (open) => {
    triggers.forEach((trigger) => trigger.setAttribute("aria-expanded", open ? "true" : "false"));
  };

  const open = () => {
    lastFocus = document.activeElement;
    dialog.hidden = false;
    document.body.classList.add("is-call-open");
    dialog.getBoundingClientRect();
    dialog.classList.add("is-open");
    setExpanded(true);
    const closeBtn = dialog.querySelector(".call-dialog__close");
    if (closeBtn) closeBtn.focus();
    else if (panel) panel.focus();
  };

  const close = () => {
    if (dialog.hidden) return;
    dialog.classList.remove("is-open");
    document.body.classList.remove("is-call-open");
    setExpanded(false);

    const finish = () => {
      dialog.hidden = true;
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      finish();
      return;
    }

    let done = false;
    const onEnd = (event) => {
      if (event.target !== panel) return;
      done = true;
      panel.removeEventListener("transitionend", onEnd);
      finish();
    };
    panel.addEventListener("transitionend", onEnd);
    window.setTimeout(() => {
      if (!done) {
        panel.removeEventListener("transitionend", onEnd);
        finish();
      }
    }, 350);
  };

  triggers.forEach((trigger) => {
    trigger.setAttribute("aria-expanded", "false");
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      open();
    });
  });

  closeEls.forEach((el) => {
    el.addEventListener("click", close);
  });

  document.addEventListener("keydown", (event) => {
    if (dialog.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key !== "Tab") return;
    const items = focusable();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
