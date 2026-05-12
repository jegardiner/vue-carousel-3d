# vue-carousel-3d (Vue 3)

> A Vue 3 port of [Wlada/vue-carousel-3d](https://github.com/wlada/vue-carousel-3d).
>
> Beautiful, flexible and touch-supported 3D carousel — same public API as the
> original, upgraded internals for Vue 3.

## Install

```bash
npm install vue-carousel-3d
```

## Usage

As a Vue plugin:

```js
import { createApp } from 'vue'
import App from './App.vue'
import Carousel3d from 'vue-carousel-3d'
import 'vue-carousel-3d/style.css'

createApp(App).use(Carousel3d).mount('#app')
```

Or import components directly:

```vue
<script setup>
import { Carousel3d, Slide } from 'vue-carousel-3d'
import 'vue-carousel-3d/style.css'
</script>

<template>
  <Carousel3d>
    <Slide :index="0">Slide 1</Slide>
    <Slide :index="1">Slide 2</Slide>
    <Slide :index="2">Slide 3</Slide>
  </Carousel3d>
</template>
```

The Options API still works too — components are framework-agnostic:

```vue
<template>
  <carousel-3d>
    <slide v-for="(s, i) in slides" :key="i" :index="i">
      <img :src="s.src" />
    </slide>
  </carousel-3d>
</template>
```

## Props, events and slots

The public API is the same as the v1 (Vue 2) release. See the original
[documentation site](https://wlada.github.io/vue-carousel-3d/) for the full
prop list — every prop, every event, and the scoped-slot payload
(`{ index, isCurrent, leftIndex, rightIndex }`) carry over unchanged.

The one syntax change you'll need in your templates is moving from Vue 2's
`slot-scope` to Vue 3's `v-slot`:

```vue
<!-- Vue 2 -->
<slide v-for="(slide, i) in slides" :index="i" :key="i">
  <template slot-scope="{ index, isCurrent }">
    <img :data-index="index" :src="slide.src" />
  </template>
</slide>

<!-- Vue 3 -->
<slide v-for="(slide, i) in slides" :index="i" :key="i" v-slot="{ index, isCurrent }">
  <img :data-index="index" :src="slide.src" />
</slide>
```

## What changed under the hood

See [MIGRATION.md](./MIGRATION.md) for the full list. The short version:

- `createApp().use(Carousel3d)` instead of `Vue.use(Carousel3d)`
- Internal `$parent` access replaced with `provide`/`inject`
- Slides self-register with the carousel instead of being counted via `$slots.default`
- Renamed lifecycle hooks (`beforeDestroy` → `beforeUnmount`, `destroyed` → `unmounted`)
- Dropped the Nuxt-specific `process.browser` / `process.server` globals
- Build toolchain: Vite (was vue-cli)
- Test runner: Vitest + `@vue/test-utils` v2 (was Jest + v1)

## Development

```bash
npm install
npm run dev          # run the demo app
npm run build:lib    # build the library to ./dist
npm test             # run unit tests
```

## License

MIT — see [LICENSE](./LICENSE).
