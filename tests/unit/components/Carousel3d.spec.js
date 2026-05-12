import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import Carousel3d from '@/carousel-3d/Carousel3d.vue'
import Slide from '@/carousel-3d/Slide.vue'

const makeSlideVNodes = (n) =>
  Array.from({ length: n }, (_, i) => h(Slide, { index: i, key: i }, () => `slide-${i}`))

const mountCarousel = (props = {}, slideCount = 0) =>
  mount(Carousel3d, {
    props,
    slots: slideCount > 0 ? { default: () => makeSlideVNodes(slideCount) } : {},
    attachTo: document.body
  })

describe('Carousel3d', () => {
  it('mounts successfully', () => {
    const wrapper = mountCarousel()
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.carousel-3d-container').exists()).toBe(true)
    expect(wrapper.find('.carousel-3d-slider').exists()).toBe(true)
    wrapper.unmount()
  })

  it('unmounts successfully', () => {
    const wrapper = mountCarousel()
    expect(() => wrapper.unmount()).not.toThrow()
  })

  it('registers 0 slides when 0 slides are added to the slots', () => {
    const wrapper = mountCarousel()
    expect(wrapper.vm.total).toBe(0)
    wrapper.unmount()
  })

  it('registers the correct number of slides', async () => {
    const wrapper = mountCarousel({}, 5)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.total).toBe(5)
    wrapper.unmount()
  })

  it('respects startIndex prop', async () => {
    const wrapper = mountCarousel({ startIndex: 2 }, 5)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.currentIndex).toBe(2)
    wrapper.unmount()
  })

  it('clamps startIndex when larger than total', async () => {
    const wrapper = mountCarousel({ startIndex: 99 }, 3)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.currentIndex).toBe(2)
    wrapper.unmount()
  })

  it('isFirstSlide / isLastSlide computeds work', async () => {
    const wrapper = mountCarousel({}, 3)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.isFirstSlide).toBe(true)
    expect(wrapper.vm.isLastSlide).toBe(false)

    wrapper.vm.goSlide(2)
    expect(wrapper.vm.isLastSlide).toBe(true)
    expect(wrapper.vm.isFirstSlide).toBe(false)
    wrapper.unmount()
  })

  it('goNext advances currentIndex', async () => {
    const wrapper = mountCarousel({}, 3)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    wrapper.vm.goNext()
    expect(wrapper.vm.currentIndex).toBe(1)
    wrapper.unmount()
  })

  it('goPrev decrements currentIndex (loops by default)', async () => {
    const wrapper = mountCarousel({}, 3)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    wrapper.vm.goPrev()
    expect(wrapper.vm.currentIndex).toBe(2)
    wrapper.unmount()
  })

  it('does not loop when loop is false', async () => {
    const wrapper = mountCarousel({ loop: false }, 3)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    wrapper.vm.goPrev()
    expect(wrapper.vm.currentIndex).toBe(0)
    wrapper.vm.goSlide(2)
    wrapper.vm.goNext()
    expect(wrapper.vm.currentIndex).toBe(2)
    wrapper.unmount()
  })

  it('emits before-slide-change when navigating', async () => {
    const wrapper = mountCarousel({}, 3)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    wrapper.vm.goNext()
    expect(wrapper.emitted('before-slide-change')).toBeTruthy()
    expect(wrapper.emitted('before-slide-change')[0]).toEqual([1])
    wrapper.unmount()
  })

  it('emits last-slide when reaching the last slide', async () => {
    const wrapper = mountCarousel({}, 3)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    wrapper.vm.goSlide(2)
    expect(wrapper.emitted('last-slide')).toBeTruthy()
    wrapper.unmount()
  })

  it('emits after-slide-change after animationSpeed elapses', async () => {
    vi.useFakeTimers()
    const wrapper = mountCarousel({ animationSpeed: 100 }, 3)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    wrapper.vm.goNext()
    vi.advanceTimersByTime(150)
    expect(wrapper.emitted('after-slide-change')).toBeTruthy()
    vi.useRealTimers()
    wrapper.unmount()
  })

  it('total reflects registered slide count', async () => {
    const wrapper = mountCarousel({}, 3)
    await wrapper.vm.$nextTick()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.total).toBe(3)
    wrapper.unmount()
  })

  it('renders Controls when controlsVisible is true', async () => {
    const wrapper = mountCarousel({ controlsVisible: true }, 3)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.carousel-3d-controls').exists()).toBe(true)
    wrapper.unmount()
  })

  it('does not render Controls when controlsVisible is false', async () => {
    const wrapper = mountCarousel({ controlsVisible: false }, 3)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.carousel-3d-controls').exists()).toBe(false)
    wrapper.unmount()
  })
})
