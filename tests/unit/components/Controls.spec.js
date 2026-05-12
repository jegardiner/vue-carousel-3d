import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import Controls from '@/carousel-3d/Controls.vue'
import Carousel3d from '@/carousel-3d/Carousel3d.vue'
import Slide from '@/carousel-3d/Slide.vue'

describe('Controls', () => {
  it('mounts standalone and renders prev/next buttons', () => {
    const wrapper = mount(Controls)
    expect(wrapper.find('.prev').exists()).toBe(true)
    expect(wrapper.find('.next').exists()).toBe(true)
    wrapper.unmount()
  })

  it('renders the provided HTML in the buttons', () => {
    const wrapper = mount(Controls, {
      props: { prevHtml: '<b>P</b>', nextHtml: '<b>N</b>' }
    })
    expect(wrapper.find('.prev').html()).toContain('<b>P</b>')
    expect(wrapper.find('.next').html()).toContain('<b>N</b>')
    wrapper.unmount()
  })

  it('navigates carousel when clicked inside a Carousel3d', async () => {
    const wrapper = mount(Carousel3d, {
      props: { controlsVisible: true },
      slots: {
        default: () => [
          h(Slide, { index: 0, key: 0 }),
          h(Slide, { index: 1, key: 1 }),
          h(Slide, { index: 2, key: 2 })
        ]
      },
      attachTo: document.body
    })
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.currentIndex).toBe(0)
    await wrapper.find('.next').trigger('click')
    expect(wrapper.vm.currentIndex).toBe(1)
    await wrapper.find('.prev').trigger('click')
    expect(wrapper.vm.currentIndex).toBe(0)
    wrapper.unmount()
  })
})
