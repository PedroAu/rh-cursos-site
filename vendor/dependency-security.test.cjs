/* eslint-disable @typescript-eslint/no-require-imports -- These regressions intentionally exercise installed CommonJS library APIs, including the API consumed by OpenNext. */
'use strict';

// GHSA-vfj7-8cjw-p6xm regression: exercise the installed library after postinstall.
// Original source/patch: micromatch/braces PR #72, commit
// 28d440b5dd449dbf1fe6f3506cf94ecca4d02660. Version remains 3.0.3;
// npm audit correctly retains the advisory because it cannot inspect the patch.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const vm = require('node:vm');
const braces = require('braces');
const micromatch = require('micromatch');
const fg = require('fast-glob');

const nest = (depth, left, right) => left.repeat(depth) + 'x' + right.repeat(depth);
const astWithDepth = depth => {
  let node = { type: 'text', value: 'x' };
  for (let i = 0; i < depth; i++) node = { type: 'brace', nodes: [node] };
  return { type: 'root', nodes: [node] };
};

for (const [left, right] of [['{', '}'], ['(', ')']]) {
  for (const method of ['parse', 'compile', 'expand', 'stringify']) {
    test(`${method}: accepts 100 ${left} nesting levels`, () => {
      assert.doesNotThrow(() => braces[method](nest(100, left, right)));
    });
    test(`${method}: rejects level 101 before recursive traversal`, () => {
      assert.throws(() => braces[method](nest(101, left, right)), /exceeds max depth/);
    });
    test(`${method}: blocks original 4,000-level denial-of-service pattern`, () => {
      assert.throws(() => braces[method](nest(4000, left, right)), /exceeds max depth/);
    });
    test(`${method}: caller cannot disable hard cap with maxDepth`, () => {
      for (const maxDepth of [10000, Infinity, NaN]) {
        assert.throws(() => braces[method](nest(101, left, right), { maxDepth }), /exceeds max depth/);
      }
      assert.throws(() => braces[method](nest(2, left, right), { maxDepth: 1.5 }), /exceeds max depth/);
    });
  }
}

for (const method of ['compile', 'expand', 'stringify']) {
  test(`${method}: rejects directly supplied deep AST`, () => {
    assert.throws(() => braces[method](astWithDepth(101)), /exceeds max depth/);
  });
  test(`${method}: rejects cyclic child AST within bounded traversal`, () => {
    const ast = { type: 'root', nodes: [] };
    ast.nodes.push(ast);
    assert.throws(
      () => vm.runInNewContext('braces[method](ast)', { braces, method, ast }, { timeout: 500 }),
      /exceeds max depth/
    );
  });
}

test('expand: rejects cyclic parent chain without hanging', () => {
  const ast = { type: 'paren', nodes: [{ type: 'text', value: 'x' }] };
  ast.parent = ast;
  assert.throws(
    () => vm.runInNewContext('braces.expand(ast)', { braces, ast }, { timeout: 500 }),
    /parent chain contains a cycle/
  );
});

test('expand: rejects multiple-node parent cycle without hanging', () => {
  const ast = { type: 'paren', nodes: [{ type: 'text', value: 'x' }] };
  const parent = { type: 'paren', parent: ast };
  ast.parent = parent;
  assert.throws(
    () => vm.runInNewContext('braces.expand(ast)', { braces, ast }, { timeout: 500 }),
    /parent chain contains a cycle/
  );
});

test('compatibility: ordinary brace expansion, ranges and parentheses', () => {
  assert.deepEqual(braces.expand('src/{a,b}/{1..3}.ts'), [
    'src/a/1.ts', 'src/a/2.ts', 'src/a/3.ts', 'src/b/1.ts', 'src/b/2.ts', 'src/b/3.ts'
  ]);
  assert.equal(braces.compile('a/{b,c}/d'), 'a/(b|c)/d');
  assert.deepEqual(braces.expand('({a,b})'), ['(a)', '(b)']);
  assert.equal(braces.stringify('{{a,b},c}', { escapeInvalid: true }), '{{a,b},c}');
  assert.deepEqual(micromatch(['a.ts', 'b.tsx', 'c.js'], '*.{ts,tsx}'), ['a.ts', 'b.tsx']);
});

test('compatibility: fast-glob still finds Tailwind source patterns', () => {
  const files = fg.sync('src/**/*.{js,ts,jsx,tsx}', { onlyFiles: true });
  assert.ok(files.includes('src/lib/security-headers.ts'));
});

