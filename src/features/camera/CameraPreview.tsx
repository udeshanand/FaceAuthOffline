import {memo} from 'react';
import {StyleSheet} from 'react-native';
import type {
  CameraDevice,
  CameraOutput,
  CameraPosition,
} from 'react-native-vision-camera';
import {Camera} from 'react-native-vision-camera';
import {
  type Face,
  useFaceDetectorOutput,
} from 'react-native-vision-camera-face-detector';

type CameraPreviewProps = {
  cameraPosition: CameraPosition;
  device: CameraDevice;
  outputs?: CameraOutput[];
  onFacesDetected: (faces: Face[]) => void;
  onError: (error: Error) => void;
};

export const CameraPreview = memo(function CameraPreview({
  cameraPosition,
  device,
  outputs,
  onFacesDetected,
  onError,
}: CameraPreviewProps) {
  const faceDetectorOutput = useFaceDetectorOutput({
    cameraFacing: cameraPosition,
    performanceMode: 'fast',
    runClassifications: true,
    runLandmarks: true,
    minFaceSize: 0.15,
    outputResolution: 'preview',
    onFacesDetected,
    onError,
  });

  return (
    <Camera
      style={StyleSheet.absoluteFill}
      device={device}
      outputs={[faceDetectorOutput, ...(outputs ?? [])]}
      isActive
      implementationMode="compatible"
      resizeMode="cover"
      onError={onError}
    />
  );
});
