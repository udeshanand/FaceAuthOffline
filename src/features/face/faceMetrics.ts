import type {Face} from 'react-native-vision-camera-face-detector';

import type {FaceSummary} from '../../types/auth';
import {clamp} from '../../utils/math';

export const EMPTY_FACE_SUMMARY: FaceSummary = {
  count: 0,
  width: 0,
  height: 0,
  yaw: 0,
  pitch: 0,
  roll: 0,
};

export function summarizeFaces(faces: Face[]): FaceSummary {
  const firstFace = faces[0];

  return {
    count: faces.length,
    width: firstFace?.bounds.width ?? 0,
    height: firstFace?.bounds.height ?? 0,
    yaw: firstFace?.yawAngle ?? 0,
    pitch: firstFace?.pitchAngle ?? 0,
    roll: firstFace?.rollAngle ?? 0,
    leftEyeOpen: firstFace?.leftEyeOpenProbability,
    rightEyeOpen: firstFace?.rightEyeOpenProbability,
    smiling: firstFace?.smilingProbability,
  };
}

export function calculateQualityScore(summary: FaceSummary) {
  if (summary.count !== 1) {
    return 0;
  }

  const sizeScore = clamp((summary.width - 120) / 1.8, 0, 35);
  const yawScore = clamp(25 - Math.abs(summary.yaw) * 1.1, 0, 25);
  const pitchScore = clamp(18 - Math.abs(summary.pitch) * 0.9, 0, 18);
  const rollScore = clamp(12 - Math.abs(summary.roll) * 0.8, 0, 12);
  const eyeScore =
    typeof summary.leftEyeOpen === 'number' &&
    typeof summary.rightEyeOpen === 'number'
      ? clamp(((summary.leftEyeOpen + summary.rightEyeOpen) / 2) * 10, 0, 10)
      : 5;

  return Math.round(sizeScore + yawScore + pitchScore + rollScore + eyeScore);
}

export function formatProbability(value?: number) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '--';
  }

  return `${Math.round(value * 100)}%`;
}
