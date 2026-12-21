<!-- Title in the commit format, because it becomes the squash commit message: type(scope): description. E.g. fix(actions): keep other references when a scrollRef is destroyed -->

## Context

<!-- Why this change is needed: the problem, its cause, and the decisions or alternatives considered. Don't repeat the issue; add what was learned while working on it. -->

## What changes

<!-- What was done, in a few bullets. Point out anything the reviewer should look at closely. -->

## Related issue

<!-- Every pull request closes one issue, except release pull requests. Commit messages do not carry this keyword. -->

Closes #

## How it was tested

<!-- Commands run, Svelte versions and browsers checked, and manual steps. A screen recording helps for changes in the scroll behavior. -->

## Checklist

- [ ] The branch comes from `develop` (or from `main`, for a hotfix) and is named `type/N-short-description`
- [ ] Only the work of the linked issue is in this pull request
- [ ] All related entry points (`scrollTo`, `scrollRef`, `scrollElement`, `scrollPosition`, edge helpers `scrollTop`/`scrollBottom`/`scrollLeft`/`scrollRight`, `setGlobalOptions` and deep imports from `svelte-scrolling/dist/*`) were checked for the same problem so sibling files are not left half-fixed
- [ ] A test fails without this change and passes with it (or the description explains why there is none)
- [ ] No breaking change for 1.x users: public API, options, behavior and deep imports from `svelte-scrolling/dist/*` keep working
- [ ] `README.md`, `CONTRIBUTING.md` and `AGENTS.md` are updated if the change affects the API, commands or rules

<!-- From a fork: keep "Allow edits by maintainers" checked, so small fixes can be pushed to your branch. -->
