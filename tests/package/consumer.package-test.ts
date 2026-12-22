// Checks the packed package in consumer projects that install it from the tarball; the `test:package` script builds it first.

import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { afterAll, beforeAll, describe, expect, test } from "bun:test"

const root = join(import.meta.dir, "../..")

/**
 * Layouts of `node_modules` that the consumers are installed in.
 *
 * In the hoisted layout, both the consumer and `orchid-pagination` can resolve `pqb`, a transitive dependency of Orchid ORM.
 * The isolated layout hides it from both.
 */
const layouts = ["hoisted", "isolated"] as const

const publicExports = [
  "createCursorPaginator",
  "createPagePaginator",
  "getLimit",
  "paginateByCursor",
  "paginateByPage",
  "prepareCursorPagination",
].map(name => [name, "function"])

/** Temporary directory containing the tarball and both consumer projects. */
let work: string | undefined

function getConsumerDir(layout: string): string {
  return join(work!, layout)
}

/**
 * Runs a command in `cwd` and returns its standard output, throwing with its output on failure.
 *
 * `timeout` limits a command that can hang, in milliseconds: `spawnSync` blocks the event loop, so the timeout of the calling test cannot stop it.
 */
function run(cmd: string[], cwd: string, timeout = 60_000): string {
  const result = Bun.spawnSync({ cmd, cwd, timeout })
  if (result.exitCode !== 0) {
    const outcome = result.exitedDueToTimeout ? "timed out" : "failed"
    throw new Error(`${cmd.join(" ")} ${outcome}:\n${result.stdout}${result.stderr}`)
  }
  return result.stdout.toString()
}

/** Runs the TypeScript compiler installed as `packageName` against a consumer project. */
function runTsc(packageName: string, layout: string, config: string) {
  run(["node", join(root, "node_modules", packageName, "lib/tsc.js"), "-p", config], getConsumerDir(layout))
}

/**
 * Returns the errors that the TypeScript compiler installed as `packageName` finds in the declarations of `orchid-pagination`.
 *
 * It checks the declarations of all libraries, so the errors of Orchid ORM are left out.
 */
function findDeclarationErrors(packageName: string, layout: string): string[] {
  const { stdout } = Bun.spawnSync({
    cmd: ["node", join(root, "node_modules", packageName, "lib/tsc.js"), "-p", "tsconfig.json", "--skipLibCheck", "false"],
    cwd: getConsumerDir(layout),
    timeout: 60_000,
  })
  const errors = stdout.toString().split("\n").filter(line => line.includes("error TS"))
  // Without the known errors of Orchid ORM, the compiler has not checked the declarations.
  expect(errors).not.toBeEmpty()
  return errors.filter(line => line.includes("/orchid-pagination/dist/"))
}

/** Returns the version of a dependency that the repository has installed. */
async function readInstalledVersion(name: string): Promise<string> {
  const manifest = await Bun.file(join(root, "node_modules", name, "package.json")).json() as { version: string }
  return manifest.version
}

/** Creates a consumer project and installs the tarball, Orchid ORM, and the PostgreSQL client. */
async function createConsumer(layout: typeof layouts[number], tarball: string) {
  const dir = getConsumerDir(layout)
  await mkdir(dir)
  await cp(join(import.meta.dir, "fixtures"), dir, { recursive: true })
  await cp(join(dir, "users.ts"), join(dir, "users.cts"))
  const pages = await readFile(join(dir, "declaration-consumer/pages.ts"), "utf8")
  await writeFile(join(dir, "declaration-consumer/pages.cts"), pages.replace("users.js", "users.cjs"))
  const dependencies: Record<string, string> = { "orchid-pagination": `file:${tarball}` }
  for (const name of ["orchid-orm", "postgres"]) {
    dependencies[name] = await readInstalledVersion(name)
  }
  await writeFile(join(dir, "package.json"), JSON.stringify({ type: "module", dependencies }))
  await writeFile(join(dir, "tsconfig.json"), JSON.stringify({
    compilerOptions: {
      module: "nodenext",
      target: "esnext",
      strict: true,
      // Orchid ORM's types are incompatible with full declaration checking and `exactOptionalPropertyTypes`.
      skipLibCheck: true,
      // The consumer imports its modules by their file names, as Node.js requires.
      allowImportingTsExtensions: true,
      noEmit: true,
      // The consumer has no types of Node.js; the DOM library declares `console` of the fixtures.
      lib: ["esnext", "dom"],
      types: [],
    },
    include: ["*.ts", "*.cts"],
  }))
  await writeFile(join(dir, "tsconfig.emit.json"), JSON.stringify({
    extends: "./tsconfig.json",
    compilerOptions: { noEmit: false, declaration: true, emitDeclarationOnly: true, outDir: "declarations" },
  }))
  await writeFile(join(dir, "tsconfig.declarations.json"), JSON.stringify({
    extends: "./tsconfig.json",
    include: ["declaration-consumer/*.ts", "declaration-consumer/*.cts"],
  }))
  // By default, Bun also links the packages of the isolated layout in a hidden directory, where the package would find `pqb`.
  await writeFile(join(dir, "bunfig.toml"), "[install]\nhoistPattern = []\n")
  run(["bun", "install", "--linker", layout, "--ignore-scripts"], dir)
}

beforeAll(async () => {
  work = await mkdtemp(join(tmpdir(), "orchid-pagination-consumer-"))
  // The release publishes with npm; without `--ignore-scripts`, npm runs `prepare`, which installs Git hooks.
  const [{ filename }] = JSON.parse(
    run(["npm", "pack", "--json", "--ignore-scripts", "--pack-destination", work], root),
  ) as [{ filename: string }]
  for (const layout of layouts) {
    await createConsumer(layout, join(work, filename))
  }
}, 120_000)

afterAll(async () => {
  if (work !== undefined) {
    await rm(work, { recursive: true, force: true })
  }
})

describe.each(layouts)("%s consumer", (layout) => {
  describe.each([
    ["TypeScript 6", "typescript"],
    ["TypeScript 7", "@typescript/native"],
  ])("%s", (_, packageName) => {
    test("type-checks the consumer as ESM and CommonJS", () => {
      runTsc(packageName, layout, "tsconfig.json")
    }, 60_000)

    test("finds no errors in the declarations of the package", () => {
      expect(findDeclarationErrors(packageName, layout)).toEqual([])
    }, 60_000)
  })

  if (layout === "hoisted") {
    // The declarations of the fixture name types of `pqb`, so TypeScript 6 cannot emit them in the isolated layout, and TypeScript 7.1 cannot in either.
    test("emits portable declarations and preserves inferred page types", async () => {
      runTsc("typescript", layout, "tsconfig.emit.json")
      for (const file of ["users.d.ts", "users.d.cts"]) {
        expect(await readFile(join(getConsumerDir(layout), "declarations", file), "utf8")).not.toContain("node_modules")
      }
      runTsc("typescript", layout, "tsconfig.declarations.json")
    }, 60_000)
  }

  test.each(["node", "bun"])("runs as ESM on %s", (runtime) => {
    expect(JSON.parse(run([runtime, "main.ts"], getConsumerDir(layout))) as unknown).toEqual({
      exports: publicExports,
      sql: { text: "SELECT * FROM \"user\" ORDER BY \"user\".\"id\" ASC LIMIT $1", values: [3] },
      page: { items: [], limit: 2 },
    })
  })

  test.each(["node", "bun"])("runs as CommonJS on %s", (runtime) => {
    expect(JSON.parse(run([runtime, "main.cjs"], getConsumerDir(layout))) as unknown).toEqual({ exports: publicExports })
  })
})
