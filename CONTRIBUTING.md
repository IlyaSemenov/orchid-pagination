# Contributing to orchid-pagination

This guide covers working on the package; [README.md](README.md) covers using it.

## Setup

Install the tools of `mise.toml` with [mise](https://mise.jdx.dev), then the dependencies:

```sh
mise install
bun install
```

The `test` script needs an empty PostgreSQL database.
It uses the default local one unless `.env` sets `DATABASE_URL`, as `.env.sample` shows, and rolls back all its changes.

Run a script below with `bun run <script>`.

## Scripts

- `test`: runs the tests.
- `types`: type-checks the sources and the tests.
- `lint`: lints and formats the code, fixing what it can.
- `build`: builds the package into `dist/`.
- `test:package`: builds the package and tests it as a consumer installs it; it does not use the database.

## Documentation

- [Agent instructions](AGENTS.md): rules for code, documentation, and checks that every change follows.
- Conventions:
  - [Documentation](contributing/conventions/documentation.md): where to record knowledge, and how to write each kind of document.
  - [User documentation](contributing/conventions/documentation/user-documentation.md): how to write the package documentation for its users.
  - [Testing](contributing/conventions/testing.md): where to place tests and how to write them.
  - [Supported versions](contributing/conventions/supported-versions.md): how to change the versions of Node.js, Bun, TypeScript, and Orchid ORM that the package supports or is tested with.
- [Decisions](contributing/decisions.md): trade-offs between designs, to weigh before proposing another design.
- [Backlog](backlog.md): work to do, ideas, and questions to research.
- [Changesets](.changeset/README.md): how to describe a user-visible change for its release.
