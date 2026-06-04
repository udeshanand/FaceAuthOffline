import {isResizerAvailable} from 'react-native-vision-camera-resizer';
import {loadTensorflowModel} from 'react-native-fast-tflite';

import type {ModelRuntimeSummary} from '../../types/auth';

const antiSpoofModelAsset = require('../../assets/models/anti_spoof.tflite');

export function getModelRuntimeSummary(): ModelRuntimeSummary {
  const frameResizer = isResizerAvailable();

  return {
    tfliteRuntime: true,
    frameResizer,
    antiSpoofModel: false,
    label: frameResizer ? 'TFLite slot ready' : 'Resizer unavailable',
  };
}

export const INITIAL_MODEL_RUNTIME: ModelRuntimeSummary = {
  tfliteRuntime: true,
  frameResizer: false,
  antiSpoofModel: false,
  label: 'TFLite slot ready',
};

export async function loadAntiSpoofModelRuntime(): Promise<ModelRuntimeSummary> {
  const frameResizer = isResizerAvailable();

  try {
    const model = await loadTensorflowModel(antiSpoofModelAsset, []);

    return {
      tfliteRuntime: true,
      frameResizer,
      antiSpoofModel: true,
      label: 'Anti-spoof model loaded',
      model,
      inputShape: model.inputs.map(input => input.shape.join('x')).join(', '),
      outputShape: model.outputs.map(output => output.shape.join('x')).join(', '),
    };
  } catch (error) {
    return {
      tfliteRuntime: true,
      frameResizer,
      antiSpoofModel: false,
      label: 'Model load failed',
      error: error instanceof Error ? error.message : 'Unknown model error',
    };
  }
}
