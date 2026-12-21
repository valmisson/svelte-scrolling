# AGENTS.md

Instructions for AI coding agents working on this repository. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) as well: it has the setup, checks, code style and commit format that apply to every contributor. This file adds how to work on an issue here and what an agent must not do on its own.

## Project

svelte-scrolling is a small library that scrolls to elements and positions with a smooth animation, for Svelte 4 and 5 (`peerDependencies`). It is written in TypeScript, compiled with `tsc` into `dist/` and published to npm.

Version 1.x must not have breaking changes. The public API is every export of `src/index.ts`, every option, the current behavior and deep imports from `svelte-scrolling/dist/*`, which users rely on.

## Commands

| Command                 | What it does                                                   |
| ----------------------- | -------------------------------------------------------------- |
| `npm install`           | Installs dependencies and activates the Git hooks (`prepare`)  |
| `npm run lint`          | Biome over the repository: lint, format check and import order |
| `npm run format`        | Fixes formatting and import order with Biome                   |
| `npm run typecheck`     | TypeScript type check, without emitting files                  |
| `npm run verify`        | `lint` and `typecheck`                                         |
| `npm test`              | Unit tests, headless in Chromium (Vitest Browser Mode)         |
| `npm run test:watch`    | Unit tests, rerun on change                                    |
| `npm run test:coverage` | Unit tests with coverage; fails below 100%                     |
| `npm run build`         | Compiles `src/` into `dist/`                                   |

The `pre-commit` hook runs `npm run verify` and `npm test`. The tests need Chromium: `npx playwright install chromium`.

## Testing

Read "Testing" in `CONTRIBUTING.md`. In short:

- Tests sit next to the file they test (`src/**/name.test.ts`); shared helpers are in `test/helpers.ts`. Neither is part of the build.
- Every change to `src/` keeps coverage at 100% of lines, branches, functions and statements.
- A bug fix starts with a test that fails without the fix.
- No fixed sleeps: use `useFakeClock` and `runAnimation` for animations, and restore the page and global options after each test.

To check a change in a real app, run `npm run build` and `npm pack --pack-destination ..`, and install the generated `.tgz` in a Svelte app.

## Source structure

| Path                            | Contents                                                                                                                                                                   |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/index.ts`                  | Public API                                                                                                                                                                 |
| `src/actions/`                  | `scrollTo` and `scrollRef` Svelte actions                                                                                                                                  |
| `src/functions/scrolling.ts`    | `scrollTop`, `scrollBottom`, `scrollLeft`, `scrollRight`, `scrollElement` and `scrollPosition`                                                                             |
| `src/internal/globalOptions.ts` | Global options: read, merge and `setGlobalOptions`                                                                                                                         |
| `src/shared/`                   | Animation engine (`smoothScroll.ts`, `scrolling.ts`) and utilities (`utils.ts`)                                                                                            |
| `src/store/index.ts`            | Element registry and default global options (Svelte stores)                                                                                                                |
| `src/types/`                    | Public and internal types                                                                                                                                                  |
| `src/**/*.test.ts`              | Unit tests, next to the file they test                                                                                                                                     |
| `test/helpers.ts`               | Test helpers: fake animation clock, page fixtures, global options reset                                                                                                    |
| `vitest.config.ts`              | Vitest Browser Mode, browsers and coverage threshold                                                                                                                       |
| `.githooks/`                    | `pre-commit` and `commit-msg` hooks                                                                                                                                        |
| `.github/`                      | Issue forms, pull request template, CI, pull request title and Release workflows, Dependabot, the security policy (`SECURITY.md`) and the release process (`RELEASING.md`) |
| `.nvmrc`                        | Node.js version used in CI                                                                                                                                                 |

Do not edit by hand:

- `dist/`: build output, ignored by Git.
- `CHANGELOG.md`: generated from the commit history when a version is released.
- `package-lock.json`: change it only through `npm install` or `npm uninstall`.

## Code conventions

- Follow `CONTRIBUTING.md` ("Code style") and match the surrounding code.
- [Biome](https://biomejs.dev/) (`biome.json`) lints, formats and sorts imports: 2-space indentation, single quotes, no semicolons at the end of statements, no trailing commas, no parentheses around a single arrow function parameter. Run `npm run format` instead of formatting by hand.
- TypeScript runs in `strict` mode with `verbatimModuleSyntax`: import types with `import type`.
- Import from another folder of `src/` and from `test/` with the subpath imports of `package.json` (`#shared/utils`, `#store/index`, `#test/helpers`), never `../`; same folder uses `./` with the explicit `.js` extension (required by `moduleResolution: "nodenext"` and Node.js ESM). The `svelte-scrolling-source` condition (`tsconfig.json`, `vitest.config.ts`) resolves them to `src/*.ts`; the published package resolves them to `dist/`, so keep `imports` in sync if a folder moves out of `src/`.
- Public functions and actions have a JSDoc comment describing their parameters.
- Code, comments, identifiers and error messages are in English.
- Do not add dependencies without the maintainer's approval.

