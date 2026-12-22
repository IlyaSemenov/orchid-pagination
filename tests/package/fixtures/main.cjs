const pagination = require("orchid-pagination")

// eslint-disable-next-line no-console
console.log(JSON.stringify({ exports: Object.entries(pagination).map(([name, value]) => [name, typeof value]).sort() }))
