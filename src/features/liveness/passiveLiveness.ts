import type {FaceSummary, LivenessSummary} from '../../types/auth';
import {clamp} from '../../utils/math';
import {calculateQualityScore} from '../face/faceMetrics';

export type PassiveLivenessTracker = {
  previousYaw: number;
  previousPitch: number;
  previousRoll: number;
  motionSamples: number;
  steadySamples: number;
};

export const INITIAL_LIVENESS: LivenessSummary = {
  score: 0,
  quality: false,
  stablePose: false,
  eyeSignal: false,
  naturalMotion: false,
  antiSpoofReady: false,
  live: false,
  message: 'Passive liveness will start when one face is visible.',
};

export const INITIAL_LIVENESS_TRACKER: PassiveLivenessTracker = {
  previousYaw: 0,
  previousPitch: 0,
  previousRoll: 0,
  motionSamples: 0,
  steadySamples: 0,
};

export function resetPassiveLiveness(
  message = INITIAL_LIVENESS.message,
): LivenessSummary {
  return {
    ...INITIAL_LIVENESS,
    message,
  };
}

export function updatePassiveLiveness(
  summary: FaceSummary,
  tracker: PassiveLivenessTracker,
  antiSpoofLiveProbability?: number,
): LivenessSummary {
  if (summary.count !== 1) {
    return resetPassiveLiveness(
      summary.count > 1
        ? 'Only one face can be checked at a time.'
        : INITIAL_LIVENESS.message,
    );
  }

  const movement =
    Math.abs(summary.yaw - tracker.previousYaw) +
    Math.abs(summary.pitch - tracker.previousPitch) +
    Math.abs(summary.roll - tracker.previousRoll);

  if (movement > 0.4 && movement < 12) {
    tracker.motionSamples += 1;
  }

  if (movement < 8) {
    tracker.steadySamples += 1;
  }

  tracker.previousYaw = summary.yaw;
  tracker.previousPitch = summary.pitch;
  tracker.previousRoll = summary.roll;

  const passiveQualityScore = calculateQualityScore(summary);
  const quality = passiveQualityScore >= 70;
  const stablePose =
    Math.abs(summary.yaw) <= 18 &&
    Math.abs(summary.pitch) <= 18 &&
    Math.abs(summary.roll) <= 14;
  const eyeSignal =
    typeof summary.leftEyeOpen === 'number' &&
    typeof summary.rightEyeOpen === 'number' &&
    summary.leftEyeOpen > 0.35 &&
    summary.rightEyeOpen > 0.35;
  const naturalMotion = tracker.motionSamples >= 2 && tracker.steadySamples >= 2;

  const score =
    (quality ? 38 : clamp(passiveQualityScore * 0.38, 0, 38)) +
    (stablePose ? 22 : 0) +
    (eyeSignal ? 18 : 0) +
    (naturalMotion ? 22 : Math.min(tracker.motionSamples * 6, 16));
  const roundedScore = Math.round(clamp(score, 0, 100));
  const antiSpoofReady = typeof antiSpoofLiveProbability === 'number';
  const antiSpoofPass =
    !antiSpoofReady || antiSpoofLiveProbability >= 0.65;
  const live =
    roundedScore >= 72 && quality && stablePose && eyeSignal && antiSpoofPass;

  return {
    score: roundedScore,
    quality,
    stablePose,
    eyeSignal,
    naturalMotion,
    antiSpoofLiveProbability,
    antiSpoofReady,
    live,
    message: getLivenessMessage(
      live,
      quality,
      stablePose,
      eyeSignal,
      naturalMotion,
      antiSpoofLiveProbability,
    ),
  };
}

function getLivenessMessage(
  live: boolean,
  quality: boolean,
  stablePose: boolean,
  eyeSignal: boolean,
  naturalMotion: boolean,
  antiSpoofLiveProbability?: number,
) {
  if (live) {
    return 'Live presence detected automatically.';
  }

  if (
    typeof antiSpoofLiveProbability === 'number' &&
    antiSpoofLiveProbability < 0.65
  ) {
    return 'Anti-spoof model sees possible presentation attack.';
  }

  return getPassiveLivenessMessage(quality, stablePose, eyeSignal, naturalMotion);
}

export function getPassiveLivenessMessage(
  quality: boolean,
  stablePose: boolean,
  eyeSignal: boolean,
  naturalMotion: boolean,
) {
  if (!quality) {
    return 'Improving face clarity before making a decision.';
  }

  if (!stablePose) {
    return 'Waiting for a stable front-facing view.';
  }

  if (!eyeSignal) {
    return 'Checking visible facial landmarks.';
  }

  if (!naturalMotion) {
    return 'Collecting natural motion across frames.';
  }

  return 'Analyzing live presence.';
}
