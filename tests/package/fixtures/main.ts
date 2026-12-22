import * as pagination from "orchid-pagination"

import { prepareUsers } from "./users.ts"

const { query, finalize } = prepareUsers()

// eslint-disable-next-line no-console
console.log(JSON.stringify({ exports: Object.entries(pagination).map(([name, value]) => [name, typeof value]).sort(), sql: query.toSQL(), page: finalize([]) }))