## Working on an issue

1. Work only on an existing issue. Read it fully, including **Out of scope**, and do only what it asks.
2. An issue only contains work of its own type: a fix that users notice is a `Bug` issue, never part of an `Infra` or `Feature` issue.
3. If you notice a bug or an improvement outside the issue, even in the lines you are changing, do not fix it: tell the maintainer, so it gets its own issue.
4. Check all related entry points for the same problem instead of leaving sibling files half-fixed (unless the issue puts them **Out of scope**, in which case flag them to the maintainer):
   - `scrollTo` and `scrollRef` (`src/actions/`)
   - `scrollElement` and `scrollPosition` (`src/functions/scrolling.ts`)
   - edge helpers: `scrollTop`, `scrollBottom`, `scrollLeft` and `scrollRight` (`src/functions/scrolling.ts`)
   - `setGlobalOptions` (`src/internal/globalOptions.ts`)
   - deep imports from `svelte-scrolling/dist/*`
5. Branch from `develop` as `type/N-short-description` (for example `fix/21-scrollref-destroy`). A hotfix for a released version branches from `main` instead, with the same naming. Release branches (`chore/release-vX.Y.Z`) and their pull requests have no issue and follow [`.github/RELEASING.md`](.github/RELEASING.md).
6. Before finishing, run `npm run verify` and `npm run build`, and update `README.md` if the public API changed.
7. Finish with a summary of what changed and how it was checked, and let the maintainer review it.

## What needs the maintainer's explicit request

Do not do any of these on your own, even when the work looks finished:

- Commit, push, or create or delete branches.
- Open, edit or comment on issues and pull requests.
- Push tags, publish to npm or create GitHub Releases. Releases follow [`.github/RELEASING.md`](.github/RELEASING.md) and are run by the maintainer.
- Change repository settings, labels, milestones or rulesets.

Never push directly to `develop` or `main`, and never bypass the hooks with `--no-verify`.

## Pull requests

When the maintainer asks for a pull request:

- Open it against `develop`, or against `main` for a hotfix.
- Fill in the template, including `Closes #N`.
- Write the title in the commit format: pull requests to `develop` are squash merged, so the title becomes the commit message and the changelog entry.
- Write the title and description in English.

## Commits

- Format: `type(scope): short description` ([Conventional Commits](https://www.conventionalcommits.org/)). The description is in English, lowercase and has no trailing period.
- The header has at most 72 characters (GitHub appends ` (#N)` to squash commits), and every other line at most 78; only lines with a URL can be longer.
- Types: `feat`, `fix`, `perf`, `refactor`, `docs`, `style`, `test`, `build`, `ci`, `chore`, `revert`.
- Scopes (required): `actions`, `functions`, `core`, `build`, `test`, `ci`, `docs`, `deps`, `release`. The scope is never the same as the type: write `ci(build)`, not `ci(ci)`.
- Breaking changes are not accepted in 1.x.
- No `Closes #N` in commit messages: the pull request closes the issue.
- No reference to AI tools: no `Co-Authored-By` trailer for them and no "generated with" lines, in commits or pull requests.

The `commit-msg` hook rejects messages that break these rules.
