# AGENTS.md

A Quarto RevealJS plugin that reads the current slide's speaker notes aloud
with browser speech synthesis. Start with the [README](README.md).

## Layout

- `_extensions/read-aloud/` is the whole shipped extension: `quarto add`
  copies only this folder. It is plain browser JavaScript and CSS with no
  build step and no runtime dependencies; keep it that way.
- `types/` holds type-check-only declarations; it never ships.
- `example.qmd` is the test deck; `tests/` drives it with Playwright in
  Chromium and WebKit.

## Setup and checks

Install Quarto (the version in `.github/workflows/test.yml`), then run
`vp install` and `prek install`.

| Command | Run it |
| --- | --- |
| `vp check` | Vite+ format check, type-aware lint, and strict type check over the extension |
| `vp check --fix` | To apply formatting and safe lint fixes |
| `quarto render example.qmd && vp exec playwright test` | After any change to the extension or tests |
| `prek run --all-files` | Before committing |

Never lower a check to get green. Switch a lint rule off only with an
`oxlint-disable-next-line` comment saying why.

Lists sit one entry per line. Tombi (`tombi.toml`) formats TOML and keeps an
array expanded when its last item has a trailing comma (Oxfmt skips TOML);
ryl (`.ryl.toml`) forbids YAML flow sequences and mappings such as `[main]`,
in YAML files and in Markdown and Quarto front matter. Both run as prek hooks.

## Conventions

- Type the extension with JSDoc so `vp check` type-checks it strictly; add shared
  shapes to `types/read-aloud.d.ts`.
- Keep the README's configuration table in step with the options the
  extension reads.
- The extension version lives in `_extensions/read-aloud/_extension.yml`.
- Keep `.github/workflows/actions.lock` in sync by running
  `vp run actions-lock` after changing any workflow `uses:` reference.

## Learn from mistakes

When a check failure, review finding, or mistake exposes missing, ambiguous, or
wrong guidance in `AGENTS.md` or a doc, update the general rule in the same
pull request.

## Pull requests

- Write every commit message and PR title as a Conventional Commit,
  `type(scope): description`, lowercase and imperative, with an allowed type
  (`build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`,
  `revert`, `style`, `test`). Keep the PR title and body in sync with the
  net diff.

- Open every PR ready for review with `gh pr create`, never as a draft.

- Never add agent or tool attribution to commits, PRs, or comments.

- After opening or pushing, wait for hosted CI to finish. Inspect failed jobs,
  fix the cause, run the local checks above, push, and repeat. Skipped,
  queued, or failing required checks are not success.

- If an automatic AI review (Codex, for the owner) runs on the PR, wait for
  its result instead of requesting one. Fix merited findings, reply to and
  resolve addressed threads, and continue until the review approves the
  current head with no unresolved findings; if Codex chooses not to re-review
  a small follow-up push, an earlier Codex thumbs-up with no findings still
  counts. Never write `@codex` anywhere in a PR, even in backticks: it cancels
  the automatic review. Say "a Codex review request" instead.

- If Codex reports exhausted usage, leave the PR open and report it; no other
  reviewer or silence counts as approval. Once usage refreshes, comment
  `@codex review` once; only this case needs the comment.

- Once CI is green and the review gate is met, recheck the current head,
  threads, and checks immediately before squash-merging, and never bypass
  branch protections.

- Update a PR branch from `main` only to resolve conflicts or pick up a change
  the PR depends on, never just to bring it up to date.

- Report local validation, hosted CI, review, and merge state separately. If
  an external blocker stops completion, leave the PR open and say so.
