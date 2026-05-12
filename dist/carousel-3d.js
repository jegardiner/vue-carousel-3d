import { openBlock as d, createElementBlock as p, normalizeStyle as o, normalizeClass as c, renderSlot as x, createElementVNode as h, withModifiers as m, resolveComponent as I, createBlock as S, createCommentVNode as y } from "vue";
const f = (t, i) => {
  const e = t.__vccOpts || t;
  for (const [n, r] of i)
    e[n] = r;
  return e;
}, w = {
  name: "Slide",
  // Vue 3: replace `this.$parent` access with explicit provide/inject.
  // The carousel exposes itself as `carousel`; if a Slide is somehow rendered
  // outside a Carousel3d, `inject` returns the default (null) and we degrade
  // gracefully instead of throwing.
  inject: {
    parent: {
      from: "carousel",
      default: null
    }
  },
  props: {
    index: {
      type: Number,
      required: !0
    }
  },
  data() {
    return {
      styles: {},
      zIndex: 999
    };
  },
  computed: {
    isCurrent() {
      return this.parent ? this.index === this.parent.currentIndex : !1;
    },
    leftIndex() {
      return !this.parent || this.parent.oneDirectional && this.getSideIndex(this.parent.leftIndices) > this.parent.currentIndex - 1 ? -1 : this.getSideIndex(this.parent.leftIndices);
    },
    rightIndex() {
      return !this.parent || this.parent.oneDirectional && this.getSideIndex(this.parent.rightIndices) > this.parent.total - this.parent.currentIndex - 2 ? -1 : this.getSideIndex(this.parent.rightIndices);
    },
    slideStyle() {
      let t = {};
      if (!this.parent) return t;
      if (!this.isCurrent) {
        const i = this.leftIndex, e = this.rightIndex;
        (e >= 0 || i >= 0) && (t = e >= 0 ? this.calculatePosition(e, !0, this.zIndex) : this.calculatePosition(i, !1, this.zIndex), t.opacity = 1, t.visibility = "visible"), this.parent.hasHiddenSlides && (this.matchIndex(this.parent.leftOutIndex) ? t = this.calculatePosition(this.parent.leftIndices.length - 1, !1, this.zIndex) : this.matchIndex(this.parent.rightOutIndex) && (t = this.calculatePosition(this.parent.rightIndices.length - 1, !0, this.zIndex)));
      }
      return Object.assign(t, {
        "border-width": this.parent.border + "px",
        width: this.parent.slideWidth + "px",
        height: this.parent.slideHeight + "px",
        transition: " transform " + this.parent.animationSpeed + "ms,                opacity " + this.parent.animationSpeed + "ms,                visibility " + this.parent.animationSpeed + "ms"
      });
    },
    computedClasses() {
      return {
        [`left-${this.leftIndex + 1}`]: this.leftIndex >= 0,
        [`right-${this.rightIndex + 1}`]: this.rightIndex >= 0,
        current: this.isCurrent
      };
    }
  },
  mounted() {
    this.parent && typeof this.parent.registerSlide == "function" && this.parent.registerSlide(this);
  },
  beforeUnmount() {
    this.parent && typeof this.parent.unregisterSlide == "function" && this.parent.unregisterSlide(this);
  },
  methods: {
    getSideIndex(t) {
      let i = -1;
      return t.forEach((e, n) => {
        this.matchIndex(e) && (i = n);
      }), i;
    },
    matchIndex(t) {
      return t >= 0 ? this.index === t : this.parent.total + t === this.index;
    },
    calculatePosition(t, i, e) {
      const n = this.parent.disable3d ? 0 : parseInt(this.parent.inverseScaling, 10) + (t + 1) * 100, r = this.parent.disable3d ? 0 : parseInt(this.parent.perspective, 10), s = this.parent.space === "auto" ? parseInt((t + 1) * (this.parent.width / 1.5), 10) : parseInt((t + 1) * this.parent.space, 10), a = i ? "translateX(" + s + "px) translateZ(-" + n + "px) rotateY(-" + r + "deg)" : "translateX(-" + s + "px) translateZ(-" + n + "px) rotateY(" + r + "deg)", v = this.parent.space === "auto" ? 0 : parseInt((t + 1) * this.parent.space, 10);
      return {
        transform: a,
        top: v,
        zIndex: e - (Math.abs(t) + 1)
      };
    },
    goTo() {
      if (this.parent)
        if (!this.isCurrent)
          this.parent.clickable === !0 && this.parent.goFar(this.index);
        else {
          const { index: t } = this;
          this.parent.onMainSlideClick({ index: t });
        }
    }
  }
};
function b(t, i, e, n, r, s) {
  return d(), p("div", {
    class: c(["carousel-3d-slide", s.computedClasses]),
    style: o(s.slideStyle),
    onClick: i[0] || (i[0] = (a) => s.goTo())
  }, [
    x(t.$slots, "default", {
      index: e.index,
      isCurrent: s.isCurrent,
      leftIndex: s.leftIndex,
      rightIndex: s.rightIndex
    })
  ], 6);
}
const L = /* @__PURE__ */ f(w, [["render", b]]), g = () => typeof window < "u", M = {
  props: {
    /**
     * Flag to enable autoplay
     */
    autoplay: {
      type: Boolean,
      default: !1
    },
    /**
     * Time elapsed before next slide
     */
    autoplayTimeout: {
      type: Number,
      default: 2e3
    },
    /**
     * Flag to pause autoplay on hover
     */
    autoplayHoverPause: {
      type: Boolean,
      default: !0
    }
  },
  data() {
    return {
      autoplayInterval: null
    };
  },
  unmounted() {
    g() && (this.pauseAutoplay(), this.$el && this.$el.removeEventListener && (this.$el.removeEventListener("mouseenter", this.pauseAutoplay), this.$el.removeEventListener("mouseleave", this.startAutoplay)));
  },
  methods: {
    pauseAutoplay() {
      this.autoplayInterval && (clearInterval(this.autoplayInterval), this.autoplayInterval = null);
    },
    startAutoplay() {
      this.autoplay && (this.autoplayInterval = setInterval(() => {
        this.dir === "ltr" ? this.goPrev() : this.goNext();
      }, this.autoplayTimeout));
    }
  },
  mounted() {
    g() && (this.autoplayHoverPause && this.$el && this.$el.addEventListener && (this.$el.addEventListener("mouseenter", this.pauseAutoplay), this.$el.addEventListener("mouseleave", this.startAutoplay)), this.startAutoplay());
  }
}, N = {
  name: "Controls",
  // Same as Slide.vue: inject the carousel instance instead of using $parent.
  inject: {
    parent: {
      from: "carousel",
      default: null
    }
  },
  props: {
    /**
     * Width in pixels of the navigation buttons
     */
    width: {
      type: [String, Number],
      default: 50
    },
    /**
     * Height in pixels of the navigation buttons
     */
    height: {
      type: [String, Number],
      default: 60
    },
    /**
     * Text content of the navigation prev button
     */
    prevHtml: {
      type: String,
      default: "&lsaquo;"
    },
    /**
     * Text content of the navigation next button
     */
    nextHtml: {
      type: String,
      default: "&rsaquo;"
    }
  }
}, C = { class: "carousel-3d-controls" }, $ = ["innerHTML"], P = ["innerHTML"];
function _(t, i, e, n, r, s) {
  return d(), p("div", C, [
    h("a", {
      href: "#",
      class: c(["prev", { disabled: !s.parent || !s.parent.isPrevPossible }]),
      onClick: i[0] || (i[0] = m((a) => s.parent && s.parent.goPrev(), ["prevent"])),
      style: o(`width: ${e.width}px; height: ${e.height}px; line-height: ${e.height}px;`),
      "aria-label": "Previous slide"
    }, [
      h("span", { innerHTML: e.prevHtml }, null, 8, $)
    ], 6),
    h("a", {
      href: "#",
      class: c(["next", { disabled: !s.parent || !s.parent.isNextPossible }]),
      onClick: i[1] || (i[1] = m((a) => s.parent && s.parent.goNext(), ["prevent"])),
      style: o(`width: ${e.width}px; height: ${e.height}px; line-height: ${e.height}px;`),
      "aria-label": "Next slide"
    }, [
      h("span", { innerHTML: e.nextHtml }, null, 8, P)
    ], 6)
  ]);
}
const E = /* @__PURE__ */ f(N, [["render", _], ["__scopeId", "data-v-24df313a"]]), l = () => {
}, u = () => typeof window < "u", H = {
  name: "Carousel3d",
  components: {
    Controls: E
  },
  mixins: [M],
  props: {
    count: {
      type: [Number, String],
      default: 0
    },
    perspective: {
      type: [Number, String],
      default: 35
    },
    display: {
      type: [Number, String],
      default: 5
    },
    loop: {
      type: Boolean,
      default: !0
    },
    animationSpeed: {
      type: [Number, String],
      default: 500
    },
    dir: {
      type: String,
      default: "rtl"
    },
    width: {
      type: [Number, String],
      default: 360
    },
    height: {
      type: [Number, String],
      default: 270
    },
    border: {
      type: [Number, String],
      default: 1
    },
    space: {
      type: [Number, String],
      default: "auto"
    },
    startIndex: {
      type: [Number, String],
      default: 0
    },
    clickable: {
      type: Boolean,
      default: !0
    },
    disable3d: {
      type: Boolean,
      default: !1
    },
    minSwipeDistance: {
      type: Number,
      default: 10
    },
    inverseScaling: {
      type: [Number, String],
      default: 300
    },
    controlsVisible: {
      type: Boolean,
      default: !1
    },
    controlsPrevHtml: {
      type: String,
      default: "&lsaquo;"
    },
    controlsNextHtml: {
      type: String,
      default: "&rsaquo;"
    },
    controlsWidth: {
      type: [String, Number],
      default: 50
    },
    controlsHeight: {
      type: [String, Number],
      default: 50
    },
    onLastSlide: {
      type: Function,
      default: l
    },
    onSlideChange: {
      type: Function,
      default: l
    },
    bias: {
      type: String,
      default: "left"
    },
    onMainSlideClick: {
      type: Function,
      default: l
    },
    oneDirectional: {
      type: Boolean,
      default: !1
    }
  },
  emits: ["before-slide-change", "after-slide-change", "last-slide"],
  /**
   * Vue 3: expose this carousel instance to descendant `<slide>` components via
   * provide/inject. This replaces the Vue 2 `this.$parent` access pattern, which
   * was fragile and isn't recommended in Vue 3. Slides also self-register here
   * (see registerSlide/unregisterSlide), which removes the need for the
   * MutationObserver and avoids inspecting raw slot VNodes.
   */
  provide() {
    return {
      carousel: this
    };
  },
  data() {
    return {
      viewport: 0,
      currentIndex: 0,
      total: 0,
      dragOffsetX: 0,
      dragStartX: 0,
      dragOffsetY: 0,
      dragStartY: 0,
      mousedown: !1,
      zIndex: 998,
      // Track registered slide child component instances rather than poking at
      // slot VNodes (whose shape changed in Vue 3 and which can include Fragments).
      slides: []
    };
  },
  watch: {
    count() {
      this.computeData();
    },
    "slides.length"() {
      this.computeData();
    }
  },
  computed: {
    isLastSlide() {
      return this.currentIndex === this.total - 1;
    },
    isFirstSlide() {
      return this.currentIndex === 0;
    },
    isNextPossible() {
      return !(!this.loop && this.isLastSlide);
    },
    isPrevPossible() {
      return !(!this.loop && this.isFirstSlide);
    },
    slideWidth() {
      const t = this.viewport, i = parseInt(this.width, 10) + parseInt(this.border, 10) * 2;
      return t < i && u() ? t : i;
    },
    slideHeight() {
      const t = parseInt(this.width, 10) + parseInt(this.border, 10) * 2, i = parseInt(parseInt(this.height, 10) + this.border * 2, 10), e = this.calculateAspectRatio(t, i);
      return this.slideWidth / e;
    },
    visible() {
      return this.display > this.total ? this.total : this.display;
    },
    hasHiddenSlides() {
      return this.total > this.visible;
    },
    leftIndices() {
      let t = (this.visible - 1) / 2;
      t = this.bias.toLowerCase() === "left" ? Math.ceil(t) : Math.floor(t);
      const i = [];
      for (let e = 1; e <= t; e++)
        i.push(
          this.dir === "ltr" ? (this.currentIndex + e) % this.total : (this.currentIndex - e) % this.total
        );
      return i;
    },
    rightIndices() {
      let t = (this.visible - 1) / 2;
      t = this.bias.toLowerCase() === "right" ? Math.ceil(t) : Math.floor(t);
      const i = [];
      for (let e = 1; e <= t; e++)
        i.push(
          this.dir === "ltr" ? (this.currentIndex - e) % this.total : (this.currentIndex + e) % this.total
        );
      return i;
    },
    leftOutIndex() {
      let t = (this.visible - 1) / 2;
      return t = this.bias.toLowerCase() === "left" ? Math.ceil(t) : Math.floor(t), t++, this.dir === "ltr" ? this.total - this.currentIndex - t <= 0 ? -parseInt(this.total - this.currentIndex - t, 10) : this.currentIndex + t : this.currentIndex - t;
    },
    rightOutIndex() {
      let t = (this.visible - 1) / 2;
      return t = this.bias.toLowerCase() === "right" ? Math.ceil(t) : Math.floor(t), t++, this.dir === "ltr" ? this.currentIndex - t : this.total - this.currentIndex - t <= 0 ? -parseInt(this.total - this.currentIndex - t, 10) : this.currentIndex + t;
    }
  },
  methods: {
    /**
     * Called by child <slide> components on mount.
     */
    registerSlide(t) {
      this.slides.push(t);
    },
    /**
     * Called by child <slide> components on unmount.
     */
    unregisterSlide(t) {
      const i = this.slides.indexOf(t);
      i !== -1 && this.slides.splice(i, 1);
    },
    /**
     * Go to next slide
     */
    goNext() {
      this.isNextPossible && (this.isLastSlide ? this.goSlide(0) : this.goSlide(this.currentIndex + 1));
    },
    /**
     * Go to previous slide
     */
    goPrev() {
      this.isPrevPossible && (this.isFirstSlide ? this.goSlide(this.total - 1) : this.goSlide(this.currentIndex - 1));
    },
    /**
     * Go to slide
     * @param  {Number} index of slide where to go
     */
    goSlide(t) {
      this.currentIndex = t < 0 || t > this.total - 1 ? 0 : t, this.isLastSlide && (this.onLastSlide !== l && console.warn("onLastSlide deprecated, please use @last-slide"), this.onLastSlide(this.currentIndex), this.$emit("last-slide", this.currentIndex)), this.$emit("before-slide-change", this.currentIndex), setTimeout(() => this.animationEnd(), this.animationSpeed);
    },
    /**
     * Go to a far slide
     */
    goFar(t) {
      let i = t === this.total - 1 && this.isFirstSlide ? -1 : t - this.currentIndex;
      this.isLastSlide && t === 0 && (i = 1);
      const e = i < 0 ? -i : i;
      let n = 0, r = 0;
      for (; r < e; )
        r += 1, setTimeout(() => i < 0 ? this.goPrev(e) : this.goNext(e), e === 1 ? 0 : n), n += this.animationSpeed / e;
    },
    /**
     * Trigger actions when animation ends
     */
    animationEnd() {
      this.onSlideChange !== l && console.warn("onSlideChange deprecated, please use @after-slide-change"), this.onSlideChange(this.currentIndex), this.$emit("after-slide-change", this.currentIndex);
    },
    /**
     * Trigger actions when mouse/touch is released
     */
    handleMouseup() {
      this.mousedown = !1, this.dragOffsetX = 0, this.dragOffsetY = 0;
    },
    /**
     * Trigger actions when mouse/touch starts
     */
    handleMousedown(t) {
      t.touches || t.preventDefault(), this.mousedown = !0, this.dragStartX = "ontouchstart" in window ? t.touches[0].clientX : t.clientX, this.dragStartY = "ontouchstart" in window ? t.touches[0].clientY : t.clientY;
    },
    /**
     * Trigger actions when mouse is pressed and then moved (drag/swipe)
     */
    handleMousemove(t) {
      if (!this.mousedown)
        return;
      const i = "ontouchstart" in window ? t.touches[0].clientX : t.clientX, e = "ontouchstart" in window ? t.touches[0].clientY : t.clientY, n = this.dragStartX - i, r = this.dragStartY - e;
      this.dragOffsetX = n, this.dragOffsetY = r, !(Math.abs(this.dragOffsetY) > Math.abs(this.dragOffsetX)) && (this.dragOffsetX > this.minSwipeDistance ? (this.handleMouseup(), this.goNext()) : this.dragOffsetX < -this.minSwipeDistance && (this.handleMouseup(), this.goPrev()));
    },
    /**
     * Calculate slide width and keep defined aspect ratio
     * @return {Number} Aspect ratio number
     */
    calculateAspectRatio(t, i) {
      return Math.min(t / i);
    },
    /**
     * Re-compute the number of slides and current slide
     */
    computeData(t) {
      this.total = this.slides.length, (t || this.currentIndex >= this.total) && (this.currentIndex = parseInt(this.startIndex, 10) > this.total - 1 ? this.total - 1 : parseInt(this.startIndex, 10)), this.$el && typeof this.$el.clientWidth == "number" && (this.viewport = this.$el.clientWidth);
    },
    setSize() {
      if (!this.$el) return;
      this.$el.style.cssText += "height:" + this.slideHeight + "px;";
      const t = this.$el.childNodes[0];
      t && t.style && (t.style.cssText += "width:" + this.slideWidth + "px; height:" + this.slideHeight + "px;");
    }
  },
  mounted() {
    u() && (this.$nextTick(() => {
      this.computeData(!0);
    }), window.addEventListener("resize", this.setSize), "ontouchstart" in window ? (this.$el.addEventListener("touchstart", this.handleMousedown), this.$el.addEventListener("touchend", this.handleMouseup), this.$el.addEventListener("touchmove", this.handleMousemove)) : (this.$el.addEventListener("mousedown", this.handleMousedown), this.$el.addEventListener("mouseup", this.handleMouseup), this.$el.addEventListener("mousemove", this.handleMousemove)));
  },
  // Vue 3: `beforeDestroy` was renamed to `beforeUnmount`.
  beforeUnmount() {
    u() && ("ontouchstart" in window ? (this.$el.removeEventListener("touchstart", this.handleMousedown), this.$el.removeEventListener("touchend", this.handleMouseup), this.$el.removeEventListener("touchmove", this.handleMousemove)) : (this.$el.removeEventListener("mousedown", this.handleMousedown), this.$el.removeEventListener("mouseup", this.handleMouseup), this.$el.removeEventListener("mousemove", this.handleMousemove)), window.removeEventListener("resize", this.setSize));
  }
};
function O(t, i, e, n, r, s) {
  const a = I("controls");
  return d(), p("div", {
    class: "carousel-3d-container",
    style: o({ height: s.slideHeight + "px" })
  }, [
    h("div", {
      class: "carousel-3d-slider",
      style: o({ width: s.slideWidth + "px", height: s.slideHeight + "px" })
    }, [
      x(t.$slots, "default", {}, void 0, !0)
    ], 4),
    e.controlsVisible ? (d(), S(a, {
      key: 0,
      "next-html": e.controlsNextHtml,
      "prev-html": e.controlsPrevHtml,
      width: e.controlsWidth,
      height: e.controlsHeight
    }, null, 8, ["next-html", "prev-html", "width", "height"])) : y("", !0)
  ], 4);
}
const X = /* @__PURE__ */ f(H, [["render", O], ["__scopeId", "data-v-2b3ca608"]]), Y = {
  install(t) {
    t.component("Carousel3d", X), t.component("Slide", L);
  }
};
export {
  X as Carousel3d,
  L as Slide,
  Y as default
};
