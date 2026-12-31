import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import {
  CallToolResultSchema,
  InitializeResultSchema,
  JSONRPCMessageSchema,
  ListToolsResultSchema,
} from "@modelcontextprotocol/sdk/types.js";
import packageJson from "../package.json" with { type: "json" };

const EXPECTED_TOOLS = ["getRegistryItem", "listRegistryItems", "searchComponents"];
const TIMEOUT_MS = 15_000;

const server = spawn(process.execPath, ["dist/server.js"], {
  stdio: ["pipe", "pipe", "inherit"],
});

const pending = new Map();
createInterface({ input: server.stdout }).on("line", (line) => {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    fail(`non-JSON line on stdout: ${line.slice(0, 200)}`);
  }
  const parsed = JSONRPCMessageSchema.safeParse(message);
  if (!parsed.success) {
    fail(`invalid JSON-RPC message on stdout: ${line.slice(0, 200)}`);
  }
  if ("method" in parsed.data) return;
  pending.get(parsed.data.id)?.(parsed.data);
});
server.on("exit", (code, signal) => fail(`server exited early (code=${code}, signal=${signal})`));

const send = (message) => server.stdin.write(`${JSON.stringify(message)}\n`);

async function request(id, method, params, resultSchema) {
  const response = await new Promise((resolve) => {
    pending.set(id, resolve);
    send({ jsonrpc: "2.0", id, method, params });
  });
  pending.delete(id);

  if (response.error) fail(`${method} returned ${JSON.stringify(response.error)}`);
  const result = resultSchema.safeParse(response.result);
  if (!result.success) fail(`invalid ${method} result: ${result.error.message}`);
  return result.data;
}

const timer = setTimeout(() => fail(`no response within ${TIMEOUT_MS}ms`), TIMEOUT_MS);

function fail(reason) {
  console.error(`smoke test failed: ${reason}`);
  server.kill();
  process.exit(1);
}

const init = await request(
  1,
  "initialize",
  {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "smoke-test", version: "0.0.0" },
  },
  InitializeResultSchema,
);
if (init.serverInfo.version !== packageJson.version) {
  fail(`expected server version ${packageJson.version}, got ${init.serverInfo.version}`);
}
send({ jsonrpc: "2.0", method: "notifications/initialized" });

const list = await request(2, "tools/list", {}, ListToolsResultSchema);
const names = list.tools.map((tool) => tool.name).sort();
if (JSON.stringify(names) !== JSON.stringify(EXPECTED_TOOLS)) {
  fail(`expected tools ${EXPECTED_TOOLS.join(", ")}, got ${names.join(", ")}`);
}

for (const [id, name, args, unknownKey] of [
  [3, "listRegistryItems", { query: "marquee" }, "query"],
  [4, "getRegistryItem", { name: "marquee", includeSources: true }, "includeSources"],
  [5, "searchComponents", { query: "    " }, "query"],
  [6, "searchComponents", { query: "marquee", limit: 21 }, "limit"],
]) {
  const params = { name, arguments: args };
  const result = await request(id, "tools/call", params, CallToolResultSchema);
  const reportedKey = result.content.some(
    (part) => part.type === "text" && part.text.includes(unknownKey),
  );
  if (!result.isError || !reportedKey) {
    fail(`${name} did not report unknown argument "${unknownKey}"`);
  }
}

clearTimeout(timer);
server.removeAllListeners("exit");
server.kill();
console.log(`smoke test passed: ${names.join(", ")}`);
