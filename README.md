# Svelte Scrolling

[![CI][ci-shields]](https://github.com/valmisson/svelte-scrolling/actions/workflows/ci.yml)
[![npm][npm-shields]](https://www.npmjs.com/package/svelte-scrolling)
[![license][license-shields]](https://github.com/valmisson/svelte-scrolling/blob/main/LICENSE)

Scroll to given elements with smooth animation.

## Install

```bash
npm i -D svelte-scrolling
```

Or with another package manager:

```bash
pnpm add -D svelte-scrolling
yarn add -D svelte-scrolling
```

## Compatibility

|           | Supported                                                                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Svelte    | 4 and 5                                                                                                                                                                  |
| SvelteKit | Yes                                                                                                                                                                      |
| SSR       | The actions and functions scroll the page in the browser only: call the functions from event handlers or `onMount`, never while the component is rendered on the server. |

The examples use the Svelte 5 syntax. In Svelte 4, write `on:click` instead of `onclick`.

## Usage

```html
<script>
  import { scrollTo, scrollRef, scrollTop } from 'svelte-scrolling'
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

#### `scrollTo={reference | options}`

This action listens for click events and scrolls to elements with smooth animation. The element to scroll to must be referenced using the `scrollRef` action or `id`.

Accepts as parameter only the element reference or all global options:

- `ref`: Element reference.

_To set the global options, the `ref` property is required_

#### `scrollRef={reference}`

This action adds a reference to the elements that `scrollTo` should scroll.

Accepts as parameter a string with the name to reference the element

### Using the actions with components

Svelte actions only work on DOM elements, so `use:scrollTo` and `use:scrollRef` cannot be placed on a component. Use one of these alternatives:

- Wrap the component in an element and put the action on the element:

  ```html
  <div use:scrollRef={'about'}>
    <About />
  </div>
  ```

- Give an `id` to an element inside the component, and reference that `id` in `scrollTo`:

  ```html
  <!-- About.svelte -->
  <section id="about">...</section>

  <!-- App.svelte -->
  <a use:scrollTo={'about'}>About</a>
  <About />
  ```

- Call `scrollElement` from the component's event handler:

  ```html
  <script>
    import { scrollElement } from 'svelte-scrolling'
    import Button from './Button.svelte'
  </script>

  <Button onclick={() => scrollElement('about')}>About</Button>
  ```

## Functions

#### `scrollTop(options?)`

Scroll to the top of the page

#### `scrollBottom(options?)`

Scroll to the end of the page

#### `scrollLeft(options?)`

Scroll to the end of left the page

#### `scrollRight(options?)`

Scroll to the end of right the page

#### `scrollElement(reference, options?)`

Scroll to element with smooth animation.

#### `scrollPosition(position, options?)`

Scroll to a position on the page

## API

### Global Options

|  Property  |          Type           |   Default    |                                                                  Description                                                                  |
| :--------: | :---------------------: | :----------: | :-------------------------------------------------------------------------------------------------------------------------------------------: |
| `duration` |        `number`         |    `500`     |                                                 Duration (in milliseconds) of the animation.                                                  |
|  `offset`  |        `number`         |     `0`      |                                                 Offset that should be applied when scrolling.                                                 |
|  `easing`  | `(t: number) => number` | `cubicInOut` |         Easing function to be used when animating. Use any easing from [`svelte/easing`][svelte-easing] or a custom easing function.          |
| `passive`  |        `boolean`        |   `false`    |              A boolean value that, if true, indicates that the function specified by listener will never call preventDefault().               |
| `onStart`  |   `(options) => void`   |    `noop`    | A callback function that should be called when scrolling has started. Receives the element, offset, duration and endPosition as a parameter.  |
|  `onDone`  |   `(options) => void`   |    `noop`    | A callback function that should be called when scrolling has finished. Receives the element, offset, duration and endPosition as a parameter. |

### Override global options

```html
<script>
  import { setGlobalOptions } from 'svelte-scrolling'

  setGlobalOptions({
    duration: 800
  })
</script>
```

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
