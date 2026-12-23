// Checks the packed package as a consumer project installs it; the `test:package` script builds it first.

import { join } from "node:path"

import { afterAll, beforeAll, expect, test } from "bun:test"
import type { CheckTypesOptions, Consumer } from "npm-consumer"
import { createConsumer } from "npm-consumer"

const checkOptions: CheckTypesOptions = {
  // Orchid ORM's column types are incompatible with its table type when `exactOptionalPropertyTypes` is enabled.
  compilerOptions: { exactOptionalPropertyTypes: false },
  ignoreDependencyErrors: ["pqb", "postgres"],
}

let consumer: Consumer

beforeAll(async () => {
  consumer = await createConsumer({
    fixtures: join(import.meta.dirname, "fixtures"),
    package: join(import.meta.dirname, "../.."),
    // The declarations of the fixtures name types of `pqb`, a dependency of Orchid ORM, which only the consumer can import here, not the package.
    dependencies: ["postgres", "pqb"],
  })
}, 60_000)

afterAll(() => consumer?.dispose())

test("type-checks the consumer with TypeScript 7", () => consumer.checkTypes({ ...checkOptions, compiler: "@typescript/native" }), 60_000)

// TypeScript 7.1 cannot emit these declarations: it does not name the types of `pqb` even when the consumer has it.
test("emits declarations of the consumer and type-checks their use with TypeScript 6", () => consumer.checkDeclarations(checkOptions), 60_000)

test.each(["node", "bun"])("runs the consumer on %s", async (runtime) => {
  const { stdout } = await consumer.run(runtime, ["main.ts"])
  expect(JSON.parse(stdout) as unknown).toEqual({ items: [], limit: 2 })
}, 60_000)

test("loads as CommonJS", () => consumer.run("node", ["commonjs.cts"]), 60_000)
