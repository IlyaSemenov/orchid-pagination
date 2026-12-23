// A consumer module that uses every public export.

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
