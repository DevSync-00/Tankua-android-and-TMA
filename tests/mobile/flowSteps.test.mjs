import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLOW_STEPS, flowStepFor } from '../../src/components/tma/flowSteps.js';

test('booking flow follows the Mini App steps', () => {
  assert.deepEqual(FLOW_STEPS.map((s) => s.route), ['SelectTrip', 'SelectPickupStation', 'SelectSeats', 'PassengerDetails', 'Payment']);
  assert.deepEqual(FLOW_STEPS.map((s) => s.label), ['Select trip', 'Pickup station', 'Choose seats', 'Passenger details', 'Review booking']);
});

test('payment resumed from Trips is step 5 of 5', () => {
  assert.deepEqual(flowStepFor('Payment'), { index: 4, number: 5, total: 5, label: 'Review booking', progress: 1 });
});

test('first step progress and non-flow routes', () => {
  assert.equal(flowStepFor('SelectTrip').progress, 0.2);
  assert.equal(flowStepFor('Confirmation'), null);
});
