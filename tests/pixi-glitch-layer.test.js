'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('all 9 localized shells load PixiJS 8 and PixiGlitchLayer before GlitchSystem', () => {
    const shells = [
        'index.html',
        'en/index.html',
        'ja/index.html',
        'es/index.html',
        'fr/index.html',
        'de/index.html',
        'pt/index.html',
        'zh/index.html',
        'zh-tw/index.html',
    ];
    for (const rel of shells) {
        const html = read(rel);
        const pixiIdx = html.indexOf('assets/js/vendor/pixi-8.19.0.min.js');
        const layerIdx = html.indexOf('assets/js/modules/PixiGlitchLayer.js');
        const glitchIdx = html.indexOf('assets/js/modules/GlitchSystem.js');
        assert.ok(pixiIdx >= 0, `${rel} missing pixi-8.19.0.min.js`);
        assert.ok(layerIdx > pixiIdx, `${rel} must load PixiGlitchLayer after PixiJS`);
        assert.ok(glitchIdx > layerIdx, `${rel} must load PixiGlitchLayer before GlitchSystem`);
    }
});

test('PixiGlitchLayer manages levels, bursts, screen state, and graceful no-PIXI degradation', () => {
    const ctx = {
        window: {},
        performance: { now: () => 1000 },
        matchMedia: () => ({ matches: false }),
        document: {
            getElementById: () => null,
        },
        console,
    };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(read('assets/js/modules/PixiGlitchLayer.js'), ctx);

    const layer = ctx.NevergradPixiGlitch;
    assert.ok(layer, 'NevergradPixiGlitch global should exist');
    assert.equal(layer.getState().initialized, false);
    assert.equal(layer.getState().active, false);

    layer.setScreenActive(true);
    layer.setLevel('BREAKING');
    layer.setRedVignette(true);
    layer.setDay5Noise(true);
    layer.pulseNoise(300);
    layer.pulseHeavy(900);
    layer.pulseDrug(500);
    layer.pulseTemperatureDrop(1500);
    layer.pulseCrossGlitch(550);
    layer.pulseFlash(180);

    const activeState = layer.getState();
    assert.equal(activeState.screenActive, true);
    assert.equal(activeState.level, 'BREAKING');
    assert.equal(activeState.redVignette, true);
    assert.equal(activeState.day5Noise, true);
    assert.equal(activeState.particlesActive, 0);
    assert.equal(activeState.initialized, false, 'should stay uninitialized when PIXI global is absent');

    layer.setScreenActive(false);
    assert.equal(layer.getState().screenActive, false);

    layer.reset();
    const resetState = layer.getState();
    assert.equal(resetState.level, 'NONE');
    assert.equal(resetState.redVignette, false);
    assert.equal(resetState.day5Noise, false);
    assert.equal(resetState.active, false);
});
