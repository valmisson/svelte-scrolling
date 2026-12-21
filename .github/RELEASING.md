# Releasing svelte-scrolling

Step-by-step checklist for releasing a new version. In the commands, replace `X.Y.Z` with the new version.

Release branches and pull requests are the exception to the contribution rules: they have no issue, so the branch is named `chore/release-vX.Y.Z` and the pull request has no `Closes #N`.

## Release

### 1. Check the milestone

Every issue in the `vX.Y.Z` milestone must be closed. Move the ones that are not ready to the next milestone.

### 2. Create the release branch

```bash
git switch main
git pull
git switch -c chore/release-vX.Y.Z
```

### 3. Bump the version

```bash
npm version X.Y.Z --no-git-tag-version
```

This updates `package.json`, `package-lock.json` and adds the `X.Y.Z` section to `CHANGELOG.md`.

### 4. Review the changelog

Open `CHANGELOG.md` and read the new section:

- Fix the wording of entries that are unclear to users.
- Remove entries that don't matter to users.
- Keep the heading line (`## [X.Y.Z](...) (date)`) exactly as generated.

### 5. Commit and push

```bash
git commit -am "chore(release): vX.Y.Z"
git push -u origin chore/release-vX.Y.Z
```

### 6. Open and merge the pull request to `main`

You can use the new `CHANGELOG.md` section as the pull request body (or keep a short summary like `"Release vX.Y.Z"`):

```bash
gh pr create --base main --title "chore(release): vX.Y.Z" --label release --assignee @me --body "Release vX.Y.Z"
```

Wait for the checks to pass. Besides CI, the Release workflow runs a dry run as the **Release / Check** check: it must pass and show the `X.Y.Z` release notes in the run summary. Nothing is published. If it fails, fix the cause on the release branch and push again. Then squash merge:

```bash
gh pr merge --squash --delete-branch
```

### 7. Tag `main`

```bash
git fetch origin
git tag -a vX.Y.Z -m vX.Y.Z origin/main
git push origin vX.Y.Z
```

### 8. Wait for the workflow and approve on npm

1. Open **Actions → Release** and wait for both **Check** and **Publish** to pass for `vX.Y.Z`.
2. On npmjs.com, open the package **svelte-scrolling → Staged Packages**.
3. Check the version, the `latest` tag and the file list.
4. Click **Approve** and confirm with 2FA.

Check that it is public:

```bash
npm view svelte-scrolling version
```

### 9. Publish the GitHub Release

Review the draft in **Releases**, then publish it:

```bash
gh release edit vX.Y.Z --draft=false --latest
```

### 10. Close the milestone

Close the `vX.Y.Z` milestone and create the next one when planning the next version.

## Hotfix

On `1.x`, a hotfix is a regular patch release directly from `main`:

1. Open a `Bug` issue for the problem, merge the `fix/N-short-description` pull request into `main`, and verify CI passes.
2. Follow the release checklist from [step 2](#2-create-the-release-branch), using `npm version patch --no-git-tag-version` in [step 3](#3-bump-the-version).

## If something goes wrong

**Check failed after the tag** (wrong version, tag not on `main`, missing changelog section). Nothing was published.

1. Delete the tag:

   ```bash
   git push origin --delete vX.Y.Z
   git tag -d vX.Y.Z
   ```

2. Fix the cause with a pull request, then repeat from [step 7](#7-tag-main).

**Publish failed before staging.** Fix the cause, then click **Re-run failed jobs** on the run.

**The staged version is wrong.**

1. On npmjs.com → **Staged Packages**, click **Reject**.
2. Delete the draft release and the tag:

   ```bash
   gh release delete vX.Y.Z --yes
   git push origin --delete vX.Y.Z
   git tag -d vX.Y.Z
   ```

3. Fix the cause with a pull request, then repeat from [step 7](#7-tag-main).

**A wrong version was approved.** npm versions can't be replaced.

1. Release a new patch version with the fix.
2. If the broken version is harmful, deprecate it:

   ```bash
   npm deprecate svelte-scrolling@X.Y.Z "Use X.Y.Z+1 instead: reason"
   ```
