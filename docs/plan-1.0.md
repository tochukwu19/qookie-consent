# Qookie: where it stands, and the plan to 1.0

Assessed 29 December 2026 against `main` (b477e19) and the published packages: core 0.1.0, vue 0.1.1, nuxt 0.2.1.

**Verdict: 4/10 today, and worth finishing at a small scope.** The structure is sound. What visitors and developers actually touch has serious bugs, and the tests can't see them. The recommendation is to list it on nuxt.com after stage 4. A shorter route is given under stage 5.

**Status (29 December 2026):** stages 1 to 3 are merged to `main`, and stage 4 has started. Nothing is released. The scores and findings below describe the code before all three.

## Scores

Three reviewers with different jobs used one scale and started from the same measured facts, so the matching totals are not three separate confirmations. 5 = usable with known workarounds, 7 = ready to ship, 9 = as good as the best alternative.

| Area | Compliance | Adopter | Strategist | Average |
|---|---|---|---|---|
| Consent correctness | 3 | 3 | 3 | 3.0 |
| Reliability in real apps | 4 | 3 | 4 | 3.7 |
| Developer experience | 5 | 4 | 5 | 4.7 |
| Accessibility and visitor experience | 4 | 4 | 4 | 4.0 |
| Features against alternatives | 4 | 4 | 3 | 3.7 |
| Tests, release and maintenance | 4 | 4 | 3 | 3.7 |
| Docs, packaging and listing readiness | 4 | 3 | 5 | 4.0 |
| **Overall** | **4** | **4** | **4** | **4.0** |

## What is already good

- Clean split into core, vue and nuxt, with no third-party runtime dependencies. The Vue bundle is 4.4 kB gzipped.
- Installs and builds on Nuxt 4.7.1, Nuxt 3.21.11 and Astro 5. `nuxt generate` and `ssr: false` work.
- Nothing is pre-ticked, and Reject is one click on the first layer.
- 99 unit tests pass. The automated accessibility scan (axe) finds nothing.

**Why 99 passing tests missed all this:** the Nuxt tests replace `@nuxt/kit` with a mock, and nothing installs the packed module into a real app. The category bug happens inside the part that is mocked.

## Findings

"Reproduced" means seen in real Chrome on an installed copy, or a real server response. "Reviewer" means one reviewer ran it and it wasn't repeated.

### Serious

| # | What happens | Where | Checked |
|---|---|---|---|
| 1 | After any choice, `openModal()` shows nothing, so visitors can't change or withdraw consent. The modal sits inside the banner's `v-if`. | `packages/vue/src/components/QookieBanner.vue:4,34` | Reproduced, Nuxt and Astro |
| 2 | Custom Nuxt categories are added to the four defaults instead of replacing them: 3 become 7. Accept all then stores consent for a category the site never defined. | `packages/nuxt/src/module.ts:23` | Reproduced |
| 3 | The README's gating examples don't work. The plain `if (isEnabled(...))` never runs on Accept. The `watch(decided)` version ignores anyone who changes their mind. | `README.md:51`, `packages/nuxt/README.md:33,150,327`, `packages/vue/README.md:135` | Reproduced |
| 4 | `useCookieConsent()` in a Nuxt plugin turns every page into a 500. Same cause in route middleware and click handlers. | `packages/vue/src/context.ts:35` | Plugin reproduced, others reviewer |
| 5 | Any `cookieConsent` key in localStorage, even another library's, is read and deleted. If its shape is unexpected and a template calls `isEnabled()`, the visitor gets a 500 that survives reloads. | `packages/core/src/migrate.ts:3`, `store.ts:85,173` | Reproduced |
| 6 | Migration stamps today's date and a new ID on old consent. That invents evidence. | `packages/core/src/store.ts:85` | Reproduced |
| 7 | Google Fonts loads before any choice, by default. | `packages/nuxt/src/module.ts:55` | Reproduced |
| 8 | On phones the buttons don't wrap. At 375px the German Accept button runs from 357 to 498px. | `QookieBanner.vue:119` | Reproduced |
| 9 | Nuxt logs a hydration mismatch on every first visit. Using `app:suspense:resolve` in place of `app:mounted` cleared it in a test copy. | `packages/nuxt/src/runtime/plugins/cookie.ts:33` | Reproduced, fix tried |
| 10 | Privacy-page check ignores in-app navigation. Landing on the policy page and then going Home shows no banner until reload. `qookie-nuxt` 0.2.1 got this right. | `QookieBanner.vue:61` | Reproduced |
| 11 | CSS is injected by JavaScript. A nonce-based Content-Security-Policy blocks it, and Astro's ClientRouter drops it after one navigation. Published Nuxt still pins vue 0.1.0, which is fine under that policy, so **the next Nuxt release would make this worse**. | `packages/vue/vite.config.ts:15` | Reproduced |

