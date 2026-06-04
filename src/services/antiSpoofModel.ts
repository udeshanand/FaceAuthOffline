import type {TensorflowModel} from 'react-native-fast-tflite';

export type AntiSpoofInputSpec = {
  width: number;
  height: number;
  channels: 3;
  dataType: 'uint8' | 'float32';
};

export type AntiSpoofResult = {
  liveProbability: number;
  spoofProbability: number;
  source: 'tflite' | 'passive-fallback';
};

export const ANTI_SPOOF_INPUT_SPEC: AntiSpoofInputSpec = {
  width: 128,
  height: 128,
  channels: 3,
  dataType: 'float32',
};

export function parseAntiSpoofOutput(
  output: unknown,
  fallbackProbability: number,
): AntiSpoofResult {
  const spoofProbability = readFirstNumber(output);
  const liveProbability =
    spoofProbability == null ? fallbackProbability : 1 - spoofProbability;
  const normalizedLiveProbability = clamp(liveProbability, 0, 1);

  return {
    liveProbability: normalizedLiveProbability,
    spoofProbability: 1 - normalizedLiveProbability,
    source: spoofProbability == null ? 'passive-fallback' : 'tflite',
  };
}

export function hasUsableAntiSpoofModel(
  model: TensorflowModel | undefined,
): model is TensorflowModel {
  return model != null && model.inputs.length > 0 && model.outputs.length > 0;
}

function readFirstNumber(output: unknown) {
  if (typeof output === 'number') {
    return output;
  }

  if (Array.isArray(output) && typeof output[0] === 'number') {
    return output[0];
  }

  if (output instanceof ArrayBuffer) {
    const values = new Float32Array(output);
    return values.length > 0 ? values[0] : undefined;
  }

  if (isNumericArrayBufferView(output)) {
    return output.length > 0 ? output[0] : undefined;
  }

  return undefined;
}

function isNumericArrayBufferView(
  output: unknown,
): output is
  | Float32Array
  | Float64Array
  | Int8Array
  | Int16Array
  | Int32Array
  | Uint8Array
  | Uint16Array
  | Uint32Array {
  return (
    output instanceof Float32Array ||
    output instanceof Float64Array ||
    output instanceof Int8Array ||
    output instanceof Int16Array ||
    output instanceof Int32Array ||
    output instanceof Uint8Array ||
    output instanceof Uint16Array ||
    output instanceof Uint32Array
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
