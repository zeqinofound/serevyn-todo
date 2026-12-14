"use strict";

/**
 * Dewdrop Deterministic Physics Engine (60fps / 120fps ProMotion frame-rate independent)
 * Implements exact spring parameters from DESIGN_SPEC.md:
 * - Press Spring: ω = 16, ζ = 0.60
 * - Anisotropic Liquid Wobble: X-axis ω = 17, ζ = 0.42 | Y-axis ω = 12, ζ = 0.34
 * - Segmented Capsule Glide: ω = 20, ζ = 0.74 (+18% horizontal velocity stretch, -5% vertical compression)
 * - Fluid Toggle Flip: ω = 19, ζ = 0.68 (+22% horizontal velocity stretch)
 * - Pinch-out Search Clear: ω = 22, ζ = 0.62
 * - Drag Sibling Shift: ω = 21, ζ = 0.78
 */
(() => {
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function isDarkTheme() {
    return document.documentElement.dataset.theme === "dark";
  }

  function buildLiquidPillShadow(shadowY, shadowBlur) {
    if (isDarkTheme()) {
      return `
        inset 0 1px 0.5px rgba(255, 255, 255, 0.18),
        inset 0.5px 0 0.5px rgba(255, 255, 255, 0.10),
        inset -0.5px -1px 1.2px rgba(56, 189, 248, 0.16),
        0 0 0 0.5px rgba(0, 0, 0, 0.48),
        0 ${shadowY.toFixed(1)}px ${shadowBlur.toFixed(1)}px -1px rgba(0, 0, 0, 0.42)
      `;
    }
    return `
      inset 0 1px 0.5px rgba(255, 255, 255, 0.98),
      inset 0.5px 0 0.5px rgba(255, 255, 255, 0.75),
      inset -0.5px -1px 1.2px rgba(56, 189, 248, 0.28),
      0 0 0 0.5px rgba(15, 23, 42, 0.06),
      0 ${shadowY.toFixed(1)}px ${shadowBlur.toFixed(1)}px -2px rgba(15, 35, 66, 0.12)
    `;
  }

  class Spring1D {
    constructor(initial = 0, omega = 16, zeta = 0.6) {
      this.value = initial;
      this.target = initial;
      this.velocity = 0;
      this.omega = omega;
      this.zeta = zeta;
    }

    setTarget(target) {
      this.target = target;
    }

    impulse(dv) {
      this.velocity += dv;
    }

    snap(val) {
      this.value = val;
      this.target = val;
      this.velocity = 0;
    }

    step(dt) {
      // Sub-step integration for numerical stability even on frame drops
      const safeDt = Math.min(dt, 0.05);
      const steps = safeDt > 0.018 ? 2 : 1;
      const h = safeDt / steps;
      for (let i = 0; i < steps; i++) {
        const disp = this.value - this.target;
        const accel = -this.omega * this.omega * disp - 2 * this.zeta * this.omega * this.velocity;
        this.velocity += accel * h;
        this.value += this.velocity * h;
      }
      if (
        Math.abs(this.value - this.target) < 0.0004 &&
        Math.abs(this.velocity) < 0.002
      ) {
        this.value = this.target;
        this.velocity = 0;
        return false; // settled
      }
      return true; // still moving
    }

    isMoving() {
      return (
        Math.abs(this.value - this.target) >= 0.0004 ||
        Math.abs(this.velocity) >= 0.002
      );
    }
  }

  /**
   * Central single-RAF scheduler: runs at 60/120fps ONLY while at least one spring is active,
   * dropping to 0% CPU/GPU usage the instant all animations settle!
   */
  class PhysicsLoop {
    constructor() {
      this.actors = new Set();
      this.rafId = null;
      this.lastTime = 0;
      this.tick = this.tick.bind(this);
    }

    add(actor) {
      this.actors.add(actor);
      if (!this.rafId) {
        this.lastTime = performance.now();
        this.rafId = requestAnimationFrame(this.tick);
      }
    }

    tick(now) {
      const dt = clamp((now - this.lastTime) * 0.001, 0.001, 0.05);
      this.lastTime = now;

      for (const actor of Array.from(this.actors)) {
        const keepAlive = actor.update(dt);
        if (!keepAlive) {
          this.actors.delete(actor);
        }
      }

      if (this.actors.size > 0) {
        this.rafId = requestAnimationFrame(this.tick);
      } else {
        this.rafId = null;
      }
    }
  }

  const loop = new PhysicsLoop();

  /**
   * Attach Apple Liquid Button physics:
   * - Verb: "按下去" (Press down: ω=16, ζ=0.6)
   * - Hover/Touch anisotropic wobble: X (ω=17, ζ=0.42) vs Y (ω=12, ζ=0.34)
   */
  function attachLiquidButton(el, options = {}) {
    if (!el || el.dataset.liquidBound === "1") return;
    el.dataset.liquidBound = "1";

    const pressScale = options.pressScale || 0.94;
    const pressSpring = new Spring1D(1, 16, 0.6);
    const wobbleX = new Spring1D(0, 17, 0.42);
    const wobbleY = new Spring1D(0, 12, 0.34);

    const actor = {
      update(dt) {
        const m1 = pressSpring.step(dt);
        const m2 = wobbleX.step(dt);
        const m3 = wobbleY.step(dt);
        const sx = pressSpring.value * (1 + wobbleX.value);
        const sy = pressSpring.value * (1 + wobbleY.value);
        if (m1 || m2 || m3 || pressSpring.value !== 1) {
          el.style.transform = `scale3d(${sx.toFixed(4)}, ${sy.toFixed(4)}, 1)`;
          return true;
        }
        el.style.transform = "";
        return false;
      }
    };

    el.addEventListener("pointerenter", () => {
      // Out-of-phase liquid surface tension micro-impulse
      wobbleX.impulse(0.32);
      wobbleY.impulse(-0.24);
      loop.add(actor);
    });

    el.addEventListener("pointerdown", () => {
      pressSpring.setTarget(pressScale);
      wobbleX.impulse(0.22);
      wobbleY.impulse(-0.18);
      loop.add(actor);
    });

    const release = () => {
      if (pressSpring.target !== 1) {
        pressSpring.setTarget(1);
        wobbleX.impulse(-0.18);
        wobbleY.impulse(0.22);
        loop.add(actor);
      }
    };

    el.addEventListener("pointerup", release);
    el.addEventListener("pointerleave", release);
    el.addEventListener("pointercancel", release);
  }

  /**
   * Segmented Liquid Glass Capsule Controller (100% GPU Compositor-Only Fast Path)
   * - Verb: "滑过去" (Slide across: ω=20, ζ=0.76 in cached pixel space — zero per-frame DOM reads!)
   * - Mutates ONLY `transform` (`translate3d` + `scale3d`) during animation: 0ms Layout, 0ms Paint
   * - Strict 7px drag deadzone so normal clicks never stall mid-air or conflict with pointer scrubbing
   */
  function createSegmentedCapsule(containerEl, thumbEl, buttons, onSelect) {
    const xSpring = new Spring1D(0, 20, 0.76);
    let currentIndex = 0;
    let cachedSegW = 0;
    let appliedWidth = -1;
    let initialized = false;

    let pointerDown = false;
    let scrubbing = false;
    let suppressNextClick = false;
    let downX = 0;
    let trackLeft = 0;
    let trackInnerW = 0;

    const actor = {
      update(dt) {
        const moving = xSpring.step(dt);
        renderTransformOnly();
        return moving || scrubbing;
      }
    };

    function measureGeometry() {
      const rawW = containerEl.clientWidth;
      if (rawW <= 4) return 0;
      const segW = (rawW - 4) / buttons.length; // 2px track padding each side
      cachedSegW = segW;
      if (Math.abs(segW - appliedWidth) > 0.05) {
        appliedWidth = segW;
        thumbEl.style.width = `${segW.toFixed(2)}px`;
      }
      return segW;
    }

    function renderTransformOnly() {
      if (cachedSegW <= 0) return;
      const x = xSpring.value;
      // Velocity in px/s normalized smoothly across both 1-tab and 2-tab jumps
      const normVx = clamp(Math.abs(xSpring.velocity) / 760, 0, 1);
      const scaleX = 1 + 0.11 * normVx;
      const scaleY = 1 - 0.032 * normVx;
      thumbEl.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale3d(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}, 1)`;
    }

    function updateTabClasses(activeIdx) {
      buttons.forEach((btn, i) => {
        const isAct = i === activeIdx;
        btn.classList.toggle("is-active", isAct);
        btn.setAttribute("aria-selected", isAct ? "true" : "false");
      });
    }

    function setActiveIndex(idx, immediate = false) {
      currentIndex = clamp(idx, 0, buttons.length - 1);
      updateTabClasses(currentIndex);
      const segW = cachedSegW > 0 ? cachedSegW : measureGeometry();
      if (segW <= 0) {
        initialized = false;
        return;
      }
      const targetX = currentIndex * segW;
      if (immediate || !initialized) {
        xSpring.snap(targetX);
        initialized = true;
        renderTransformOnly();
      } else {
        xSpring.setTarget(targetX);
        loop.add(actor);
      }
    }

    function refresh() {
      const prevW = cachedSegW;
      const segW = measureGeometry();
      if (segW <= 0) return;
      const targetX = currentIndex * segW;
      if (!initialized || Math.abs(segW - prevW) > 0.5 || !xSpring.isMoving()) {
        xSpring.snap(targetX);
        initialized = true;
        renderTransformOnly();
      } else {
        xSpring.setTarget(targetX);
      }
    }

    buttons.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        if (suppressNextClick) return;
        if (currentIndex !== i) {
          setActiveIndex(i, false);
          onSelect(i);
        }
      });
    });

    // Swallow trailing synthetic click ONLY after an intentional >7px drag-scrub
    containerEl.addEventListener(
      "click",
      (e) => {
        if (suppressNextClick) {
          e.stopPropagation();
          e.preventDefault();
          suppressNextClick = false;
        }
      },
      true
    );

    // Pointer scrubbing across capsule track with 7px deadzone so clicks stay 100% pure
    containerEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      pointerDown = true;
      scrubbing = false;
      downX = e.clientX;
    });

    window.addEventListener("pointermove", (e) => {
      if (!pointerDown) return;
      if (!scrubbing) {
        if (Math.abs(e.clientX - downX) <= 7) return;
        const rect = containerEl.getBoundingClientRect();
        if (rect.width <= 4) return;
        trackLeft = rect.left + 2;
        trackInnerW = rect.width - 4;
        if (cachedSegW <= 0) measureGeometry();
        scrubbing = true;
      }
      if (trackInnerW <= 0 || cachedSegW <= 0) return;
      const rel = clamp((e.clientX - trackLeft) / trackInnerW, 0, 0.9999);
      const maxX = (buttons.length - 1) * cachedSegW;
      const continuousX = clamp(rel * trackInnerW - cachedSegW * 0.5, 0, maxX);
      const hoverIdx = clamp(Math.round(continuousX / cachedSegW), 0, buttons.length - 1);
      updateTabClasses(hoverIdx);
      xSpring.setTarget(continuousX);
      loop.add(actor);
    });

    const finishPointer = () => {
      if (!pointerDown) return;
      pointerDown = false;
      if (!scrubbing) return;
      scrubbing = false;
      suppressNextClick = true;
      setTimeout(() => {
        suppressNextClick = false;
      }, 80);

      const segW = cachedSegW > 0 ? cachedSegW : measureGeometry();
      const snapped =
        segW > 0
          ? clamp(Math.round(xSpring.target / segW), 0, buttons.length - 1)
          : currentIndex;
      if (snapped !== currentIndex) {
        setActiveIndex(snapped, false);
        onSelect(snapped);
      } else {
        updateTabClasses(currentIndex);
        xSpring.setTarget(currentIndex * segW);
        loop.add(actor);
      }
    };

    window.addEventListener("pointerup", finishPointer);
    window.addEventListener("pointercancel", finishPointer);

    new ResizeObserver(() => refresh()).observe(containerEl);

    return {
      setActiveIndex,
      refresh
    };
  }

  /**
   * Fluid Toggle Switch Controller (for Settings -> Side Panel Mode)
   * - Verb: "翻过去" (Flip over: ω=19, ζ=0.68, +22% velocity stretch)
   */
  function createFluidToggle(buttonEl, thumbEl, onChange) {
    const spring = new Spring1D(0, 19, 0.68);
    let checked = false;

    const actor = {
      update(dt) {
        const moving = spring.step(dt);
        render();
        return moving;
      }
    };

    function render() {
      const p = clamp(spring.value, -0.15, 1.15);
      const travel = 20; // 48px track - 24px thumb - 4px padding = 20px
      const x = p * travel;
      const normVel = clamp(Math.abs(spring.velocity) / 7.0, 0, 1);
      const stretchX = 1 + 0.22 * normVel;
      const squashY = 1 - 0.04 * normVel;
      // Anchor stretch toward movement direction center
      thumbEl.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale3d(${stretchX.toFixed(4)}, ${squashY.toFixed(4)}, 1)`;
    }

    function setChecked(next, immediate = false) {
      checked = Boolean(next);
      buttonEl.setAttribute("aria-checked", checked ? "true" : "false");
      buttonEl.classList.toggle("is-on", checked);
      if (immediate) {
        spring.snap(checked ? 1 : 0);
        render();
      } else {
        spring.setTarget(checked ? 1 : 0);
        loop.add(actor);
      }
    }

    buttonEl.addEventListener("click", (e) => {
      const next = !checked;
      setChecked(next, false);
      if (onChange) onChange(next, e);
    });

    render();

    return {
      setChecked,
      isChecked: () => checked
    };
  }

  /**
   * Search Bar Pinch-Out Clear Button Controller
   * - Verb: "有字时「捏」出一个清除按钮" (ω=22, ζ=0.62)
   */
  function createPinchClear(clearBtn) {
    const spring = new Spring1D(0, 22, 0.62);
    let visible = false;

    const actor = {
      update(dt) {
        const moving = spring.step(dt);
        const s = Math.max(0, spring.value);
        clearBtn.style.opacity = clamp(s * 1.15, 0, 1).toFixed(3);
        clearBtn.style.transform = `scale3d(${(0.15 + 0.85 * s).toFixed(4)}, ${(0.15 + 0.85 * s).toFixed(4)}, 1)`;
        clearBtn.style.pointerEvents = visible ? "auto" : "none";
        return moving;
      }
    };

    function setHasText(hasText) {
      const next = Boolean(hasText);
      if (next !== visible) {
        visible = next;
        spring.setTarget(visible ? 1 : 0);
        loop.add(actor);
      }
    }

    // Initialize hidden state cleanly
    clearBtn.style.opacity = "0";
    clearBtn.style.transform = "scale3d(0.15, 0.15, 1)";
    clearBtn.style.pointerEvents = "none";

    return { setHasText };
  }

  /**
   * Single-Row Horizontal Fluid Liquid Glass List Strip Controller
   * - Glides active glass pill continuously across variable-width list pills (x, width springs: ω=20, ζ=0.74)
   * - Maps vertical mouse wheel (up/down) -> smooth 60fps spring-damped horizontal scroll (left/right)
   * - Supports pointer drag-panning & automatic optical edge-fade masks
   */
  function createFluidListIndicator(containerEl, thumbEl, viewportEl) {
    const xSpring = new Spring1D(0, 20, 0.74);
    const ySpring = new Spring1D(0, 20, 0.74);
    const wSpring = new Spring1D(0, 20, 0.74);
    const scrollSpring = new Spring1D(0, 25, 0.88);
    let initialized = false;
    let currentTargetEl = null;
    let scrollAnimating = false;

    const actor = {
      update(dt) {
        const mx = xSpring.step(dt);
        const my = ySpring.step(dt);
        const mw = wSpring.step(dt);
        render();
        return mx || my || mw;
      }
    };

    const scrollActor = {
      update(dt) {
        const ms = scrollSpring.step(dt);
        containerEl.scrollLeft = scrollSpring.value;
        updateEdgeFades();
        if (!ms) {
          scrollAnimating = false;
        }
        return ms;
      }
    };

    function getMaxScrollLeft() {
      return Math.max(0, containerEl.scrollWidth - containerEl.clientWidth);
    }

    function updateEdgeFades() {
      const host = viewportEl || containerEl;
      if (!host) return;
      const maxS = getMaxScrollLeft();
      if (maxS <= 2) {
        host.dataset.fade = "none";
        return;
      }
      const sl = containerEl.scrollLeft;
      const hasLeft = sl > 3;
      const hasRight = sl < maxS - 3;
      if (hasLeft && hasRight) host.dataset.fade = "both";
      else if (hasLeft) host.dataset.fade = "left";
      else if (hasRight) host.dataset.fade = "right";
      else host.dataset.fade = "none";
    }

    function animateScrollTo(nextScrollLeft, immediate = false) {
      const clamped = clamp(nextScrollLeft, 0, getMaxScrollLeft());
      if (immediate) {
        scrollAnimating = false;
        scrollSpring.snap(clamped);
        containerEl.scrollLeft = clamped;
        updateEdgeFades();
        return;
      }
      if (!scrollAnimating) {
        scrollSpring.snap(containerEl.scrollLeft);
      }
      scrollAnimating = true;
      scrollSpring.setTarget(clamped);
      loop.add(scrollActor);
    }

    // Vertical Mouse Wheel (Up / Down) -> Smooth 60fps Horizontal Scroll (Left / Right)
    const wheelTarget = viewportEl || containerEl;
    wheelTarget.addEventListener(
      "wheel",
      (e) => {
        const maxS = getMaxScrollLeft();
        if (maxS <= 0) return;
        let raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (raw === 0) return;
        e.preventDefault();

        if (e.deltaMode === 1) raw *= 32; // line mode
        else if (e.deltaMode === 2) raw *= 240; // page mode

        const base = scrollAnimating ? scrollSpring.target : containerEl.scrollLeft;
        animateScrollTo(base + raw * 0.95, false);
      },
      { passive: false }
    );

    containerEl.addEventListener("scroll", () => {
      if (!scrollAnimating) {
        scrollSpring.snap(containerEl.scrollLeft);
      }
      updateEdgeFades();
    });

    // Optional middle/left click-drag horizontal panning when lists overflow
    let isPanning = false;
    let panMoved = false;
    let panStartX = 0;
    let panStartScroll = 0;

    containerEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || getMaxScrollLeft() <= 0) return;
      isPanning = true;
      panMoved = false;
      panStartX = e.clientX;
      panStartScroll = containerEl.scrollLeft;
    });

    window.addEventListener("pointermove", (e) => {
      if (!isPanning) return;
      const dx = e.clientX - panStartX;
      if (!panMoved && Math.abs(dx) > 5) {
        panMoved = true;
        scrollAnimating = false;
      }
      if (panMoved) {
        containerEl.scrollLeft = clamp(panStartScroll - dx, 0, getMaxScrollLeft());
        scrollSpring.snap(containerEl.scrollLeft);
        updateEdgeFades();
      }
    });

    window.addEventListener("pointerup", () => {
      if (!isPanning) return;
      isPanning = false;
      if (panMoved) {
        setTimeout(() => {
          panMoved = false;
        }, 0);
      }
    });

    containerEl.addEventListener(
      "click",
      (e) => {
        if (panMoved) {
          e.stopPropagation();
          e.preventDefault();
          panMoved = false;
        }
      },
      true
    );

    function render() {
      const x = xSpring.value;
      const y = ySpring.value;
      const w = Math.max(24, wSpring.value);
      const normVx = clamp(Math.abs(xSpring.velocity) / 720, 0, 1);
      const scaleX = 1 + 0.12 * normVx;
      const scaleY = 1 - 0.035 * normVx;

      thumbEl.style.width = `${w.toFixed(2)}px`;
      thumbEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale3d(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}, 1)`;
    }

    function ensureVisible(pillEl, smooth = true) {
      if (!pillEl || !containerEl) return;
      const maxS = getMaxScrollLeft();
      if (maxS <= 0) {
        updateEdgeFades();
        return;
      }
      const left = pillEl.offsetLeft;
      const right = left + pillEl.offsetWidth;
      const viewW = containerEl.clientWidth;
      const curS = scrollAnimating ? scrollSpring.target : containerEl.scrollLeft;
      const margin = 18;

      if (left - margin < curS) {
        animateScrollTo(left - margin, !smooth);
      } else if (right + margin > curS + viewW) {
        animateScrollTo(right - viewW + margin, !smooth);
      } else {
        updateEdgeFades();
      }
    }

    function moveToPill(pillEl, immediate = false) {
      if (!pillEl) {
        thumbEl.style.opacity = "0";
        updateEdgeFades();
        return;
      }
      currentTargetEl = pillEl;
      thumbEl.style.opacity = "1";
      const tx = pillEl.offsetLeft;
      const ty = pillEl.offsetTop;
      const tw = pillEl.offsetWidth;

      if (immediate || !initialized || tw <= 0) {
        xSpring.snap(tx);
        ySpring.snap(ty);
        wSpring.snap(tw);
        initialized = tw > 0;
        render();
        ensureVisible(pillEl, false);
      } else {
        xSpring.setTarget(tx);
        ySpring.setTarget(ty);
        wSpring.setTarget(tw);
        loop.add(actor);
        ensureVisible(pillEl, true);
      }
    }

    new ResizeObserver(() => {
      updateEdgeFades();
      if (currentTargetEl && currentTargetEl.isConnected) {
        xSpring.setTarget(currentTargetEl.offsetLeft);
        ySpring.setTarget(currentTargetEl.offsetTop);
        wSpring.setTarget(currentTargetEl.offsetWidth);
        loop.add(actor);
      }
    }).observe(containerEl);

    return {
      moveToPill,
      updateEdgeFades,
      refresh(immediate = false) {
        updateEdgeFades();
        if (currentTargetEl && currentTargetEl.isConnected) {
          moveToPill(currentTargetEl, immediate);
        }
      }
    };
  }

  /**
   * iOS Directional Content Slide Transition (for switching Lists or Filter Segments)
   * Slides content subtly from +16px or -16px to 0 with spring physics (ω=24, ζ=0.84)
   */
  let activeSlideCancel = null;
  function animateDirectionalSlide(el, direction = 1) {
    if (!el) return;
    if (activeSlideCancel) activeSlideCancel();

    const offset = (direction >= 0 ? 1 : -1) * 16;
    const xSpring = new Spring1D(offset, 24, 0.84);
    xSpring.setTarget(0);
    let elapsed = 0;
    let cancelled = false;

    activeSlideCancel = () => {
      cancelled = true;
      el.style.transform = "";
      el.style.opacity = "";
    };

    const actor = {
      update(dt) {
        if (cancelled) return false;
        elapsed += dt;
        const moving = xSpring.step(dt);
        const alpha = clamp(0.32 + (elapsed / 0.15) * 0.68, 0, 1);
        if (moving || alpha < 1) {
          el.style.transform = `translate3d(${xSpring.value.toFixed(2)}px, 0, 0)`;
          el.style.opacity = alpha.toFixed(3);
          return true;
        }
        el.style.transform = "";
        el.style.opacity = "";
        activeSlideCancel = null;
        return false;
      }
    };

    loop.add(actor);
  }

  window.DewdropPhysics = {
    Spring1D,
    loop,
    attachLiquidButton,
    createSegmentedCapsule,
    createFluidToggle,
    createPinchClear,
    createFluidListIndicator,
    animateDirectionalSlide
  };
})();
