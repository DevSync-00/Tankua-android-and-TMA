// Booking flow steps, matching the Mini App's FlowHeader (STEP n OF 5).
// Keep this module free of imports so Node tests can load it directly.

export const FLOW_STEPS = [
  { route: 'SelectTrip', label: 'Select trip' },
  { route: 'SelectPickupStation', label: 'Pickup station' },
  { route: 'SelectSeats', label: 'Choose seats' },
  { route: 'PassengerDetails', label: 'Passenger details' },
  { route: 'Payment', label: 'Review booking' },
];

export function flowStepFor(routeName) {
  const index = FLOW_STEPS.findIndex((step) => step.route === routeName);
  if (index === -1) return null;
  const total = FLOW_STEPS.length;
  return { index, number: index + 1, total, label: FLOW_STEPS[index].label, progress: (index + 1) / total };
}
