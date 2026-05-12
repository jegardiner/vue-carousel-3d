# Vue 2 → Vue 3 migration notes

This document explains the changes made to port `vue-carousel-3d` from
Vue 2.6 to Vue 3.5. The **public API (props, events, slots) is unchanged**;
everything below is either internal or a thin wrapper around code you write
in your own app.

## 1. Plugin install signature

Vue 3 plugins receive the app instance instead of the global `Vue` constructor.

```diff
- const install = (Vue) => {
-   Vue.component('carousel3d', Carousel3d)
-   Vue.component('slide', Slide)
- }
+ const install = (app) => {
+   app.component('Carousel3d', Carousel3d)
+   app.component('Slide', Slide)
+ }
```

Usage in your app:

```diff
- import Vue from 'vue'
- import Carousel3d from 'vue-carousel-3d'
- Vue.use(Carousel3d)
- new Vue({ render: h => h(App) }).$mount('#app')
+ import { createApp } from 'vue'
+ import Carousel3d from 'vue-carousel-3d'
+ createApp(App).use(Carousel3d).mount('#app')
```

## 2. Lifecycle hooks renamed

| Vue 2           | Vue 3           |
|-----------------|-----------------|
| `beforeDestroy` | `beforeUnmount` |
| `destroyed`     | `unmounted`     |

`Carousel3d.vue` and the `autoplay` mixin were updated accordingly.

## 3. `$parent` access replaced with `provide` / `inject`

The Vue 2 build relied on `data() { return { parent: this.$parent } }` inside
`Slide.vue` and `Controls.vue` to reach the carousel. In Vue 3 this is fragile
(parent references aren't reliably reactive across all render scenarios and
the pattern is explicitly discouraged), so the carousel now exposes itself via
`provide`:

```js
// Carousel3d.vue
provide() {
  return { carousel: this }
}
```

…and children pull it in via `inject` with a safe default:

```js
// Slide.vue & Controls.vue
inject: {
  parent: { from: 'carousel', default: null }
}
```

The `parent` reference name is preserved so all the existing `this.parent.*`
expressions inside `Slide.vue` and `Controls.vue` continue to work.

## 4. Slide counting: register/unregister instead of inspecting `$slots`

The old `getSlideCount()` method walked `this.$slots.default` looking for
VNodes with a `.tag` property:

```js
// Vue 2 — no longer works
this.$slots.default.filter(v => v.tag !== undefined).length
```

In Vue 3, `$slots.default` is a function returning VNodes, and those VNodes
use `.type` (not `.tag`) — plus the tree can contain Fragments, comments, and
text nodes that complicate counting. It's also a poor abstraction: it couples
the carousel to its slot's internal VNode shape.

The Vue 3 build replaces this with **explicit registration**: each `<slide>`
calls `parent.registerSlide(this)` on `mounted` and `parent.unregisterSlide(this)`
on `beforeUnmount`. The carousel keeps a reactive `slides: []` array, and a
watcher on `slides.length` triggers a recompute when slides are added or
removed.

This also lets us **drop the `MutationObserver`** that previously watched the
DOM for child changes — slide add/remove is now reactive end-to-end through
Vue's own reactivity.

## 5. Nuxt-only globals removed

The original code used `process.browser` and `process.server`, which are
Nuxt-injected globals and aren't available in a plain Vue project:

```diff
- if (!process.server) { ... }
+ if (typeof window !== 'undefined') { ... }
```

The `isBrowser()` helper at the top of `Carousel3d.vue` and `autoplay.js`
provides a real environment check that works under SSR (Nuxt 3, Vite SSR,
Nuxt 2 with Bridge, etc.) without depending on framework-specific shims.

## 6. Explicit `emits` declaration

Vue 3 strongly recommends declaring emitted events so they don't get
double-fired through component listeners. Added to `Carousel3d.vue`:

```js
emits: ['before-slide-change', 'after-slide-change', 'last-slide']
```

## 7. `slot-scope` → `v-slot` (consumer-side)

This change affects code in your **app**, not in the library. The library's
scoped slot still emits `{ index, isCurrent, leftIndex, rightIndex }` exactly
as before — just bind it with `v-slot`:

```diff
- <slide v-for="(s, i) in slides" :index="i" :key="i">
-   <template slot-scope="{ index, isCurrent, leftIndex, rightIndex }">
-     <img :data-index="index" :src="s.src" />
-   </template>
- </slide>
+ <slide v-for="(s, i) in slides" :index="i" :key="i"
+        v-slot="{ index, isCurrent, leftIndex, rightIndex }">
+   <img :data-index="index" :src="s.src" />
+ </slide>
```

## 8. Build toolchain: vue-cli → Vite

vue-cli 4 is Vue-2-only and is no longer maintained. The project now uses
**Vite 6** with `@vitejs/plugin-vue`. Two build modes:

- `npm run dev` — runs the demo app
- `npm run build:lib` — builds the library to `dist/` (ES + UMD + CSS)

The `vite.config.js` externalizes `vue` so the published bundle doesn't
double-bundle the framework.

## 9. Test runner: Jest → Vitest

`@vue/test-utils@1` and `vue-jest` are Vue-2-only. The new test suite uses:

- **Vitest** (Jest-compatible API, runs in jsdom, integrates with Vite config)
- **`@vue/test-utils@2`** (`mount()` from test-utils replaces the old
  `new Vue({ render: h => h(Component) })` pattern that no longer exists)

The legacy snapshot tests were not portable (they snapshot Vue 2 instance
internals like `_isMounted`, `_isDestroyed`); they're replaced with
behaviour-based assertions that test the same conditions through the public
API (`wrapper.exists()`, `wrapper.find()`, emitted events, etc.).

## 10. Other minor tidy-ups

- `process.browser` checks unified through one `isBrowser()` helper
- Removed unused `data().parent = this.$parent` in `Slide.vue`/`Controls.vue`
  (handled by `inject` now)
- Guarded `this.$el.childNodes[0]` access in `setSize()` to avoid crashes
  when the root element is detached during transitions
- The `setTimeout` calls inside `goSlide` and `goFar` were kept as-is — they
  preserve the original animation timing and observable event order. A future
  refactor could replace them with `transitionend` listeners, but that's a
  behaviour change rather than a Vue-3 requirement.

## Things that did NOT need to change

- `<style scoped>` works identically in Vue 3
- `v-html` works identically
- Options API (`data`, `computed`, `methods`, `watch`, `mixins`) works
  identically — no need to rewrite in `<script setup>` / Composition API
- Prop definitions (types, defaults, validators) — unchanged
- Mixins — still supported in Vue 3 (though Composition API is the
  recommended path for new code, the existing `autoplay` mixin works fine)
