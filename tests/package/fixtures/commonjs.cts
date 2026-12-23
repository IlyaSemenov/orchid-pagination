declare function require(name: "orchid-pagination"): typeof import("orchid-pagination")

const { createPagePaginator } = require("orchid-pagination")

createPagePaginator({ limit: 2 })
