'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

test('GameEngine preserves zh-tw vs zh and sets BCP-47 documentElement.lang', () => {
  const src = fs.readFileSync(path.join(ROOT, 'assets/js/modules/GameEngine.js'), 'utf8');
  assert.ok(
    /\/\^zh-\(\?:tw\|hk\|mo\|hant\)\\b\/\.test\(rawLang\)/.test(src),
    'GameEngine init must recognize zh-tw/hk/mo/hant before slicing to 2 chars'
  );
  assert.ok(
    src.includes("this.i18n.currentLang === 'zh-tw'"),
    'GameEngine _applyUILocale must preserve zh-TW on documentElement.lang'
  );
  assert.ok(
    src.includes("this.i18n.currentLang === 'zh'") && src.includes("'zh-CN'"),
    'GameEngine _applyUILocale must preserve zh-CN on documentElement.lang'
  );
});

test('runtime glitch, meta-horror, and causality helpers never truncate zh-TW to zh', () => {
  const files = [
    'assets/js/modules/GlitchSystem.js',
    'assets/js/modules/GlitchSystemAdvanced.fxfix-mirror.js',
    'assets/js/modules/GlitchSystemAdvanced.fxfix-sign.js',
    'assets/js/modules/GlitchSystemAdvanced.js',
    'assets/js/modules/MetaHorrorSystem.js',
    'assets/js/scenario/causality_i18n_overlays.js',
  ];
  for (const rel of files) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.match(src, /zh-\(\?:tw\|hk\|mo\|hant\)/, `${rel} must distinguish zh-tw before 2-char slice`);
  }

  // Execute causality_i18n_overlays.js in VM with zh-TW and zh-CN
  const overlaySrc = fs.readFileSync(path.join(ROOT, 'assets/js/scenario/causality_i18n_overlays.js'), 'utf8');
  const seen = [];
  const doc = { documentElement: { lang: 'zh-TW' }, readyState: 'loading', addEventListener() {} };
  const sandbox = {
    window: {},
    document: doc,
    setTimeout: () => {},
    I18nManager: function I18nManager() {},
  };
  sandbox.I18nManager.prototype = { loadDay: async () => true, loadAll: async () => true };
  vm.runInNewContext(overlaySrc, sandbox);
  const mgrTw = { texts: { day1: { test_scene: { text: 'orig' } } } };
  sandbox.window.NEVERGRAD_CAUSALITY_PATCH = sandbox.window.NEVERGRAD_CAUSALITY_PATCH;
  // Extract lang() directly to verify zh-TW -> 'zh-tw' and zh-CN -> 'zh'
  const fnMatch = overlaySrc.match(/function lang\(\)\s*\{[\s\S]*?\n\s*\}/);
  assert.ok(fnMatch);
  const res = vm.runInNewContext(
    `const document = ${JSON.stringify(doc)}; ${fnMatch[0]} globalThis.__r = [lang(), (document.documentElement.lang='zh-CN', lang()), (document.documentElement.lang='zh-tw', lang())];`,
    {}
  );
  assert.deepEqual([...res], ['zh-tw', 'zh', 'zh-tw']);
});
