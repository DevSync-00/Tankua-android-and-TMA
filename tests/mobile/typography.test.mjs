import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tmaFontStyle } from '../../src/components/tma/typography.js';

test('bold text becomes Manrope ExtraBold without fontWeight', () => {
  assert.deepEqual(tmaFontStyle({ fontSize: 15, fontWeight: '800', color: '#000' }), { fontSize: 15, fontFamily: 'Manrope_800ExtraBold', color: '#000' });
  assert.equal(tmaFontStyle({ fontSize: 13, fontWeight: 'bold' }).fontFamily, 'Manrope_700Bold');
  assert.equal(tmaFontStyle({ fontSize: 13, fontWeight: '700' }).fontFamily, 'Manrope_700Bold');
  assert.equal(tmaFontStyle({ fontSize: 13, fontWeight: '900' }).fontFamily, 'Manrope_800ExtraBold');
});

test('regular and medium text becomes DM Sans', () => {
  assert.equal(tmaFontStyle({ fontSize: 13 }).fontFamily, 'DMSans_400Regular');
  assert.equal(tmaFontStyle({ fontSize: 13, fontWeight: '500' }).fontFamily, 'DMSans_500Medium');
  assert.equal(tmaFontStyle({ fontSize: 13, fontWeight: '600' }).fontFamily, 'DMSans_600SemiBold');
  assert.equal(tmaFontStyle({ fontSize: 13, fontWeight: 600 }).fontFamily, 'DMSans_600SemiBold');
});

test('leaves non-text styles and explicit families alone', () => {
  const box = { padding: 4, backgroundColor: '#fff' };
  assert.deepEqual(tmaFontStyle(box), box);
  assert.deepEqual(tmaFontStyle({ fontSize: 11, fontFamily: 'monospace', fontWeight: '700' }), { fontSize: 11, fontFamily: 'monospace', fontWeight: '700' });
});
