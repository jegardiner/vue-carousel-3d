// Vue 3 changes vs the Vue 2 version:
// - `destroyed` lifecycle hook is renamed to `unmounted`
// - `process.server` was a Nuxt-only global; use a real environment check
const isBrowser = () => typeof window !== 'undefined'

const autoplay = {
  props: {
    /**
     * Flag to enable autoplay
     */
    autoplay: {
      type: Boolean,
      default: false
    },
    /**
     * Time elapsed before next slide
     */
    autoplayTimeout: {
      type: Number,
      default: 2000
    },
    /**
     * Flag to pause autoplay on hover
     */
    autoplayHoverPause: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      autoplayInterval: null
    }
  },
  unmounted() {
    if (!isBrowser()) return

    this.pauseAutoplay()

    if (this.$el && this.$el.removeEventListener) {
      this.$el.removeEventListener('mouseenter', this.pauseAutoplay)
      this.$el.removeEventListener('mouseleave', this.startAutoplay)
    }
  },
  methods: {
    pauseAutoplay() {
      if (this.autoplayInterval) {
        clearInterval(this.autoplayInterval)
        this.autoplayInterval = null
      }
    },
    startAutoplay() {
      if (this.autoplay) {
        this.autoplayInterval = setInterval(() => {
          this.dir === 'ltr' ? this.goPrev() : this.goNext()
        }, this.autoplayTimeout)
      }
    }
  },
  mounted() {
    if (!isBrowser()) return

    if (this.autoplayHoverPause && this.$el && this.$el.addEventListener) {
      this.$el.addEventListener('mouseenter', this.pauseAutoplay)
      this.$el.addEventListener('mouseleave', this.startAutoplay)
    }

    this.startAutoplay()
  }
}

export default autoplay
