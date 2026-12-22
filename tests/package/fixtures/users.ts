// A consumer module that uses every public export.
// The test also compiles this file as CommonJS, copied to `users.cts`.

import { createBaseTable } from "orchid-orm"
import { orchidORM } from "orchid-orm/postgres-js"
import type {
  CursorPaginationConfig,
  CursorPaginationPage,
  CursorPaginationParams,
  ListQuery,
  PagePaginationConfig,
  PagePaginationConfigWithTotal,
  PagePaginationPage,
  PagePaginationPageWithTotal,
  PagePaginationParams,
  PagePaginationTotal,
  PaginationConfig,
  PaginationParams,
  PreparedCursorPagination,
  ResultRow,
  SortDir,
} from "orchid-pagination"
import { createCursorPaginator, createPagePaginator, getLimit, paginateByCursor, paginateByPage, prepareCursorPagination } from "orchid-pagination"

const BaseTable = createBaseTable()

class UserTable extends BaseTable {
  override readonly table = "user"

  override columns = this.setColumns(t => ({
    id: t.serial().primaryKey(),
    name: t.varchar(),
  }))
}

// The connection is lazy: nothing here executes a query.
const db = orchidORM({ databaseURL: "postgres://localhost/unused" }, { user: UserTable })

export function listUsersByPage(page?: number) {
  return paginateByPage(db.user.order({ id: "ASC" }), { limit: 2, total: true }, { page })
}

export function listUsersByCursor(cursor?: string) {
  return paginateByCursor(db.user.order({ id: "ASC" }), { limit: 2 }, { cursor })
}

export function prepareUsers(cursor?: string) {
  return prepareCursorPagination(db.user.order({ id: "ASC" }), { limit: 2 }, { cursor })
}

export const paginatePages = createPagePaginator({ limit: 2 })
export const paginateCursors = createCursorPaginator({ limit: 2 })
export const userLimit = getLimit(db.user.limit(2))

export interface PublicTypes {
  configs: [PaginationConfig, PagePaginationConfig, PagePaginationConfigWithTotal, CursorPaginationConfig]
  params: [PaginationParams, PagePaginationParams, CursorPaginationParams]
  pages: [PagePaginationPage, PagePaginationPageWithTotal, PagePaginationTotal, CursorPaginationPage]
  others: [ListQuery, PreparedCursorPagination<ListQuery>, ResultRow, SortDir]
}

/** `true` only for identical types, so that `any` in place of a type fails the check. */
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false

type CursorPage = Awaited<ReturnType<typeof listUsersByCursor>>
type NumberedPage = Awaited<ReturnType<typeof listUsersByPage>>

export const typeChecks: [
  Equal<CursorPage["items"][number]["name"], string>,
  Equal<CursorPage["nextCursor"], string | undefined>,
  Equal<NumberedPage["items"][number]["name"], string>,
  Equal<NumberedPage["totalPages"], number>,
  Equal<typeof userLimit, number>,
] = [true, true, true, true, true]
