// Uses the emitted declarations of `users.ts`.
// The test also compiles this file as CommonJS, copied to `pages.cts`.

import type { listUsersByCursor, listUsersByPage } from "../declarations/users.js"

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false

type CursorPage = Awaited<ReturnType<typeof listUsersByCursor>>
type NumberedPage = Awaited<ReturnType<typeof listUsersByPage>>

export const typeChecks: [
  Equal<CursorPage["items"][number]["name"], string>,
  Equal<CursorPage["nextCursor"], string | undefined>,
  Equal<NumberedPage["totalPages"], number>,
] = [true, true, true]
