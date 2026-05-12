<template>
  <div class="carousel-3d-container" :style="{ height: slideHeight + 'px' }">
    <div
      class="carousel-3d-slider"
      :style="{ width: slideWidth + 'px', height: slideHeight + 'px' }"
    >
      <slot></slot>
    </div>
    <controls
      v-if="controlsVisible"
      :next-html="controlsNextHtml"
      :prev-html="controlsPrevHtml"
      :width="controlsWidth"
      :height="controlsHeight"
    ></controls>
  </div>
</template>

<script>
import autoplay from '@/carousel-3d/mixins/autoplay'
import Controls from '@/carousel-3d/Controls.vue'

const noop = () => {}

const isBrowser = () => typeof window !== 'undefined'

export default {
  name: 'Carousel3d',
  components: {
    Controls
  },
  mixins: [autoplay],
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
      default: true
    },
    animationSpeed: {
      type: [Number, String],
      default: 500
    },
    dir: {
      type: String,
      default: 'rtl'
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
      default: 'auto'
    },
    startIndex: {
      type: [Number, String],
      default: 0
    },
    clickable: {
      type: Boolean,
      default: true
    },
    disable3d: {
      type: Boolean,
      default: false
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
      default: false
    },
    controlsPrevHtml: {
      type: String,
      default: '&lsaquo;'
    },
    controlsNextHtml: {
      type: String,
      default: '&rsaquo;'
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
      default: noop
    },
    onSlideChange: {
      type: Function,
      default: noop
    },
    bias: {
      type: String,
      default: 'left'
    },
    onMainSlideClick: {
      type: Function,
      default: noop
    },
    oneDirectional: {
      type: Boolean,
      default: false
    }
  },
  emits: ['before-slide-change', 'after-slide-change', 'last-slide'],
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
    }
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
      mousedown: false,
      zIndex: 998,
      // Track registered slide child component instances rather than poking at
      // slot VNodes (whose shape changed in Vue 3 and which can include Fragments).
      slides: []
    }
  },
  watch: {
    count() {
      this.computeData()
    },
    'slides.length'() {
      // When slides are added or removed dynamically, recompute totals.
      this.computeData()
    }
  },
  computed: {
    isLastSlide() {
      return this.currentIndex === this.total - 1
    },
    isFirstSlide() {
      return this.currentIndex === 0
    },
    isNextPossible() {
      return !(!this.loop && this.isLastSlide)
    },
    isPrevPossible() {
      return !(!this.loop && this.isFirstSlide)
    },
    slideWidth() {
      const vw = this.viewport
      const sw = parseInt(this.width, 10) + parseInt(this.border, 10) * 2

      // `process.browser` was a Nuxt-only global; use a real environment check.
      return vw < sw && isBrowser() ? vw : sw
    },
    slideHeight() {
      const sw = parseInt(this.width, 10) + parseInt(this.border, 10) * 2
      const sh = parseInt(parseInt(this.height, 10) + this.border * 2, 10)
      const ar = this.calculateAspectRatio(sw, sh)

      return this.slideWidth / ar
    },
    visible() {
      return this.display > this.total ? this.total : this.display
    },
    hasHiddenSlides() {
      return this.total > this.visible
    },
    leftIndices() {
      let n = (this.visible - 1) / 2

      n = this.bias.toLowerCase() === 'left' ? Math.ceil(n) : Math.floor(n)

      const indices = []

      for (let m = 1; m <= n; m++) {
        indices.push(
          this.dir === 'ltr'
            ? (this.currentIndex + m) % this.total
            : (this.currentIndex - m) % this.total
        )
      }

      return indices
    },
    rightIndices() {
      let n = (this.visible - 1) / 2

      n = this.bias.toLowerCase() === 'right' ? Math.ceil(n) : Math.floor(n)
      const indices = []

      for (let m = 1; m <= n; m++) {
        indices.push(
          this.dir === 'ltr'
            ? (this.currentIndex - m) % this.total
            : (this.currentIndex + m) % this.total
        )
      }

      return indices
    },
    leftOutIndex() {
      let n = (this.visible - 1) / 2

      n = this.bias.toLowerCase() === 'left' ? Math.ceil(n) : Math.floor(n)
      n++

      if (this.dir === 'ltr') {
        return this.total - this.currentIndex - n <= 0
          ? -parseInt(this.total - this.currentIndex - n, 10)
          : this.currentIndex + n
      } else {
        return this.currentIndex - n
      }
    },
    rightOutIndex() {
      let n = (this.visible - 1) / 2

      n = this.bias.toLowerCase() === 'right' ? Math.ceil(n) : Math.floor(n)
      n++

      if (this.dir === 'ltr') {
        return this.currentIndex - n
      } else {
        return this.total - this.currentIndex - n <= 0
          ? -parseInt(this.total - this.currentIndex - n, 10)
          : this.currentIndex + n
      }
    }
  },
  methods: {
    /**
     * Called by child <slide> components on mount.
     */
    registerSlide(slide) {
      this.slides.push(slide)
    },
    /**
     * Called by child <slide> components on unmount.
     */
    unregisterSlide(slide) {
      const i = this.slides.indexOf(slide)
      if (i !== -1) {
        this.slides.splice(i, 1)
      }
    },
    /**
     * Go to next slide
     */
    goNext() {
      if (this.isNextPossible) {
        this.isLastSlide ? this.goSlide(0) : this.goSlide(this.currentIndex + 1)
      }
    },
    /**
     * Go to previous slide
     */
    goPrev() {
      if (this.isPrevPossible) {
        this.isFirstSlide ? this.goSlide(this.total - 1) : this.goSlide(this.currentIndex - 1)
      }
    },
    /**
     * Go to slide
     * @param  {Number} index of slide where to go
     */
    goSlide(index) {
      this.currentIndex = index < 0 || index > this.total - 1 ? 0 : index

      if (this.isLastSlide) {
        if (this.onLastSlide !== noop) {
          // eslint-disable-next-line no-console
          console.warn('onLastSlide deprecated, please use @last-slide')
        }
        this.onLastSlide(this.currentIndex)

        this.$emit('last-slide', this.currentIndex)
      }

      this.$emit('before-slide-change', this.currentIndex)

      setTimeout(() => this.animationEnd(), this.animationSpeed)
    },
    /**
     * Go to a far slide
     */
    goFar(index) {
      let diff = index === this.total - 1 && this.isFirstSlide ? -1 : index - this.currentIndex

      if (this.isLastSlide && index === 0) {
        diff = 1
      }

      const diff2 = diff < 0 ? -diff : diff
      let timeBuff = 0
      let i = 0

      while (i < diff2) {
        i += 1
        const timeout = diff2 === 1 ? 0 : timeBuff

        setTimeout(() => (diff < 0 ? this.goPrev(diff2) : this.goNext(diff2)), timeout)

        timeBuff += this.animationSpeed / diff2
      }
    },
    /**
     * Trigger actions when animation ends
     */
    animationEnd() {
      if (this.onSlideChange !== noop) {
        // eslint-disable-next-line no-console
        console.warn('onSlideChange deprecated, please use @after-slide-change')
      }
      this.onSlideChange(this.currentIndex)

      this.$emit('after-slide-change', this.currentIndex)
    },
    /**
     * Trigger actions when mouse/touch is released
     */
    handleMouseup() {
      this.mousedown = false
      this.dragOffsetX = 0
      this.dragOffsetY = 0
    },
    /**
     * Trigger actions when mouse/touch starts
     */
    handleMousedown(e) {
      if (!e.touches) {
        e.preventDefault()
      }

      this.mousedown = true
      this.dragStartX = 'ontouchstart' in window ? e.touches[0].clientX : e.clientX
      this.dragStartY = 'ontouchstart' in window ? e.touches[0].clientY : e.clientY
    },
    /**
     * Trigger actions when mouse is pressed and then moved (drag/swipe)
     */
    handleMousemove(e) {
      if (!this.mousedown) {
        return
      }

      const eventPosX = 'ontouchstart' in window ? e.touches[0].clientX : e.clientX
      const eventPosY = 'ontouchstart' in window ? e.touches[0].clientY : e.clientY
      const deltaX = this.dragStartX - eventPosX
      const deltaY = this.dragStartY - eventPosY

      this.dragOffsetX = deltaX
      this.dragOffsetY = deltaY

      // If the swipe is more significant on the Y axis, treat as scroll.
      if (Math.abs(this.dragOffsetY) > Math.abs(this.dragOffsetX)) {
        return
      }

      if (this.dragOffsetX > this.minSwipeDistance) {
        this.handleMouseup()
        this.goNext()
      } else if (this.dragOffsetX < -this.minSwipeDistance) {
        this.handleMouseup()
        this.goPrev()
      }
    },
    /**
     * Calculate slide width and keep defined aspect ratio
     * @return {Number} Aspect ratio number
     */
    calculateAspectRatio(width, height) {
      return Math.min(width / height)
    },
    /**
     * Re-compute the number of slides and current slide
     */
    computeData(firstRun) {
      this.total = this.slides.length
      if (firstRun || this.currentIndex >= this.total) {
        this.currentIndex =
          parseInt(this.startIndex, 10) > this.total - 1
            ? this.total - 1
            : parseInt(this.startIndex, 10)
      }

      if (this.$el && typeof this.$el.clientWidth === 'number') {
        this.viewport = this.$el.clientWidth
      }
    },
    setSize() {
      if (!this.$el) return
      this.$el.style.cssText += 'height:' + this.slideHeight + 'px;'
      const slider = this.$el.childNodes[0]
      if (slider && slider.style) {
        slider.style.cssText +=
          'width:' + this.slideWidth + 'px;' + ' height:' + this.slideHeight + 'px;'
      }
    }
  },
  mounted() {
    if (!isBrowser()) return

    // Wait a tick so child <slide> components have registered themselves.
    this.$nextTick(() => {
      this.computeData(true)
    })

    window.addEventListener('resize', this.setSize)

    if ('ontouchstart' in window) {
      this.$el.addEventListener('touchstart', this.handleMousedown)
      this.$el.addEventListener('touchend', this.handleMouseup)
      this.$el.addEventListener('touchmove', this.handleMousemove)
    } else {
      this.$el.addEventListener('mousedown', this.handleMousedown)
      this.$el.addEventListener('mouseup', this.handleMouseup)
      this.$el.addEventListener('mousemove', this.handleMousemove)
    }
  },
  // Vue 3: `beforeDestroy` was renamed to `beforeUnmount`.
  beforeUnmount() {
    if (!isBrowser()) return

    if ('ontouchstart' in window) {
      this.$el.removeEventListener('touchstart', this.handleMousedown)
      this.$el.removeEventListener('touchend', this.handleMouseup)
      this.$el.removeEventListener('touchmove', this.handleMousemove)
    } else {
      this.$el.removeEventListener('mousedown', this.handleMousedown)
      this.$el.removeEventListener('mouseup', this.handleMouseup)
      this.$el.removeEventListener('mousemove', this.handleMousemove)
    }

    window.removeEventListener('resize', this.setSize)
  }
}
</script>

<style scoped>
.carousel-3d-container {
  min-height: 1px;
  width: 100%;
  position: relative;
  z-index: 0;
  overflow: hidden;
  margin: 20px auto;
  box-sizing: border-box;
}

.carousel-3d-slider {
  position: relative;
  margin: 0 auto;
  transform-style: preserve-3d;
  -webkit-perspective: 1000px;
  -moz-perspective: 1000px;
  perspective: 1000px;
}
</style>