| 12 | Following the README on a fresh Nuxt 4 starter shows no banner. It never mentions the `app/` folder or `<NuxtLayout>`, without which the layout is ignored. The Vue README also never says to install `@astrojs/vue`. | `packages/nuxt/README.md`, `packages/vue/README.md` | Nuxt reproduced, Astro reviewer |
| 13 | Astro: on a page without the banner, a visitor who accepted is shown as not having consented, because only the banner loads the saved choice. Returning visitors with two islands also get a hydration mismatch, which the fix in 9 doesn't cover. | `packages/vue/src/context.ts`, `packages/vue/README.md:140` | Reproduced |

### Claims to correct

- **"NDPR-first" is out of date.** GAID 2025, Article 3(3), stops the Commission applying the NDPR 2019. Say "Nigeria Data Protection Act 2023 and GAID 2025".
- **The bottom bar conflicts with GAID Article 7(l).** It wants the notice to significantly obstruct the middle, left or right of the home page, and treats a bottom notice that may be ignored as a lack of transparency. Qookie has no other layout. Whether this is enforced is unconfirmed.
- **GAID Article 19** also wants the responsible organisation named, and visitors told how to withdraw. The default text does neither.
- **"Proof of consent"** is a record in the visitor's own browser, overwritten by the next choice. The site holds nothing unless `auditEndpoint` is set, and failed sends are silent.
- **"Equal prominence", "no dark patterns", "compliant":** Accept is solid and Reject is an outline. Style them alike, or claim less.

This is a developer's reading of the texts, not legal advice.

### Smaller

- Blocked storage: the banner never appears. Full storage: the choice isn't saved and an error is thrown.
- `saveConsent({ marketing: true })` turns `necessary` off (reproduced).
- Modal: focus stays behind it, Escape does nothing, the page scrolls behind it. The banner wrongly says `aria-modal`.
- Consent never expires. Changing wording or policy doesn't ask again, but reordering categories does.
- Withdrawing deletes no cookies. The scanner can't match `_ga_*`.
- A trailing slash on the policy URL shows the banner. The policy link ignores `app.baseURL` (reviewer).
- Vue template types fail for `preferences.analytics` (reviewer). Screen-reader labels stay English on translated sites (reviewer).
- No dark-mode or reduced-motion styles (reviewer). A second open tab keeps asking.
- `packages/nuxt/package.json`: `@nuxt/kit` is imported at runtime but only a dev dependency. No licence field. `meta.name` is still `qookie-nuxt`.
- Development and tests run on Nuxt 3, which reached end of life on 31 July 2026.

## Plan

### Stage 1: fix what's broken (done, not released)

`pnpm test:e2e` covers it. On the old code 29 of its 37 tests fail on their own, and the other 8 only through the check for errors and hydration warnings that every test shares. The breaking changes are listed in `.changeset/stage-one-fixes.md`.

1. Add a browser test that installs the packed packages into a real Nuxt 4 app and a real Astro app, and run it in CI. Every fix below starts as a failing case there.
2. Fix findings 1 to 13. Three need care:
   - **5 and 6:** check stored data every time it is read, and ask again if it is invalid. Fixing the migration alone leaves visitors with an already saved bad record broken. Make migration opt-in through a named key, and keep the original date or ask again.
   - **11:** ship a real CSS file that the Nuxt module adds by itself, while keeping the single JavaScript bundle that fixed Astro.
   - **13:** load the saved choice for any island that uses the store, not only the banner, and only after the islands have hydrated.
3. Fix storage failures, `saveConsent` merging, and modal focus, Escape and scroll.
4. Correct the README setup steps (finding 12) and replace the gating examples. On Nuxt, `useScriptTriggerConsent` from Nuxt Scripts with `consent: computed(() => isEnabled('analytics'))` handled a change of mind in a reviewer's test. Withdrawing still needs a reload.

### Stage 2: make it true to its claim (done, not released)

The defaults now are: a card on the right, a "Cookie settings" button once the banner is gone, and consent that expires after 180 days. What changes for existing sites is listed in `.changeset/stage-two-rules.md`. `bottom` is still offered, with a warning that Article 7(l) speaks against it. `pnpm test:e2e` covers all of it: 27 of its 71 tests fail on the stage 1 code.

1. Add centre and side layouts, and make one of them the default.
2. Name the organisation and explain how to withdraw in the default text.
3. Add consent expiry and a policy version that asks again when changed.
4. Style Reject and Accept alike, make switched-off toggles easier to see (their grey is too close to the background), add an "on withdrawal" hook, and reword the claims above.

### Stage 3: get the package ready (done, not released)

