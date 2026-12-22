# Cursors over array columns

The first page of a query ordered by an array column loads, but a request with its cursor fails:

```ts
const query = db.post.order({ tags: "ASC", id: "ASC" })
const page = await paginateByCursor(query, { limit: 10 })
await paginateByCursor(query, { limit: 10 }, { cursor: page.nextCursor })
// syntax error at or near "array"
```

There are two causes:

- `buildCursorWhere` casts the value of the cursor to `dataType` of the column, which Orchid ORM sets to `"array"` for every array column.
  For an enum column, whose `dataType` is not a type name either, the cast is left out, and PostgreSQL infers the type from the column.
- `finalize` turns the value into text with `String(value)`, so `["a", "b"]` becomes `a,b`, which is not an array literal of PostgreSQL.
  Leaving out the cast is therefore not enough.

## Open questions

- Whether to encode the value as an array literal in `finalize` or to select the text of the order column from PostgreSQL.
- Whether to reject a query ordered by an array column with a clear error until it is supported.
