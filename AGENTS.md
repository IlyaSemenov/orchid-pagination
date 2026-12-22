# orchid-pagination Agent Guide

## Overview

Orchid ORM query pagination helpers.

Read [README.md](README.md) completely before changing the public API, package behavior, supported runtimes, or user documentation.

Extend this guide with the package's source map, architecture, contracts, and test map as those conventions become stable.

## Scope

- Keep production code in `src/`.
- Use `src/*.test.ts` only for focused tests of one source module.
- Keep integration, package-boundary, and type-inference tests in `tests/`.
- Keep `src/index.ts` limited to explicit public exports.
- Treat `package.json` exports and supported runtimes as public contracts.

## Documentation

- Write public README and JSDoc text for package users who do not know the implementation.
- Do not document obvious or implied defaults.
- Describe a default only when readers need it to make a decision or avoid surprising behavior.
- Use One Sentence Per Line for connected prose.
- Keep semantically connected explanations as prose paragraphs.
- Use lists for separate assertions instead of presenting them as prose paragraphs.

## Changesets

- Add changesets as [.changeset/README.md](.changeset/README.md) describes.
- Do not start a commit subject with `Release `: the test workflow skips such commits as release commits.

## Checks

This project uses Bun.

- Build: `bun run build`
- Type check: `bun run types`
- Unit tests: `bun run test`
- Run the `types` script when public types or TypeScript configuration change.
- Run the `test` script when behavior changes.
- Run the `build` script when package exports, declarations, or supported runtimes change.
- Run `bun dedupe` after changing dependencies: the test workflow fails when `bun.lock` has duplicate versions.

Tests run against the default local Postgres database; override this in `.env` if needed.
The database should be empty; tests roll back all changes automatically.

## Sandbox

- If PostgreSQL on `localhost:5432` fails with `ECONNREFUSED` inside the sandbox, rerun the command with sandbox escalation before concluding that PostgreSQL is unavailable.
