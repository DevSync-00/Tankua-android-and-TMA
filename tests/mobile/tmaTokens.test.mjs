import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TMA } from '../../src/config/tmaTokens.js';

const css = readFileSync(new URL('../../telegram-mini-app/app/globals.css', import.meta.url), 'utf8');
const root = css.match(/:root\s*\{([\s\S]*?)\}/)[1];
const cssVar = (name) => root.match(new RegExp(`--${name}:\s*([^;]+);`))[1].trim().toLowerCase();

test('palette matches TMA :root', () => {
  const pairs = {
    gold: 'gold', 'gold-dark': 'goldDark', navy: 'navy', coral: 'coral', paper: 'paper',
    white: 'white', muted: 'muted', line: 'line', green: 'green', blue: 'blue',
  };
  for (const [cssName, key] of Object.entries(pairs)) {
    assert.equal(TMA.colors[key].toLowerCase(), cssVar(cssName), `--${cssName}`);
  }
});
