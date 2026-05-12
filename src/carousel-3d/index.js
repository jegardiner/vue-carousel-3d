// Vue 3 plugin: install receives the `app` instance instead of the global Vue
// constructor. Component registration uses `app.component()`.
import Slide from '@/carousel-3d/Slide.vue'
import Carousel3d from '@/carousel-3d/Carousel3d.vue'

const Carousel3dPlugin = {
  install(app) {
    app.component('Carousel3d', Carousel3d)
    app.component('Slide', Slide)
  }
}

export default Carousel3dPlugin

export { Carousel3d, Slide }
