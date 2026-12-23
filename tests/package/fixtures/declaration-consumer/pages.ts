// Uses the emitted declarations of `users.ts`.

import type { listUsersByCursor, listUsersByPage } from "../declarations/users.js"

/** `true` only for identical types, so that `any` in place of a type fails the check. */
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false

type CursorPage = Awaited<ReturnType<typeof listUsersByCursor>>
type NumberedPage = Awaited<ReturnType<typeof listUsersByPage>>

export const typeChecks: [
  Equal<CursorPage["items"][number]["name"], string>,
  Equal<CursorPage["nextCursor"], string | undefined>,
  Equal<NumberedPage["items"][number]["name"], string>,
  Equal<NumberedPage["totalPages"], number>,
] = [true, true, true, true]
