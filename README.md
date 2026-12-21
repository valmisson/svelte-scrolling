# Svelte Scrolling

[![CI][ci-shields]](https://github.com/valmisson/svelte-scrolling/actions/workflows/ci.yml)
[![npm][npm-shields]](https://www.npmjs.com/package/svelte-scrolling)
[![license][license-shields]](https://github.com/valmisson/svelte-scrolling/blob/main/LICENSE)

Scroll to elements and positions with smooth animation.

## Install

```bash
npm install svelte-scrolling
```

Or with another package manager:

```bash
pnpm add svelte-scrolling
yarn add svelte-scrolling
```

## Compatibility

| Feature   | Supported                                                                                                                      |
| --------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Svelte    | 4 and 5                                                                                                                        |
| SvelteKit | Yes                                                                                                                            |
| SSR       | Actions and functions run in the browser only. Call functions from event handlers or `onMount`, never during server rendering. |

Examples use Svelte 5 syntax. In Svelte 4, write `on:click` instead of `onclick` and `export let` instead of `$props()`.

## Usage

```svelte
<script>
  import { scrollRef, scrollTo, scrollTop } from 'svelte-scrolling'
</script>

<nav>
  <a use:scrollTo={'home'}>Home</a>
  <a use:scrollTo={'about'}>About</a>
  <a use:scrollTo={{ ref: 'blog', duration: 1000 }}>Blog</a>
</nav>

<section use:scrollRef={'home'}></section>
<section id="about"></section>
<section use:scrollRef={'blog'}></section>

<button onclick={() => scrollTop()}>Go to top</button>
```

## Actions

### `use:scrollTo`

Listens for click events and scrolls smoothly to the target element. Targets are resolved by `scrollRef` reference first, then by DOM `id` (a leading `#` is optional in both cases).

Pass either:

- A `string` reference, such as `'home'` or `'#home'`
- A `ScrollToOptions` object (`Partial<GlobalOptions> & { ref: string }`) with `ref` required to override options for that element

Behavior:

- **Anchor (`<a>`) elements:** sets `href="#<ref>"` automatically and keeps it updated on reactive changes. Clicks with modifier keys (`Cmd`, `Ctrl`, `Shift`, `Alt`) or non-primary mouse buttons (such as middle click) fall through to default browser navigation instead of preventing default or scrolling.
- **Non-anchor elements:** sets `style.cursor = 'pointer'`.
- **Reactivity:** supports Svelte's `update()` lifecycle for parameter changes and stays synced with `setGlobalOptions()` updates for options not explicitly set on the action.

### `use:scrollRef`

Registers a DOM element so `scrollTo` and `scrollElement` can target it.

Pass a non-empty `string` reference (a leading `#` is optional). Supports reactive updates via `update()` and unregisters the element on `destroy()`.

### Using the actions with components

Svelte actions only work on DOM elements, so `use:scrollTo` and `use:scrollRef` cannot be placed directly on a component. Use one of these patterns:

- Wrap the component in an element and attach the action to the wrapper:

  ```svelte
  <div use:scrollRef={'about'}>
    <About />
  </div>
  ```

- Add an `id` to an element inside the component and reference it in `scrollTo`:

  ```svelte
  <!-- About.svelte -->
  <section id="about">...</section>

  <!-- App.svelte -->
  <a use:scrollTo={'about'}>About</a>
  <About />
  ```

- Call `scrollElement` from the component's event handler:

  ```svelte
  <script>
    import { scrollElement } from 'svelte-scrolling'
    import Button from './Button.svelte'
  </script>

  <Button onclick={() => scrollElement('about')}>About</Button>
  ```

## Functions

All functions return `Promise<void>`, resolving when the animation finishes or is interrupted (by `wheel`, `touchstart`, or another scroll starting).

### `scrollTop(options?: Partial<GlobalOptions>): Promise<void>`

Scrolls to the top of the page (`y: 0`), preserving the horizontal scroll position (`x`). `offset` applies only to `y`.

### `scrollBottom(options?: Partial<GlobalOptions>): Promise<void>`

Scrolls to the bottom of the page, preserving the horizontal scroll position (`x`). `offset` applies only to `y`.

### `scrollLeft(options?: Partial<GlobalOptions>): Promise<void>`

Scrolls to the left edge of the page (`x: 0`), preserving the vertical scroll position (`y`). `offset` applies only to `x`.

### `scrollRight(options?: Partial<GlobalOptions>): Promise<void>`

Scrolls to the right edge of the page, preserving the vertical scroll position (`y`). `offset` applies only to `x`.

### `scrollElement(reference: string, options?: Partial<GlobalOptions>): Promise<void>`

Scrolls smoothly to an element registered with `scrollRef` or matched by DOM `id` (a leading `#` is optional).

### `scrollPosition(position: number | Coord, options?: Partial<GlobalOptions>): Promise<void>`

Scrolls to a target position on the page:

- Pass a `number` to scroll vertically to `{ x: 0, y: position }`, applying `offset` only to `y`.
- Pass a `Coord` (`{ x, y }`) to scroll to those coordinates, applying `offset` to both axes.

### Awaiting a scroll

```svelte
<script>
  import { scrollElement } from 'svelte-scrolling'

  async function goToContact() {
    await scrollElement('contact')
    document.getElementById('email')?.focus()
  }
</script>

<button onclick={goToContact}>Contact</button>
```

## Examples

### Fixed or sticky header offset

Use a negative `offset` equal to your header height so target sections stop below it. Choose either a global default or a per-call override:

**Global (applies to every scroll):**

```svelte
<script>
  import { onMount } from 'svelte'
  import { setGlobalOptions } from 'svelte-scrolling'

  onMount(() => {
    setGlobalOptions({ offset: -80 })
  })
</script>
```

**Local (applies to a single link or function call):**

```svelte
<script>
  import { scrollElement, scrollTo } from 'svelte-scrolling'
</script>

<a use:scrollTo={{ ref: 'pricing', offset: -80 }}>Pricing</a>
<button onclick={() => scrollElement('pricing', { offset: -80 })}>
  Pricing
</button>
```

### Custom easing from `svelte/easing`

```svelte
<script>
  import { quintOut } from 'svelte/easing'
  import { scrollTo } from 'svelte-scrolling'
</script>

<a use:scrollTo={{ ref: 'features', easing: quintOut, duration: 700 }}>
  Features
</a>
```

### `onStart` and `onDone` hooks

```svelte
<script>
  import { scrollTo } from 'svelte-scrolling'

  const onStart = ({ element, offset, duration, endPosition }) =>
    console.log('start', { element, offset, duration, endPosition })

  const onDone = ({ element, offset, duration, endPosition }) =>
    console.log('done', { element, offset, duration, endPosition })
</script>

<a use:scrollTo={{ ref: 'faq', onStart, onDone }}>FAQ</a>
```

### Reactive action updates

Both `scrollTo` and `scrollRef` implement Svelte's `update()` lifecycle, updating targets, `href`, options, and registered references whenever props or state change:

```svelte
<script>
  import { scrollRef, scrollTo } from 'svelte-scrolling'

  let { sectionId = 'overview', offset = -80 } = $props()
</script>

<!-- Updates href, target and offset whenever props change -->
<a use:scrollTo={{ ref: sectionId, offset }}>Go to {sectionId}</a>

<!-- Re-registers the element if sectionId changes -->
<section use:scrollRef={sectionId}>...</section>
```

## API

### Global Options

| Property   | Type                              | Default      | Description                                                                                                                                                                                                                 |
| ---------- | --------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `duration` | `number`                          | `500`        | Animation duration in milliseconds. Set to `0` to scroll immediately without animating.                                                                                                                                     |
| `offset`   | `number`                          | `0`          | Pixel offset applied to the target position. Applies only to the active axis in `scrollTop`, `scrollBottom`, `scrollLeft`, `scrollRight`, and numeric `scrollPosition(y)`.                                                  |
| `easing`   | `(t: number) => number`           | `cubicInOut` | Easing function used when animating. Use any function from [`svelte/easing`][svelte-easing] or a custom function.                                                                                                           |
| `passive`  | `boolean`                         | `false`      | Applies **only** to `scrollTo`. When `true`, registers a passive click listener and skips `event.preventDefault()`.                                                                                                         |
| `onStart`  | `(options: HooksOptions) => void` | `() => {}`   | Called when scrolling starts with `{ element, offset, duration, endPosition }`. `element` is only passed by `scrollTo` and `scrollElement`.                                                                                 |
| `onDone`   | `(options: HooksOptions) => void` | `() => {}`   | Called when scrolling completes with `{ element, offset, duration, endPosition }`. `element` is only passed by `scrollTo` and `scrollElement`. Skipped if interrupted by `wheel`, `touchstart`, or another scroll starting. |

### `setGlobalOptions`

Call `setGlobalOptions(options: Partial<GlobalOptions>): void` to merge new defaults into the global options store for subsequent scrolls and mounted `scrollTo` actions:

```svelte
<script>
  import { onMount } from 'svelte'
  import { setGlobalOptions } from 'svelte-scrolling'

  onMount(() => {
    setGlobalOptions({
      duration: 800,
      offset: -64
    })
  })
</script>
```

> **SSR note (SvelteKit):** Global options are stored in a module-scoped Svelte store. In SvelteKit, call `setGlobalOptions` only in the browser (for example inside `onMount` or guarded with `if (browser)` from `$app/environment`) so options are not shared across server requests.

### TypeScript

The public types are exported from the package entry point:

```ts
import type {
  Coord,
  GlobalOptions,
  HooksOptions,
  ScrollToOptions
} from 'svelte-scrolling'
```

## Changelog

The changes in each version are in [CHANGELOG.md](CHANGELOG.md).

## Contributing

Bug reports, ideas and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you start.

## License

[MIT](LICENSE)

Copyright (c) 2021-present, Valmisson Grizorte

[ci-shields]: https://github.com/valmisson/svelte-scrolling/actions/workflows/ci.yml/badge.svg
[npm-shields]: https://img.shields.io/npm/v/svelte-scrolling.svg
[license-shields]: https://img.shields.io/badge/license-MIT-green
[svelte-easing]: https://svelte.dev/docs/svelte/svelte-easing
