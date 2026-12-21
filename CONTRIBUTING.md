# Contributing to svelte-scrolling

Thanks for your interest in improving svelte-scrolling! Contributions of every size are welcome, from a typo fix in the README to a new feature. If this is your first contribution to an open source project, [How to Contribute to Open Source](https://opensource.guide/how-to-contribute/) is a good introduction.

Everyone taking part in the project follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

Many contributions don't involve writing code:

- **Use the library** and tell us what doesn't work or what is confusing in the [README](README.md).
- **Help with open issues:** reproduce a reported bug, ask for missing details or suggest a workaround.
- **Fix an issue:** issues labeled [`good first issue`](https://github.com/valmisson/svelte-scrolling/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) are a good starting point, and [`help wanted`](https://github.com/valmisson/svelte-scrolling/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22) marks issues where help is especially welcome. Comment on the issue before you start, so two people don't work on the same thing.
- **Improve the documentation:** examples, clearer explanations and fixes in the README.

## Reporting bugs

Search the [existing issues](https://github.com/valmisson/svelte-scrolling/issues?q=is%3Aissue) first. If the bug is not reported yet, open a [bug report](https://github.com/valmisson/svelte-scrolling/issues/new?template=bug.yml) and fill in the whole form.

- **One bug per issue.**
- **Include a minimal reproduction:** a [Svelte playground](https://svelte.dev/playground) or a small repository with only what is needed to show the bug. It is the fastest way to get a bug confirmed and fixed, and reports without one may be closed if the bug cannot be reproduced.

Security problems are not reported in issues: follow the [security policy](.github/SECURITY.md).

## Requesting features

Open a [feature request](https://github.com/valmisson/svelte-scrolling/issues/new?template=feature.yml). Describe the problem before the solution: it helps to find the API that fits the library best.

## Questions

Usage, options and examples are in the [README](README.md). If something is missing or unclear there, that is a documentation problem: open a feature request for it.

## Pull requests

### Before you start

- Every pull request closes an issue. For a bug, it's fine to open the pull request right after the issue. For a feature or a larger change, wait until it is agreed on in the issue, so your work isn't spent on something that won't be merged.
- Keep pull requests small and focused on one issue. They are easier to review and faster to merge.
- Check all related entry points for the same problem instead of leaving sibling files half-fixed:
  - `scrollTo` and `scrollRef` actions (`src/actions/`)
  - `scrollElement` and `scrollPosition` (`src/functions/scrolling.ts`)
  - edge helpers: `scrollTop`, `scrollBottom`, `scrollLeft` and `scrollRight` (`src/functions/scrolling.ts`)
  - `setGlobalOptions` (`src/internal/globalOptions.ts`)
  - deep imports from `svelte-scrolling/dist/*`
- Version 1.x does not accept breaking changes. The public API includes every export, every option, the current behavior and deep imports from `svelte-scrolling/dist/*`.

### Setup

You need Node.js 22 or later and npm. The version used in CI is in [`.nvmrc`](.nvmrc): with [nvm](https://github.com/nvm-sh/nvm), run `nvm use`.

1. [Fork the repository](https://github.com/valmisson/svelte-scrolling/fork) and clone your fork.
2. Create your branch from `develop`, named `type/N-short-description`: the commit type, the issue number and a few words, for example `fix/21-scrollref-destroy`.

   ```bash
   git switch develop
   git switch -c fix/21-scrollref-destroy
   ```

3. Install the dependencies. This also activates the Git hooks in `.githooks/`.

   ```bash
   npm install
   ```

4. Install Chromium for the unit tests. On Linux, add `--with-deps` if the browser is missing system libraries.

   ```bash
   npx playwright install chromium
   ```

### Project structure

| Path             | Contents                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| `src/index.ts`   | Public API: everything exported here is part of the package                                    |
| `src/actions/`   | `scrollTo` and `scrollRef` actions                                                             |
| `src/functions/` | `scrollTop`, `scrollBottom`, `scrollLeft`, `scrollRight`, `scrollElement` and `scrollPosition` |
| `src/internal/`  | Global options                                                                                 |
| `src/shared/`    | Animation engine and utilities                                                                 |
| `src/store/`     | Element registry and default options                                                           |
| `src/types/`     | Types                                                                                          |

Unit tests sit next to the file they test, as `name.test.ts`, and shared test helpers are in `test/helpers.ts`. Neither is part of the build.

### Trying your changes in an app

Build the package and install it in a Svelte or SvelteKit app:

```bash
npm run build
npm pack --pack-destination ..
```

Then, in the app:

```bash
npm install ../svelte-scrolling-X.Y.Z.tgz
```

Use the file name that `npm pack` prints. If you can, check the change with both Svelte 4 and Svelte 5.

### Checks

| Command             | What it does                               |
| ------------------- | ------------------------------------------ |
| `npm run lint`      | Biome: lint, format check and import order |
| `npm run typecheck` | TypeScript type check                      |
| `npm run verify`    | `lint` and `typecheck` together            |
| `npm test`          | Unit tests, headless in Chromium           |
| `npm run build`     | Compiles `src/` into `dist/`               |

The `pre-commit` hook runs `npm run verify` and `npm test`, and CI runs every check on your pull request.

### Testing

The library depends on layout and scrolling APIs, so the unit tests run in a real browser with [Vitest Browser Mode](https://vitest.dev/guide/browser/) and Playwright.

```bash
npm test               # headless run in Chromium
npm run test:watch     # reruns on change
npm run test:coverage  # fails below the coverage threshold
```

- Every change to `src/` comes with tests. Coverage must stay at 100% of lines, branches, functions and statements, or `npm run test:coverage` and CI fail.
- A bug fix starts with a test that fails without the fix.
- Tests must be deterministic: no fixed sleeps. Animations run on fake timers (`useFakeClock` and `runAnimation` in `test/helpers.ts`), and each test cleans up the page and the global options it changed.
- CI runs the tests on Svelte 4 and Svelte 5, in Chromium on pull requests and also in Firefox and WebKit on pushes to `develop` and `main`. To run another browser locally, install it with Playwright and run `npx vitest run --browser=firefox` (or `webkit`).

### Code style

- [Biome](https://biomejs.dev/) lints, formats and sorts imports. The style is 2-space indentation, single quotes and no semicolons. Run `npm run format` to fix formatting and import order before committing.
- TypeScript runs in `strict` mode. Import types with `import type`.
- Import modules from another folder of `src/`, and the test helpers, with the [subpath imports](https://nodejs.org/api/packages.html#subpath-imports) in `package.json` (`#shared/utils`, `#store/index`, `#test/helpers`) instead of `../` paths. Files in the same folder use `./` with the explicit `.js` extension (required by `moduleResolution: "nodenext"` and Node.js ESM). The `svelte-scrolling-source` condition, set in `tsconfig.json` and `vitest.config.ts`, points these imports to `src/` in development; the published package resolves them to `dist/`.
- Public functions and actions have a JSDoc comment describing their parameters.
- Code, comments and error messages are in English.

### Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): short description
```

- **Types:** `feat`, `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `chore`, `revert`.
- **Scopes** (required): `actions`, `functions`, `core`, `build`, `test`, `ci`, `docs`, `deps`, `release`. The scope is never the same as the type: write `ci(build)`, not `ci(ci)`.
- The description is in English, starts with a lowercase letter and has no trailing period.
- The header has at most 72 characters, and every other line at most 78 (lines with a URL can be longer).
- No `Closes #N` in commits: the pull request closes the issue.
- No `Co-Authored-By` trailer or "generated with" line for AI tools.

The `commit-msg` hook checks these rules.

### Sending your pull request

1. Push your branch to your fork and open a pull request against `develop`.
2. Fill in the template. Write the title in the commit format, for example `fix(actions): keep other references when a scrollRef is destroyed`: the pull request is squash merged, so its title becomes the commit message and the changelog entry.
3. Keep "Allow edits by maintainers" checked, so small fixes can be pushed to your branch.
4. CI must pass before the pull request can be merged.

## Releases

Merged pull requests are published in the next version by the maintainers. The [changelog](CHANGELOG.md) is generated from the pull request titles.

## License

By contributing to svelte-scrolling, you agree that your contributions will be licensed under its [MIT license](LICENSE).
