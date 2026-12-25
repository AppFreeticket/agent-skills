#!/usr/bin/env node
/**
 * Fails when a skill names an `ft` command, an `ft` flag or an MCP tool that
 * does not exist. The truth is scripts/surface.json, a versioned list taken
 * from the CLI and MCP sources (see scripts/update-surface.mjs), so this needs
 * no network and no other repo.
 *
 * Only code is read (`inline` and fenced blocks), never prose.
 *
 * Usage: node scripts/check-surface.mjs
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const surface = JSON.parse(readFileSync(join(ROOT, "scripts/surface.json"), "utf8"));
const { commands } = surface.cli;
const { tools } = surface.mcp;

// snake_case words the skills use that are fields or extensions, not tools.
const NOT_TOOLS = new Set([
  "acknowledge_open_payment",
  "date_from",
  "date_to",
  "match_status",
  "pagina_web", // a dashboard section
]);

const isGroup = (path) =>
  path === "" || Object.keys(commands).some((c) => c.startsWith(`${path} `));
const join2 = (path, word) => (path ? `${path} ${word}` : word);

/** Commands named by the words after `ft`; `a|b` names several. */
export function checkCommand(text, bases = [""]) {
  const errors = [];
  let paths = bases;
  const words = text.replaceAll("\\|", "|").trim().split(/\s+/);
  let i = 0;
  for (; i < words.length && /^[a-z][a-z-]*(\|[a-z][a-z-]*)*$/.test(words[i]); i++) {
    const groups = paths.filter(isGroup);
    if (groups.length === 0) break; // an argument, e.g. `ft admin crm … query`
    const next = [];
    for (const word of words[i].split("|")) {
      const found = groups.map((g) => join2(g, word)).filter((p) => p in commands);
      if (found.length === 0) errors.push(`no command \`ft ${join2(groups[0], word)}\``);
      next.push(...found);
    }
    if (next.length === 0) break;
    paths = next;
  }
  // Flags up to the end of the shell command. Quoted values are not flags.
  const rest = words.slice(i).join(" ").replace(/'[^']*'|"[^"]*"/g, "");
  for (const flag of rest.split(/ [|;>&]|&&| #/)[0].match(/(?<=^|[\s[])--[a-z][a-z-]*/g) ?? [])
    if (paths[0] !== "" && !paths.some((p) => commands[p].split(" ").includes(flag)))
      errors.push(`\`ft ${paths[0]}\` has no ${flag}`);
  return { errors, paths };
}

export function checkMarkdown(text) {
  const errors = [];
  const say = (line, list) => errors.push(...list.map((e) => `${line}: ${e}`));
  let fenced = false;
  text.split("\n").forEach((line, index) => {
    if (/^\s*(>\s*)?```/.test(line)) {
      fenced = !fenced;
      return;
    }
    const spans = fenced ? [line] : [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    // In a table, the first cell may go on without `ft`:
    // | `ft plans list` · `get <id>` |
    const cell = /^\| `ft /.test(line)
      ? line.split(/(?<!\\)\|/)[1].match(/`[^`]+`/g).length
      : 0;
    let parents = [""];
    spans.forEach((span, n) => {
      const calls = [
        ...span.matchAll(/(?:^|[\s(])(?:ft|(?:npx )?@freeticket\/cli(?:@latest)?) (.*?)(?=\s(?:ft|npx) |$)/g),
      ].map((m) => m[1]);
      for (const call of calls) {
        const { errors: found, paths } = checkCommand(call);
        say(index + 1, found);
        parents = paths.flatMap((p) => p.split(" ").map((_, k, all) => all.slice(0, k).join(" ")).reverse());
      }
      if (calls.length === 0 && n < cell && /^[a-z]/.test(span))
        say(index + 1, checkCommand(span, parents).errors);
      if (/^\*?[a-z0-9]+(_[a-z0-9]+)*(_?\*)?$/.test(span) && span.includes("_") && !NOT_TOOLS.has(span)) {
        const pattern = new RegExp(`^${span.replaceAll("*", ".*")}$`);
        if (!Object.keys(tools).some((t) => pattern.test(t)))
          say(index + 1, [`no MCP tool \`${span}\``]);
      }
    });
  });
  return errors;
}

/** references/tools.md claims to be the whole inventory, with signatures. */
export function checkInventory(text) {
  const errors = [];
  const rows = new Map(
    [...text.matchAll(/^\| [▣⚠ ]*`([a-z0-9_]+)` \| (.*?) \|/gm)].map((m) => [
      m[1],
      m[2] === "—" ? "" : m[2].replaceAll("`", ""),
    ]),
  );
  for (const [name, args] of Object.entries(tools))
    if (!rows.has(name)) errors.push(`\`${name}\` is missing`);
    else if (rows.get(name) !== args)
      errors.push(`\`${name}\` takes "${args}", not "${rows.get(name)}"`);
  for (const name of rows.keys()) if (!(name in tools)) errors.push(`no MCP tool \`${name}\``);
  return errors;
}

/** The check itself must see a wrong name: a parser that finds nothing passes. */
function selfTest() {
  const wrong = [
    "`ft events destroy x`",
    "`ft site get|patch`",
    "| `ft plans list` · `burn <id>` | x |",
    "```\nft events list --json | xargs ft events explode\n```",
    "`npx @freeticket/cli@latest logon`",
    "`ft login --readonly`",
    "`sales_refund`",
    "`refunds_*`",
  ];
  const right = [
    "`ft events list\\|get <id>` and `ft api GET /events/<id>/artists`",
    "| `ft reports export buyers` · `attendees` | `--nope` |",
    "```\nft events get x --json | jq '.a' # --nope\n```",
    "`ft …`, `ft <command>`, `sales_list`, `*_delete`, `match_status`",
  ];
  for (const s of wrong) if (checkMarkdown(s).length !== 1) throw new Error(`self-test: missed ${s}`);
  for (const s of right) if (checkMarkdown(s).length) throw new Error(`self-test: ${checkMarkdown(s)}`);
  if (!checkInventory("").length) throw new Error("self-test: empty inventory accepted");
}

selfTest();
const files = [
  "README.md",
  ...readdirSync(join(ROOT, "skills"), { recursive: true })
    .filter((f) => f.endsWith(".md"))
    .map((f) => `skills/${f}`),
];
const errors = files.flatMap((f) =>
  checkMarkdown(readFileSync(join(ROOT, f), "utf8")).map((e) => `${f}:${e}`),
);
const inventory = "skills/freeticket-mcp/references/tools.md";
errors.push(
  ...checkInventory(readFileSync(join(ROOT, inventory), "utf8")).map((e) => `${inventory}: ${e}`),
);
// The store's test cases name tools too.
const cases = JSON.parse(readFileSync(join(ROOT, "plugin.json"), "utf8"));
for (const c of cases.extensions["com.openai"].review.test_cases.positive)
  for (const name of c.tools_triggered.split(/,\s*/))
    if (!(name in tools)) errors.push(`plugin.json: no MCP tool \`${name}\``);

for (const e of errors) console.error(`error ${e}`);
console.log(
  errors.length
    ? `\n✗ ${errors.length} name(s) that do not exist or do not match scripts/surface.json`
    : `✓ ${files.length} files name only real commands and tools (${Object.keys(commands).length} commands, ${Object.keys(tools).length} tools)`,
);
process.exit(errors.length ? 1 : 0);
