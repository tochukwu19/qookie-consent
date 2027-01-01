# Changes and releases

Qookie uses [Changesets](https://changesets.dev). To record a change for the next release, run:

```bash
pnpm changeset
```

Pick the packages and the bump (patch, minor or major), describe the change for the people who
use them, and commit the file it creates here with your work.

## What happens on `main`

Each push to `main` runs the tests in [release.yml](../.github/workflows/release.yml), and then:

- **There are changesets:** a PR called "chore: version packages" is opened or updated. It
  raises the versions and writes the changelogs.
- **That PR was merged:** the packages are built, published to npm and tagged, and a GitHub
  release is made for each.

**Merging the version PR is what publishes**, so leave it open until you want a release.

## How npm knows it is us

There is no npm token. npm trusts this repository's `release.yml` through
[trusted publishing](https://docs.npmjs.com/trusted-publishers), which each package has to be
set up for once on npmjs.com. The three packages are. A new one needs the settings in
[docs/plan-1.0.md](../docs/plan-1.0.md), stage 4.

## Release candidates

`pnpm changeset pre enter rc` makes the versions that follow `1.0.0-rc.0`, `1.0.0-rc.1` and so
on, under npm's `rc` tag, so nobody gets one by accident. `pnpm changeset pre exit` goes back to
normal versions. Commit what each command changes.
