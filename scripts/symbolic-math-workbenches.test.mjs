import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, copyFileSync, mkdtempSync, rmSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const root = fileURLToPath(new URL("../", import.meta.url));
const pins =[
  {
    "path": "public/tools/samplinglab/app.js",
    "seedPath": "app.js",
    "seedManifest": "bd2b4998099f794e164a85cbf4147e6da667d19fa443b5f7484c5d60f5776edf",
    "bytes": 3451,
    "sha256": "1c336ef3aea65168adb99a583aa2c62a66be6e02be5ab40080a7b6c037692e05"
  },
  {
    "path": "public/tools/samplinglab/core.js",
    "seedPath": "core.js",
    "seedManifest": "bd2b4998099f794e164a85cbf4147e6da667d19fa443b5f7484c5d60f5776edf",
    "bytes": 3081,
    "sha256": "1deea1994668eeec928803d6089cdf0a44d2940d9569ce631e10cdd15aaf51fc"
  },
  {
    "path": "public/tools/samplinglab/index.html",
    "seedPath": "index.html",
    "seedManifest": "bd2b4998099f794e164a85cbf4147e6da667d19fa443b5f7484c5d60f5776edf",
    "bytes": 2587,
    "sha256": "dc4670a0468bc2713a823155f83590dcf915bb583c13e51223c12f91255ef103"
  },
  {
    "path": "public/tools/samplinglab/LICENSE",
    "seedPath": "LICENSE",
    "seedManifest": "bd2b4998099f794e164a85cbf4147e6da667d19fa443b5f7484c5d60f5776edf",
    "bytes": 1071,
    "sha256": "91abff771fb4cf894f0ba581ff97258526663c665f703c7dc557fb48e538b586"
  },
  {
    "path": "public/tools/samplinglab/README.md",
    "seedPath": "README.md",
    "seedManifest": "bd2b4998099f794e164a85cbf4147e6da667d19fa443b5f7484c5d60f5776edf",
    "bytes": 1559,
    "sha256": "030bbc5be4f7b0007ae78fe4f7d712efea080fa46aa9d497b0b0206e5fb3834c"
  },
  {
    "path": "public/tools/samplinglab/style.css",
    "seedPath": "style.css",
    "seedManifest": "bd2b4998099f794e164a85cbf4147e6da667d19fa443b5f7484c5d60f5776edf",
    "bytes": 1661,
    "sha256": "103a5ad328fae28330052954435610204d03b09444d3504fea95718cd8b4b6e8"
  },
  {
    "path": "scripts/fixtures/seedbank/samplinglab/test-cjs.fixture",
    "seedPath": "test.cjs",
    "seedManifest": "bd2b4998099f794e164a85cbf4147e6da667d19fa443b5f7484c5d60f5776edf",
    "bytes": 3009,
    "sha256": "a7e3de87473d547afe8d674fe07fe3e1f8a8fad563ad58415a41c916b73255e3"
  },
  {
    "path": "public/tools/mapprojection/app.js",
    "seedPath": "app.js",
    "seedManifest": "fef94956046a44cd3c9b39165911fa067d65bd2b8e4b3fbdc2ac98ef2dfaa554",
    "bytes": 3968,
    "sha256": "6e845a197820771f9b71d0f88a6a0acddb42377510d878e27715c6f8630bf1c3"
  },
  {
    "path": "public/tools/mapprojection/core.js",
    "seedPath": "core.js",
    "seedManifest": "fef94956046a44cd3c9b39165911fa067d65bd2b8e4b3fbdc2ac98ef2dfaa554",
    "bytes": 3670,
    "sha256": "f30f21d2b1a9e918bf93683f3b053497de564b50e1d1dd3fc00355067d1dc0f6"
  },
  {
    "path": "public/tools/mapprojection/index.html",
    "seedPath": "index.html",
    "seedManifest": "fef94956046a44cd3c9b39165911fa067d65bd2b8e4b3fbdc2ac98ef2dfaa554",
    "bytes": 2170,
    "sha256": "084912dee6b301e40b3623a0a27d8bcf4e08bf12f7dd6bfb8bf9ffeaecf1141e"
  },
  {
    "path": "public/tools/mapprojection/LICENSE",
    "seedPath": "LICENSE",
    "seedManifest": "fef94956046a44cd3c9b39165911fa067d65bd2b8e4b3fbdc2ac98ef2dfaa554",
    "bytes": 1071,
    "sha256": "91abff771fb4cf894f0ba581ff97258526663c665f703c7dc557fb48e538b586"
  },
  {
    "path": "public/tools/mapprojection/README.md",
    "seedPath": "README.md",
    "seedManifest": "fef94956046a44cd3c9b39165911fa067d65bd2b8e4b3fbdc2ac98ef2dfaa554",
    "bytes": 1706,
    "sha256": "682747590879a3997cf5d98f9ba1b5588ba3999b041c7ab60951a69f77ef5b5d"
  },
  {
    "path": "public/tools/mapprojection/style.css",
    "seedPath": "style.css",
    "seedManifest": "fef94956046a44cd3c9b39165911fa067d65bd2b8e4b3fbdc2ac98ef2dfaa554",
    "bytes": 1934,
    "sha256": "584fe5da2b22a9d53610aeacb97acd7fd9fbf8ef054a18bd56c7fb1f29595643"
  },
  {
    "path": "scripts/fixtures/seedbank/mapprojection/test-cjs.fixture",
    "seedPath": "test.cjs",
    "seedManifest": "fef94956046a44cd3c9b39165911fa067d65bd2b8e4b3fbdc2ac98ef2dfaa554",
    "bytes": 2677,
    "sha256": "3af8d1b568780531e07c162f04941ea67c81f567da62e3eeebf92cf5d4aa0df3"
  }
];
test("exact reviewed seed pins and standalone no-coupling boundary", () => {
  for (const f of pins) {
    const b = readFileSync(join(root, f.path));
    assert.equal(b.length, f.bytes);
    assert.equal(createHash("sha256").update(b).digest("hex"), f.sha256);
  }
  const shelf = readFileSync(join(root, "public/tools/index.html"), "utf8");
  for (const slug of ["samplinglab", "mapprojection"]) {
    assert.ok(shelf.includes('href="' + slug + '/index.html" target="_blank" rel="noopener noreferrer"'));
    const h = readFileSync(join(root, "public/tools", slug, "index.html"), "utf8");
    const app = readFileSync(join(root, "public/tools", slug, "app.js"), "utf8");
    assert.match(h, /connect-src 'none'/);
    assert.doesNotMatch(app, /\blocalStorage\b|\bpostMessage\s*\(|\bfetch\s*\(|\bAudioContext\b|\bMediaRecorder\b|\bgeolocation\b/);
  }
  const lobby = readFileSync(join(root, "src/components/lobby.tsx"), "utf8");
  assert.ok(lobby.includes("tools/index.html"));
  assert.match(lobby, /Optional math labs/);
  assert.doesNotMatch(shelf, /<script\b/);
});
for (const slug of ["samplinglab", "mapprojection"]) {
  test(slug + " exact standalone test suite", () => {
    const base = realpathSync(tmpdir());
    const dir = mkdtempSync(join(base, "proofarcade-seed-" + slug + "-"));
    try {
      for (const f of pins.filter((f) => f.path.includes("/" + slug + "/"))) {
        copyFileSync(join(root, f.path), join(dir, f.seedPath));
      }
      const env = { ...process.env };
      delete env.NODE_TEST_CONTEXT;
      const r = spawnSync(process.execPath, ["--test", "--test-reporter=spec", "test.cjs"], {
        cwd: dir, env, encoding: "utf8", timeout: 30000, windowsHide: true,
      });
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.match(r.stdout, /tests 4(?:\r?\n|$)/);
      assert.match(r.stdout, /pass 4(?:\r?\n|$)/);
      assert.match(r.stdout, /fail 0(?:\r?\n|$)/);
      console.log(r.stdout);
    } finally {
      const actual = realpathSync(dir);
      const rel = relative(base, actual);
      assert.ok(rel && !rel.startsWith("..") && !isAbsolute(rel) && rel.startsWith("proofarcade-seed-" + slug + "-"));
      rmSync(actual, { recursive: true, force: true });
    }
  });
}