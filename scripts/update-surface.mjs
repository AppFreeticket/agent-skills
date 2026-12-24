/**
 * Rewrites scripts/surface.json: the `ft` commands and MCP tools the skills may
 * name. Reads local checkouts of both repos, nothing is downloaded or called.
 *
 * Both checkouts need their dependencies installed and their clients generated
 * (`pnpm install && pnpm generate`). From this repo's root:
 *
 *   ../cli/node_modules/.bin/tsx scripts/update-surface.mjs ../cli ../mcp
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [cli, mcp] = process.argv.slice(2).map((p) => resolve(p));
if (!cli || !mcp) {
  console.error("usage: tsx scripts/update-surface.mjs <cli checkout> <mcp checkout>");
  process.exit(1);
}
const load = (root, file) => import(pathToFileURL(`${root}/${file}`).href);
const commit = (root) =>
  execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const contract = (root, file) =>
  JSON.parse(readFileSync(`${root}/${file}`, "utf8")).info.version;

const { program } = await load(cli, "src/program.ts");
const commands = {};
const walk = (command, path) => {
  for (const sub of command.commands) {
    for (const name of [sub.name(), ...sub.aliases()]) {
      const names = [...path, name];
      commands[names.join(" ")] = sub.options.map((o) => o.long).join(" ");
      walk(sub, names);
    }
  }
};
walk(program, []);

const sdk = "node_modules/@modelcontextprotocol/sdk/dist/esm";
const { buildServer } = await load(mcp, "src/server.ts");
const { Client } = await load(mcp, `${sdk}/client/index.js`);
const { InMemoryTransport } = await load(mcp, `${sdk}/inMemory.js`);
// Any value registers a layer; listing tools calls no API.
const server = buildServer({
  apiUrl: "http://localhost",
  apiKey: "x",
  customerSession: "x",
  adminSession: "x",
});
const [a, b] = InMemoryTransport.createLinkedPair();
await server.connect(a);
const client = new Client({ name: "surface", version: "0" });
await client.connect(b);
const tools = {};
for (const { name, inputSchema } of (await client.listTools()).tools) {
  const required = inputSchema.required ?? [];
  tools[name] = Object.keys(inputSchema.properties ?? {})
    .map((arg) => (required.includes(arg) ? arg : `${arg}?`))
    .join(" ");
}

const surface = {
  cli: { commit: commit(cli), b2b: contract(cli, "openapi.json"), commands },
  mcp: {
    commit: commit(mcp),
    b2b: contract(mcp, "openapi.json"),
    admin: contract(mcp, "admin-openapi.json"),
    public: contract(mcp, "public-openapi.json"),
    tools,
  },
};
writeFileSync(
  new URL("surface.json", import.meta.url),
  `${JSON.stringify(surface, null, 2)}\n`,
);
console.log(
  `✓ surface.json: ${Object.keys(commands).length} commands, ${Object.keys(tools).length} tools`,
);
process.exit(0);
