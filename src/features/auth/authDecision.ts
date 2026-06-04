export function getGateMessage(
  count: number,
  live: boolean,
  qualityScore: number,
) {
  if (count === 0) {
    return 'Place one face inside the guide.';
  }

  if (count > 1) {
    return 'Only one face can be used for offline authentication.';
  }

  if (!live) {
    return 'Passive liveness confidence is still below the required level.';
  }

  if (qualityScore < 70) {
    return 'Improve lighting, face size, and camera angle before continuing.';
  }

  return 'Ready.';
}
