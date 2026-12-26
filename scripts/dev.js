/**
 * Runs the API and the Angular dev server together, with no extra dependency.
 * The Angular dev server proxies /api to the API (see client/proxy.conf.json).
 */
const { spawn } = require("child_process")
const path = require("path")

const root = path.join(__dirname, "..")

const run = (name, cwd, command, args) => {
  const child = spawn(command, args, { cwd: path.join(root, cwd), shell: process.platform === "win32", stdio: "inherit" })
  child.on("exit", (code) => {
    console.log(`[${name}] stopped with code ${code}`)
    process.exit(code ?? 0)
  })
  return child
}

const api = run("api", "server", "npm", ["run", "dev"])
const web = run("web", "client", "npm", ["start"])

const stop = () => {
  api.kill()
  web.kill()
}
process.on("SIGINT", stop)
process.on("SIGTERM", stop)
