import { spawn } from "node:child_process";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const root = resolve("storybook-static");
if (!existsSync(resolve(root, "index.html"))) {
  throw new Error("Storybook estático ausente. Execute `npm run storybook:build` primeiro.");
}

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://127.0.0.1");
  const relativePath = decodeURIComponent(url.pathname).replace(/^\/+/, "");
  let filePath = resolve(root, relativePath || "index.html");

  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = resolve(filePath, "index.html");
  }

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404).end("Not found");
    return;
  }

  response.writeHead(200, {
    "Content-Type": contentTypes[extname(filePath)] ?? "application/octet-stream",
    "Cache-Control": "no-store",
  });
  createReadStream(filePath).pipe(response);
});

await new Promise((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
const address = server.address();
if (!address || typeof address === "string") {
  server.close();
  throw new Error("Não foi possível abrir o servidor local do Storybook.");
}

const baseURL = `http://127.0.0.1:${address.port}`;
const child = spawn(
  process.execPath,
  [
    "node_modules/@playwright/test/cli.js",
    "test",
    "tests/storybook-rh-ui-v3.spec.ts",
    "tests/storybook-public-shell-v3.spec.ts",
    "tests/storybook-home-v3.spec.ts",
    "tests/storybook-portals-v3.spec.ts",
    "tests/storybook-public-integrated-v3.spec.ts",
    "tests/storybook-admin-v3.spec.ts",
    "--project=functional",
    "--workers=1"
  ],
  {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PLAYWRIGHT_BASE_URL: baseURL,
      PLAYWRIGHT_EXTERNAL_SERVER: "1",
      STORYBOOK_BASE_URL: baseURL,
    },
    stdio: "inherit",
  }
);

const exitCode = await new Promise((resolveExit) => {
  child.once("exit", (code) => resolveExit(code ?? 1));
});
await new Promise((resolveClose) => server.close(resolveClose));
process.exit(exitCode);
