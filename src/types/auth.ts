import type {TensorflowModel} from 'react-native-fast-tflite';

export type FaceSummary = {
  count: number;
  width: number;
  height: number;
  yaw: number;
  pitch: number;
  roll: number;
  leftEyeOpen?: number;
  rightEyeOpen?: number;
  smiling?: number;
};

export type LivenessSummary = {
  score: number;
  quality: boolean;
  stablePose: boolean;
  eyeSignal: boolean;
  naturalMotion: boolean;
  antiSpoofLiveProbability?: number;
  antiSpoofReady: boolean;
  frameStreamReady?: boolean;
  live: boolean;
  message: string;
};

export type AppScreen = 'home' | 'auth';
export type AuthMode = 'enroll' | 'verify';

export type AuthDecision = {
  status: 'idle' | 'success' | 'blocked';
  title: string;
  detail: string;
};

export type ModelRuntimeSummary = {
  tfliteRuntime: boolean;
  frameResizer: boolean;
  antiSpoofModel: boolean;
  label: string;
  model?: TensorflowModel;
  inputShape?: string;
  outputShape?: string;
  error?: string;
};
