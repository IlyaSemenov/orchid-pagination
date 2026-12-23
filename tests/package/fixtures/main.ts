import { prepareUsers } from "./users.ts"

const { finalize } = prepareUsers()

// eslint-disable-next-line no-console
console.log(JSON.stringify(finalize([])))