test('minifier: OpenNext supported v10 API works with fixed glob', async () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { createRequire } = require('node:module');
  const adapterRequire = createRequire(require.resolve('@opennextjs/aws/minimize-js.js'));
  const { minify } = adapterRequire('@node-minify/core');
  const { terser } = adapterRequire('@node-minify/terser');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rh-minify-test-'));
  try {
    const input = path.join(dir, 'input.js');
    const output = path.join(dir, 'output.js');
    fs.writeFileSync(input, 'globalThis.rhMinifierProbe = function (value) { return value * 2; };');
    await minify({ compressor: terser, input, output });
    const context = {};
    vm.runInNewContext(fs.readFileSync(output, 'utf8'), context);
    assert.equal(context.rhMinifierProbe(21), 42);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function evaluatedNextConfig(environment) {
  const fs = require('node:fs');
  const path = require('node:path');
  // Evaluate the real config with inert integrations: this covers both bundler
  // conditions without starting workerd or enabling a remote Sentry uploader.
  const source = fs.readFileSync(path.join(process.cwd(), 'next.config.mjs'), 'utf8')
    .replace(/^import .*;\r?$/gm, '')
    .replace('export default', 'globalThis.testConfig =');
  let sentryWrapped = false;
  const context = {
    path, process: { env: environment, cwd: () => process.cwd() },
    initOpenNextCloudflareForDev: () => {},
    bundleAnalyzer: () => config => config,
    withSentryConfig: config => { sentryWrapped = true; return config; }
  };
  vm.runInNewContext(source, context);
  return { config: context.testConfig, sentryWrapped };
}

test('Webpack without Sentry: aliases the SDK to the existing stub and preserves other aliases', () => {
  const path = require('node:path');
  const { config, sentryWrapped } = evaluatedNextConfig({});
  const webpackConfig = { resolve: { alias: { existing: '/existing.js' } } };
  assert.equal(config.webpack(webpackConfig), webpackConfig);
  assert.equal(webpackConfig.resolve.alias.existing, '/existing.js');
  assert.equal(webpackConfig.resolve.alias['@sentry/nextjs'], path.join(process.cwd(), 'sentry-noop.ts'));
  assert.equal(config.turbopack.resolveAlias['@sentry/nextjs'], './sentry-noop.ts');
  assert.equal(sentryWrapped, false);
});

test('Webpack with Sentry configured: leaves the real SDK and build instrumentation enabled', () => {
  for (const environment of [
    { NEXT_PUBLIC_SENTRY_DSN: 'https://fixture@example.invalid/1' },
    { SENTRY_AUTH_TOKEN: 'synthetic-config-only' }
  ]) {
    const { config, sentryWrapped } = evaluatedNextConfig(environment);
    const aliases = { existing: '/existing.js' };
    const webpackConfig = { resolve: { alias: aliases } };
    assert.equal(config.webpack(webpackConfig), webpackConfig);
    assert.equal(webpackConfig.resolve.alias, aliases);
    assert.equal(webpackConfig.resolve.alias['@sentry/nextjs'], undefined);
    assert.equal(config.turbopack.resolveAlias, undefined);
    assert.equal(sentryWrapped, true);
  }
});

async function manifestLoaderFromAdapter(previewProps) {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { pathToFileURL } = require('node:url');
  const entry = require.resolve('@opennextjs/cloudflare');
  const plugin = path.join(path.dirname(entry), '../cli/build/patches/plugins/load-manifest.js');
  const { inlineLoadManifest } = await import(pathToFileURL(plugin).href);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rh-preview-manifest-'));
  try {
    const manifestDir = path.join(dir, 'output/server-functions/default/.next/server');
    fs.mkdirSync(manifestDir, { recursive: true });
    if (previewProps) fs.writeFileSync(path.join(manifestDir, 'preview-props.json'), JSON.stringify(previewProps));
    const patches = inlineLoadManifest({ updateContent: (_name, patches) => patches }, {
      outputDir: path.join(dir, 'output'), monorepoRoot: dir, appBuildOutputPath: dir
    });
    // Run the installed adapter's actual callback and AST transformer.
    const contents = await patches[0].callback({ contents: [
      // Same shape as the transpiled Next.js read that the adapter rewrites.
      'function loadManifest(path, shouldCache) { return JSON.parse((0, _fs.readFileSync)(path, "utf8")); }',
      'function evalManifest(path, shouldCache) { throw new Error("original eval loader"); }'
    ].join('\n') });
    const context = { process: { env: { NEXT_BUILD_ID: 'synthetic-build' } } };
    vm.runInNewContext(contents, context);
    return context.loadManifest;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('Workers Next 16.4: inlines mandatory preview props with original build values', async () => {
  const props = {
    previewModeId: 'synthetic-preview-id',
    previewModeSigningKey: 'synthetic-signing-key',
    previewModeEncryptionKey: 'synthetic-encryption-key'
  };
  const loadManifest = await manifestLoaderFromAdapter(props);
  assert.deepEqual(JSON.parse(JSON.stringify(loadManifest('/.next/server/preview-props.json'))), props);
  assert.throws(() => loadManifest('/.next/server/unknown-required-file.json'), /Unexpected loadManifest/);
});

test('Workers Next 16.4: missing mandatory preview props remains an error', async () => {
  const loadManifest = await manifestLoaderFromAdapter();
  assert.throws(() => loadManifest('/.next/server/preview-props.json'), /Unexpected loadManifest/);
});
