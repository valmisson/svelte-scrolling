# Releasing svelte-scrolling

Step-by-step checklist for releasing a new version. In the commands, replace `X.Y.Z` with the new version.

Release branches and pull requests are the exception to the contribution rules: they have no issue, so the branch is named `chore/release-vX.Y.Z` and the pull requests have no `Closes #N`.

> From step 6 until the pull request to `main` is merged in step 7, don't merge anything else into `develop`: it would be released without an entry in the changelog.

## Release

### 1. Check the milestone

Every issue in the `vX.Y.Z` milestone must be closed. Move the ones that are not ready to the next milestone.

### 2. Create the release branch

```bash
git switch develop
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
- Keep the heading line (`# [X.Y.Z](...) (date)`) exactly as generated.

### 5. Commit and push

```bash
git commit -am "chore(release): vX.Y.Z"
git push -u origin chore/release-vX.Y.Z
```

### 6. Open and merge the pull request to `develop`

```bash
gh pr create --base develop --title "chore(release): vX.Y.Z" --body "Release vX.Y.Z"
```

Wait for the checks to pass. Besides CI, the branch is named `chore/release-*`, so the Release workflow runs a dry run as the **Release / Check** check: it must pass and show the `X.Y.Z` release notes in the run summary. Nothing is published. If it fails, fix the cause on the release branch.

Then squash merge:

```bash
gh pr merge --squash --delete-branch
```

### 7. Open and merge the pull request to `main`

Open it right after step 6, so nothing else reaches `develop` in between.

```bash
gh pr create --base main --head develop --title "chore(release): vX.Y.Z" --body "Release vX.Y.Z"
```

Wait for the checks to pass. On `main`, the **Release / Check** dry run runs again and is required. Then merge with a **merge commit**:

```bash
gh pr merge --merge
```

### 8. Tag `main`

```bash
git fetch origin
git tag -a vX.Y.Z -m vX.Y.Z origin/main
git push origin vX.Y.Z
```

### 9. Approve the workflow

1. Open **Actions → Release** and the run for `vX.Y.Z`.
2. Wait for **Check** to pass.
3. Click **Review deployments**, select `npm` and **Approve and deploy**.
4. Wait for **Publish** to pass.

### 10. Approve on npm

1. On npmjs.com, open the package **svelte-scrolling → Staged Packages**.
2. Check the version, the `latest` tag and the file list.
3. Click **Approve** and confirm with 2FA.

Check that it is public:

```bash
npm view svelte-scrolling version
```

### 11. Publish the GitHub Release

Review the draft in **Releases**, then publish it:

```bash
gh release edit vX.Y.Z --draft=false --latest
```

### 12. Merge `main` back into `develop`

```bash
gh pr create --base develop --head main --title "chore(release): merge vX.Y.Z into develop" --body "Brings the vX.Y.Z tag into develop."
```

Wait for the checks to pass, then merge with a **merge commit**:

```bash
gh pr merge --merge
```

### 13. Close the milestone

Close the `vX.Y.Z` milestone and create the next one.

## Hotfix

For a fix to a released version when `develop` has changes that are not ready to be released.

1. Open a `Bug` issue for the problem, if there isn't one. In the commands below, `N` is its number.
2. Branch from `main`:

   ```bash
   git fetch origin
   git switch -c fix/N-short-description origin/main
   ```

3. Commit the fix.
4. Bump the patch version and review `CHANGELOG.md` as in steps [3](#3-bump-the-version) and [4](#4-review-the-changelog):

   ```bash
   npm version patch --no-git-tag-version
   git commit -am "chore(release): vX.Y.Z"
   git push -u origin fix/N-short-description
   ```

5. Open the pull request to `main`. Wait for the checks to pass, including the **Release / Check** dry run described in [step 6](#6-open-and-merge-the-pull-request-to-develop), then merge it with a **merge commit**:

   ```bash
   gh pr create --base main --title "fix(scope): description" --body "Closes #N"
   gh pr merge --merge --delete-branch
   ```

6. Continue from [step 8](#8-tag-main): tag `main`, approve the workflow and npm, publish the GitHub Release and merge `main` back into `develop`.

## If something goes wrong

**Check failed after the tag** (wrong version, tag not on `main`, missing changelog section). Nothing was published.

1. Delete the tag:

   ```bash
   git push origin --delete vX.Y.Z
   git tag -d vX.Y.Z
   ```

2. Fix the cause with a pull request, then repeat from [step 8](#8-tag-main).

**Publish failed before staging.** Fix the cause, then click **Re-run failed jobs** on the run.

**The staged version is wrong.**

1. On npmjs.com → **Staged Packages**, click **Reject**.
2. Delete the draft release and the tag:

   ```bash
   gh release delete vX.Y.Z --yes
   git push origin --delete vX.Y.Z
   git tag -d vX.Y.Z
   ```

3. Fix the cause with a pull request, then repeat from [step 8](#8-tag-main).

**A wrong version was approved.** npm versions can't be replaced.

1. Release a new patch version with the fix.
2. If the broken version is harmful, deprecate it:

   ```bash
   npm deprecate svelte-scrolling@X.Y.Z "Use X.Y.Z+1 instead: reason"
   ```