1. **Package details.** Licence, keywords and links in all three packages. `@nuxt/kit` is a real dependency, and `meta.name` is `@qookie-consent/nuxt`. The supported range is now what was tested: Nuxt 3.13.0, 3.21.11, 4.0.0 and 4.7.1. A fresh install of Nuxt 4.0.0 can't serve its own built files, with or without Qookie.
2. **Nuxt 4, changelogs, images.** Development and the playground run on Nuxt 4.7. The browser tests also run the packed module on Nuxt 3.13.0, the oldest supported version. Each package has a `CHANGELOG.md`. `pnpm screenshots` retakes the README images.
3. **Release workflow.** It uses Changesets 3 and no npm token. Tests, packing and publishing are separate jobs, and only the publish job can ask npm for access. The versions, tags and packed files were rehearsed on a laptop, in a copy, with `pack` and `npm publish --dry-run`. On GitHub, the test and version jobs passed on the merge of stage 3. The pack and publish jobs haven't run there yet, and the login to npm can only be proved by the first real publish.
4. **GitHub setting.** "Allow GitHub Actions to create and approve pull requests" is on.

The changesets now say `major`, so that the next release is 1.0.0 and not 0.3.0.

### Stage 4: release and prove it

The workflow keeps a PR called "chore: version packages" open while there are changesets. **Merging that PR publishes, so leave it open until step 3.**

1. Ask for a release candidate: run `pnpm changeset pre enter rc` on a branch, commit `.changeset/pre.json` and merge it. The version PR then changes from 1.0.0 to `1.0.0-rc.0`, which goes out under npm's `rc` tag. Its title then ends in "(rc)". Until it does, merging it would publish 1.0.0 itself, and npm never lets a version be used twice. (An earlier version of this plan said `next`. Changesets uses one word for both the version and the tag.)
2. On release day, the owner adds a trusted publisher to each of the three packages on npmjs.com (package → Settings → Trusted publishing → GitHub Actions):

   | Field | Value |
   |---|---|
   | Organization or user | `tochukwu19` |
   | Repository | `qookie-consent` |
   | Workflow filename | `release.yml` |
   | Environment name | leave empty |
   | Allowed actions | tick `npm publish`; new ones only allow staged publishing |

   npm doesn't check these when they are saved, and they expire unless the first publish succeeds within 2 days.
3. Merge the version PR. Check that the three packages, their tags and the GitHub releases appear.
4. Run the browser tests against the published release candidate, then use it fully on one real site.
5. Release 1.0: run `pnpm changeset pre exit` on a branch, commit, merge, then merge the new version PR.
6. Clean up: delete the `NPM_TOKEN` secret on GitHub and the token on npmjs.com, and replace the repository description, which still says NDPR and Nuxt 3.

### Stage 5: list it on nuxt.com
1. From a fork of `nuxt/modules`: `pnpm sync qookie tochukwu19/qookie-consent#main/packages/nuxt`, then set `category: Security`.
2. Put `resolves #1485` in the PR and mention the rename from `qookie-nuxt`.
3. Say why it isn't a Nuxt Scripts entry: it loads no third-party script. CookieHub was asked this.
4. **The owner writes and opens this PR.** That repo auto-closes PRs from accounts that look automated and asks for descriptions in the author's own words.
5. Once 1.0 is out, deprecate `qookie-nuxt` with a pointer to the new package.

**Shorter route:** stage 1, the reworded claims from stage 2, stages 3 and 4, then list. Nuxt itself requires none of this, and the reviewers put the new layouts, expiry and matched buttons under "soon after". Going this way means dropping the Nigeria positioning until the layouts exist.

## Left out on purpose

IAB TCF, a hosted backend, location detection, React and Svelte versions, automatic script blocking, and any promise that installing it makes a site compliant.

## Position

- "Nuxt and Astro from one engine" isn't unique: c15t covers both.
- A free Nigerian library exists (`@tantainnovative/ndpr-toolkit`), but it is React only.
- The open space is a small consent banner for Nuxt and Astro + Vue that needs no backend and fits Nigeria's current rules.

## Sources

- [GAID 2025](https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf), Articles 3(3), 7(l) and 19
- [GDPR Article 7](https://gdpr-info.eu/art-7-gdpr/) and the [EDPB cookie banner report](https://www.edpb.europa.eu/system/files/2023-01/edpb_20230118_report_cookie_banner_taskforce_en.pdf)
- [npm access tokens](https://docs.npmjs.com/about-access-tokens), [90-day limit](https://github.blog/changelog/2025-09-29-strengthening-npm-security-important-changes-to-authentication-and-token-management/), [trusted publishing](https://docs.npmjs.com/trusted-publishers)
- [Listing reply](https://github.com/nuxt/modules/issues/1485#issuecomment-6140964579), [contribution steps](https://github.com/nuxt/modules#contribution), [auto-close rule](https://github.com/nuxt/modules/blob/main/.github/agentscan.yml), [CookieHub PR](https://github.com/nuxt/modules/pull/1617)
- [Nuxt Scripts consent trigger](https://scripts.nuxt.com/docs/api/use-script-trigger-consent), [Nuxt 3 end of life](https://nuxt.com/docs/3.x/migration)
