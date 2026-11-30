import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const CATALOG_SHA256 = "393f54509cdd75d6a3235dc34c24946159735fb34a45b462ada1b266ba71027a";

function appRoot() {
  const candidates = [process.env.NE_OBRAZAVR_ROOT, "/tmp/batch1-work", process.cwd()].filter(Boolean);
  for (const root of candidates) {
    if (existsSync(resolve(root, "src/components/Header.jsx"))) return root;
  }
  throw new Error("batch 1 source not found; set NE_OBRAZAVR_ROOT");
}

const root = appRoot();
const header = readFileSync(resolve(root, "src/components/Header.jsx"), "utf8");
const css = readFileSync(resolve(root, "src/styles.css"), "utf8");
const catalog = readFileSync(resolve(root, "src/components/Catalog.jsx"));

test("кнопка называется «Полноэкранный режим» и «Обычный режим»", () => {
  assert.match(header, /fullscreen \? "Обычный режим" : "Полноэкранный режим"/);
  assert.match(header, /className="text-btn fullscreen-toggle"/);
  assert.match(header, /aria-pressed=\{fullscreen\}/);
  const button = header.slice(header.indexOf('className="text-btn fullscreen-toggle"'), header.indexOf("</button>"));
  assert.equal(button.includes("<svg"), false);
  assert.equal(button.includes("<img"), false);
});

test("полноэкранный режим запрашивается у document.documentElement", () => {
  const lines = header.split("\n").filter((line) => line.includes("requestFullscreen"));
  assert.ok(lines.length >= 1);
  for (const line of lines) {
    assert.match(line, /document\.documentElement\.requestFullscreen/);
  }
  assert.match(header, /document\.fullscreenElement === document\.documentElement/);
  assert.match(header, /await document\.exitFullscreen\(\)/);
});

test("кнопка скрыта при max-width: 800px", () => {
  assert.match(header, /const NARROW_VIEW = "\(max-width: 800px\)"/);
  assert.match(header, /!window\.matchMedia\(NARROW_VIEW\)\.matches/);
  assert.match(header, /\{offered \? \(/);
  const narrow = css.match(/@media \(max-width: 800px\) \{[^}]*\}/g) || [];
  assert.ok(narrow.length >= 1);
  for (const block of narrow) assert.equal(block.includes("fullscreen-toggle"), false);
});

test("компактная шапка задана под html:fullscreen", () => {
  assert.match(css, /html:fullscreen \.brand-bar \{[^}]*padding: 6px 16px 2px;/);
  assert.match(css, /html:fullscreen \.mark \{[^}]*width: 56px;[^}]*height: 56px;/);
  assert.match(css, /html:fullscreen \.wordmark-kicker \{[^}]*font-size: 0\.68rem;/);
  assert.match(css, /html:fullscreen \.wordmark-name \{[^}]*font-size: 1\.55rem;/);
  assert.match(css, /html:fullscreen \.header-wave \{[^}]*height: 24px;/);
  assert.match(css, /html:fullscreen \.btn\.is-hidden \{[^}]*display: none;/);
});

test("Catalog.jsx не меняет каталог ради полноэкранного режима", () => {
  const text = catalog.toString("utf8");
  assert.equal(createHash("sha256").update(catalog).digest("hex"), CATALOG_SHA256);
  assert.equal(text.includes("requestFullscreen"), false);
  assert.equal(text.includes("fullscreen"), false);
  assert.equal(text.includes("Полноэкранный режим"), false);
  assert.match(text, /Тренажёры/);
  assert.match(text, /Найти тренажёр/);
  assert.match(text, /className="grade-switch"/);
  assert.match(text, /className="train-title"/);
  assert.match(text, /to=\{`\/\$\{grade\.id\}\/\$\{topic\.id\}`\}/);
});
