'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  hasContentDifference,
  normalizeLineEndings,
  parseScenarioFileName,
  sortScenarioFiles,
  loadSpeakerMetadata,
} = require('../scripts/sync-scenario-md-dialogue.js');

test('scenario sync treats Windows and Unix line endings as identical content', () => {
  const windows = 'heading\r\n\r\nbody\r\n';
  const unix = 'heading\n\nbody\n';

  assert.equal(normalizeLineEndings(windows), unix);
  assert.equal(hasContentDifference(windows, unix), false);
});

test('scenario sync still detects actual content changes', () => {
  assert.equal(hasContentDifference('before\r\n', 'after\n'), true);
});

test('scenario sync parses and sorts split scenario files such as day2_4_night_b.js', () => {
  const parsed = parseScenarioFileName('day2_4_night_b.js');
  assert.deepEqual(parsed, {
    day: 2,
    order: 4,
    slot: 'night',
    part: 'b',
    json: 'day2_night.json',
  });
  const sorted = ['day2_4_night_b.js', 'day3_1_morning.js', 'day2_4_night.js'].sort(sortScenarioFiles);
  assert.deepEqual(sorted, ['day2_4_night.js', 'day2_4_night_b.js', 'day3_1_morning.js']);
});

test('scenario sync loads speakers_overlays.js metadata', () => {
  const { scenarioSpeakers } = loadSpeakerMetadata();
  assert.equal(scenarioSpeakers.day1_eunsu_11_honest, 'me');
  assert.equal(scenarioSpeakers.day4_lunch_nurse_ask_name_2, 'riin');
});
