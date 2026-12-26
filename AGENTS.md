<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Imports

Import `defineConfig` from `vite-plus` in `vite.config.ts`. Import test APIs (`describe`, `it`/`test`, `expect`, `vi`, hooks) from `vite-plus/test`, not from `vitest` or `@jest/globals`. A single `vite-plus` install provides them; `vp test` resolves its bundled Vitest 5 even if `vitest` is not in `package.json`, so run `tsc` and `vp lint` to catch leftover `vitest` imports that npm hoisting masks.

- Keep test configuration in the `test` block of `vite.config.ts` and remove `vitest.config.*` — Vitest loads `vitest.config.*` before `vite.config.ts` and ignores `test` settings in `vite.config.ts` while it exists.
- Custom matchers (`expect.extend`): declare methods directly on `interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>` inside `declare module 'vite-plus/test'` with `import 'vite-plus/test'`. Keeping `declare module 'vitest'` requires a direct `vitest` dependency pinned to Vite+'s exact bundled version. Return `R` for synchronous matchers and `Promise<void>` for asynchronous matchers. Avoid legacy `Assertion<T>` declarations that return the received type, `unknown` or `any`. Keep generic defaults identical or `tsc` reports `TS2428`.
- Register jest-dom matchers with `import '@testing-library/jest-dom/vitest'` in a file listed in `test.setupFiles` or in each test file that uses them. The root entry targets Jest. For type checking, include the TypeScript setup file in `tsconfig.json` or add `@testing-library/jest-dom/vitest` to `compilerOptions.types`. The `types` entry loads declarations only. With jest-dom `<8` or `TS2428`/`TS2320` in `node_modules` `.d.ts` files, set `skipLibCheck: true` and verify matcher types in `.ts` files with `@ts-expect-error` probes. For global test types without a direct `vitest` dependency, use `"vite-plus/test/globals"` in `tsconfig.json` `types` instead of `"vitest/globals"`.
- Migrating from Jest? Follow `node_modules/vite-plus/docs/guide/migrate-jest.md`: `vp migrate` does not convert Jest tests or config. Move `jest.config.*` into `test` in `vite.config.ts` (merge `setupFiles` + `setupFilesAfterEnv` into `test.setupFiles`), convert `jest.*` to `vi` from `vite-plus/test`, rewrite `moduleNameMapper` aliases/extension regexes (anchor with `^.*` and absolute paths), remove `'jest'` from `tsconfig` `types`, and uninstall `jest`, `ts-jest`/`babel-jest`, `@types/jest`, and `jest-environment-*`.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

## Coding standards

Before writing or reviewing code, read [CODING_STANDARDS.md](./CODING_STANDARDS.md) and apply every rule that touches the change.

## Git usage

- Leave changes uncommitted unless the user explicitly asks for a commit, and
  push only with the user's explicit permission.
- Rewriting history (rebase, force push, amending pushed commits) is
  human-only: prepare the work, then hand the exact commands to the user. This
  includes the rebases that keep history linear per
  [CODING_STANDARDS.md](./CODING_STANDARDS.md).

## Continuous integration

Pre-commit runs non-overlapping staged tasks concurrently: JS/TS checks,
CSS lint followed by formatting, and formatting for other files. The full
type check runs for staged `.ts`, `.tsx`, and `.mdx` files (including deletions),
or changes to `tsconfig.json`, `package.json`, `pnpm-lock.yaml`, or
`pnpm-workspace.yaml`. Keep build/test-only imports inside
`lazyPlugins` callbacks so formatting and linting do not load them.

[CI](.github/workflows/ci.yml) runs on pull requests, pushes to `main`, and
manual dispatches. It uses [.node-version](.node-version) for Node.js, the
workspace catalog for Vite+, and `devEngines.packageManager` in
[package.json](package.json) for pnpm, with a frozen lockfile install.
`setup-vp` caches package-manager dependencies. Chromium downloads are cached
by runner OS, architecture, and lockfile, and saved before tests so a test
failure does not discard the cache. Linux browser system dependencies are
installed on every run because they are not part of the browser cache.
E2E tests use Playwright Test directly through `vp run test:e2e`.
Its `config/playwright.config.ts` starts and stops the production preview server.

Use `vp run check` rather than the built-in `vp check`: the script sets
`TSRS_LINT_RUN_EXTERNAL_CODE=1`, without which type-aware linting rejects the
content mapper in `tsconfig.json` and reports false unused-directive errors.

To reproduce its checks locally, run `vp run check`, `vp run build`,
`vp test run`, and `vp run test:e2e`. Set `E2E_BASE_URL` to use an external
server instead of the managed preview on port 4173. Install the test browser first with
`vp exec playwright install --with-deps chromium` on a fresh machine.
When changing workflows, validate them with Actionlint and Zizmor.

[Dependabot automerge](.github/workflows/dependabot-automerge.yml) enables
rebase auto-merge for minor and patch updates. Dependabot treats `typescript`
nightly builds as patch updates, so those are included. The [pnpm](.github/workflows/bump-pnpm.yml)
and [Vite+](.github/workflows/bump-vite-plus.yml) bump workflows enable rebase
auto-merge on every pull request they open. The "Require CI" ruleset holds those
merges until `Basic checks` passes; repository admins can bypass it.

All three workflows enable automerge with `BOT_GH_TOKEN`. Merges enabled with
the default `GITHUB_TOKEN` don't trigger CI on `main`, and GitHub doesn't
reliably delete their branches. Workflows triggered by Dependabot can't read
Actions secrets, so the token is stored twice: as an Actions secret and as a
Dependabot secret. Update both when rotating it.

Vitest excludes the Netlify plugin so its Vite servers do not start platform
emulation or race to install Deno. Keep Netlify enabled for normal dev and
production builds.

## Storybook MCP

For UI work, use the `storybook` MCP server when it is available and Storybook is running. Use its docs tools to discover documented components and their APIs before creating or changing UI, and its development and testing tools to preview and validate story changes.

## Haptics

When adding or changing haptic feedback, follow [the haptics guide](docs/haptics.md)
for interaction selection, shared-component ownership, browser limitations, and
verification.

## Writing tests

Permanent tests should assert on observable behaviour and outcomes, not implementation details. Unless specifically stated, avoid asserting on computed styles or class names. This restriction does not apply to "probe" tests, which are written temporarily to verify some work and deleted once the verification is complete.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
