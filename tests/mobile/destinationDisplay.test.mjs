import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categoriesFromDestinations, placeLine, hasOwnPhoto, photoFirst } from '../../src/utils/destinationDisplay.js';

const PH = ['https://images.unsplash.com/stock-1', 'https://images.unsplash.com/stock-2'];

test('categories come from the data in the fixed browse order, with All in front', () => {
  const list = [{ category: 'religious' }, { category: 'nature' }, { category: 'Nature' }, { category: 'other' }, { category: '' }];
  assert.deepEqual(categoriesFromDestinations(list), [
    { value: 'all', label: 'All' },
    { value: 'nature', label: 'Nature' },
    { value: 'religious', label: 'Religious' },
  ]);
});

test('categories are capped', () => {
  const list = ['nature', 'religious', 'historical', 'cultural'].map((category) => ({ category }));
  assert.equal(categoriesFromDestinations(list, 2).length, 3);
});

test('place line skips a city that repeats the name', () => {
  assert.equal(placeLine({ name: 'Wenchi', city: 'Wenchi', region: 'Oromia' }), 'Oromia');
  assert.equal(placeLine({ name: 'Gurage', city: 'gurage' }), null);
  assert.equal(placeLine({ name: 'Suba Menagesha Forest', city: 'Sebeta', region: 'Oromia' }), 'Sebeta, Oromia');
  assert.equal(placeLine({ name: 'Harar Jugol', city: 'Harar', region: 'Harar' }), 'Harar');
});

test('a destination has its own photo only when an image is not a placeholder', () => {
  assert.equal(hasOwnPhoto({ images: ['https://cdn.example/real.jpg'] }, PH), true);
  assert.equal(hasOwnPhoto({ images: [PH[0]] }, PH), false);
  assert.equal(hasOwnPhoto({ images: [] }, PH), false);
  assert.equal(hasOwnPhoto(null, PH), false);
});

test('photo-first keeps order within each group', () => {
  const a = { id: 'a', images: [PH[1]] };
  const b = { id: 'b', images: ['real-b'] };
  const c = { id: 'c', images: ['real-c'] };
  assert.deepEqual(photoFirst([a, b, c], PH).map((d) => d.id), ['b', 'c', 'a']);
});
