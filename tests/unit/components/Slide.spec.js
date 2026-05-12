import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import Carousel3d from '@/carousel-3d/Carousel3d.vue'
import Slide from '@/carousel-3d/Slide.vue'

describe('Slide', () => {
  it('mounts standalone (without a parent carousel) and degrades gracefully', () => {
    const wrapper = mount(Slide, { props: { index: 0 } })
    expect(wrapper.find('.carousel-3d-slide').exists()).toBe(true)
    expect(wrapper.vm.isCurrent).toBe(false)
    expect(wrapper.vm.leftIndex).toBe(-1)
    expect(wrapper.vm.rightIndex).toBe(-1)
    wrapper.unmount()
  })

  it('registers and unregisters with a parent carousel', async () => {
    const wrapper = mount(Carousel3d, {
      slots: {
        default: () => [
          h(Slide, { index: 0, key: 0 }),
          h(Slide, { index: 1, key: 1 })
        ]
      },
      attachTo: document.body
    })
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.slides.length).toBe(2)
    wrapper.unmount()
  })

  it('marks the slide at currentIndex as current', async () => {
    const wrapper = mount(Carousel3d, {
      slots: {
        default: () => [
          h(Slide, { index: 0, key: 0 }),
          h(Slide, { index: 1, key: 1 })
        ]
      },
      attachTo: document.body
    })
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()

    const slideEls = wrapper.findAll('.carousel-3d-slide')
    expect(slideEls.length).toBe(2)
    expect(slideEls[0].classes()).toContain('current')
    expect(slideEls[1].classes()).not.toContain('current')

    wrapper.unmount()
  })
})
