/** Geometry from 104:666 / 104:708; motion implements the approved iOS-style wheel interaction. */
export const timeWheel = {
  rowHeight: 38,
  visibleRows: 5,
  slotCount: 7,
  itemHeight: 42,
  fontSize: 28,
  inactiveScale: 21 / 28,
  selectionHeight: 46,
  selectionRadius: 14,
  activationOffset: 4,
  horizontalFailOffset: 10,
  maxVelocity: 1800,
  deceleration: 0.995,
  snapDuration: 160,
  snapEasing: [0.2, 0, 0, 1],
} as const;

export const timeWheelSlots = Array.from({ length: timeWheel.slotCount }, (_, slot) => slot);
