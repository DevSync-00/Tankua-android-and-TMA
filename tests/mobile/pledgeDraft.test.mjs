import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seatLimit, draftProblem, draftUnchanged } from '../../src/utils/pledgeDraft.js';

test('a pledge is capped at 8 seats, or the trip size if smaller, and is at least 1', () => {
  assert.equal(seatLimit({ max_seats: 20 }), 8);
  assert.equal(seatLimit({ max_seats: 3 }), 3);
  assert.equal(seatLimit({}), 8);
  assert.equal(seatLimit({ max_seats: 0 }), 1);
  assert.equal(seatLimit({ max_seats: -2 }), 1);
});

const stop = { id: 's1', isAddress: false };
const home = { id: 's2', isAddress: true };

test('no pickup points means nothing to choose', () => {
  assert.equal(draftProblem({ pickupStationId: null, pickupAddress: '' }, []), null);
});

test('a pickup point has to be chosen when the trip offers some', () => {
  assert.equal(draftProblem({ pickupStationId: null, pickupAddress: '' }, [stop, home]), 'Choose a pickup point');
  assert.equal(draftProblem({ pickupStationId: 'gone', pickupAddress: '' }, [stop]), 'Choose a pickup point');
  assert.equal(draftProblem({ pickupStationId: 's1', pickupAddress: '' }, [stop, home]), null);
});

test('an address pickup needs an address of at least 5 characters', () => {
  assert.equal(draftProblem({ pickupStationId: 's2', pickupAddress: '' }, [home]), 'Enter your pickup address');
  assert.equal(draftProblem({ pickupStationId: 's2', pickupAddress: '  Bol ' }, [home]), 'Enter your pickup address');
  assert.equal(draftProblem({ pickupStationId: 's2', pickupAddress: 'Bole, near Edna Mall' }, [home]), null);
});

test('a draft is unchanged only when a pledge is saved and nothing differs', () => {
  const saved = { seats: 2, pickupStationId: 's1', pickupAddress: '' };
  assert.equal(draftUnchanged(undefined, { seats: 1, pickupStationId: null, pickupAddress: '' }), false);
  assert.equal(draftUnchanged(saved, { seats: 2, pickupStationId: 's1', pickupAddress: '' }), true);
  assert.equal(draftUnchanged(saved, { seats: 3, pickupStationId: 's1', pickupAddress: '' }), false);
  assert.equal(draftUnchanged(saved, { seats: 2, pickupStationId: 's2', pickupAddress: '' }), false);
  assert.equal(draftUnchanged({ ...saved, pickupAddress: null }, { seats: 2, pickupStationId: 's1', pickupAddress: '' }), true);
  assert.equal(draftUnchanged({ ...saved, pickupAddress: 'Bole' }, { seats: 2, pickupStationId: 's1', pickupAddress: ' Bole ' }), true);
});
