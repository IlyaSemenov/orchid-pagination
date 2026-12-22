# orchid-pagination

## 2.5.0

### Minor Changes

- feaa8b2: Declare the supported runtimes: Node.js 22 or newer and Bun 1.4 or newer.

### Patch Changes

- 5cdc0a2: Remove the unneeded peer dependency on `@types/node`.
- 610cd1a: Mark the package as side-effect free so that bundlers can drop its unused code.

## 2.4.4

### Patch Changes

- 7126a86: Fixed the `type "enum" does not exist` error thrown when requesting the next or previous cursor page of a query ordered by an enum column.

## 2.4.3

### Patch Changes

- eb2ac1c: Fixed cursor pagination when ordering by SQL-backed computed fields.
- 473a607: Fixed an error thrown when a cursor page comes back empty because the rows the cursor points past were deleted or filtered out.

## 2.4.2

### Patch Changes

- 115f950: Fix cursor pagination by `timestamp without time zone` columns in non-UTC time zones so adjacent pages do not repeat or skip rows.

## 2.4.1

### Patch Changes

- 6b629b8: Lower the required orchid-orm peer version to ^1.51.0.

## 2.4.0

### Minor Changes

- dc455bc: Add `prepareCursorPagination` for executing cursor pagination queries lazily and finalizing their results separately.

### Patch Changes

- befc660: Support cursor pagination by selected scalar relation aliases with Orchid ORM 1.78.5.

## 2.3.1

### Patch Changes

- 43069ff: Fix cursor pagination for Orchid queries whose `.map()` transforms rename, nest, or omit order fields.

## 2.3.0

### Minor Changes

- 146671b: Support nullable fields and explicit null ordering in cursor pagination.
  Cursor payloads now use JSON encoding, so cursors created by earlier versions are not accepted.

## 2.2.0

### Minor Changes

- 7405b8e: Auto-inject temporary field aliases in cursor pagination when ordering on non-selected fields.

## 2.1.1

### Patch Changes

- fcf8798: Fail-fast on cursor pagination when an order field is missing in the result.

## 2.1.0

### Minor Changes

- dee1f2d: Add `total` and `clampPage` options to page number paginator.

## 2.0.0

### Major Changes

- f6c55a2: Replace `size` with `limit`.

### Minor Changes

- 2cc35ce: Update to orchid-orm 1.68

### Patch Changes

- d28cbb9: Support ordering on relation fields in cursor pagination.
- a02200f: Fix `createCursorPaginator` to return synchronously.

## 1.0.0

### Major Changes

- 761cdd0: Initial release.
