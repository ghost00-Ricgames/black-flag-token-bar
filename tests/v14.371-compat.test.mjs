import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const js = readFileSync("scripts/main.js", "utf8");
const html = readFileSync("templates/bar.html", "utf8");
const manifest = JSON.parse(readFileSync("module.json", "utf8"));

test("V14.371 duplicate document IDs and script macro security changes do not affect module", () => {
  assert.doesNotMatch(js, /\bkeepId\s*:/);
  assert.doesNotMatch(js, /\bMacro\s*\.|\bgame\.macros\b/);
  assert.doesNotMatch(js, /\bSetting\.update\s*\(/);
  assert.match(js, /game\.settings\.set\(MODULE_ID,\s*"pos"/);
});

test("Module uses V14 application and system-native condition APIs", () => {
  assert.match(js, /HandlebarsApplicationMixin\(ApplicationV2\)/);
  assert.match(js, /new DialogV2\(/);
  assert.match(js, /actor\.toggleStatusEffect\(id\)/);
  assert.match(js, /"exhaustion"/);
});

test("Condition buttons retain plain-text name tooltip and accessibility label", () => {
  assert.match(html, /data-tooltip="{{this\.label}}"/);
  assert.match(html, /data-tooltip-text="{{this\.label}}"/);
  assert.match(html, /aria-label="{{this\.label}}"/);
  assert.doesNotMatch(html, /title="{{this\.label}}"/);
});

test("Roll requests use Black Flag actor roll APIs and keep hidden targets out of player card", () => {
  for (const method of ["rollAbilitySave", "rollAbilityCheck", "rollSkill", "rollDeathSave"]) {
    assert.ok(js.includes("actor." + method + "("), "Missing roll API: " + method);
  }
  assert.match(js, /hidden\s*\|\|\s*type\s*===\s*"death"/);
  assert.match(js, /\{\s*rollMode:\s*"blindroll"\s*\}/);
});

test("Manifest maintains prior runtime verification and release pinning", () => {
  assert.equal(manifest.id, "black-flag-token-bar");
  assert.equal(manifest.version, "1.2.2");
  assert.equal(manifest.compatibility.minimum, "14");
  assert.equal(manifest.compatibility.verified, "14.370");
  assert.equal(manifest.relationships.systems[0].id, "black-flag");
  assert.equal(manifest.download, "https://github.com/ghost00-Ricgames/black-flag-token-bar/releases/download/v1.2.2/black-flag-token-bar.zip");
});
