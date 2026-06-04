import {Pressable, StatusBar, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {
  CameraDevice,
  CameraOutput,
  CameraPosition,
} from 'react-native-vision-camera';
import {useFrameOutput} from 'react-native-vision-camera';
import type {Face} from 'react-native-vision-camera-face-detector';

import {ANTI_SPOOF_MODEL_FILE} from '../../constants/models';
import type {
  AuthDecision,
  AuthMode,
  FaceSummary,
  LivenessSummary,
  ModelRuntimeSummary,
} from '../../types/auth';
import {formatProbability} from '../face/faceMetrics';
import {CameraPreview} from '../camera/CameraPreview';
import {styles} from '../../styles/appStyles';

type AuthScreenProps = {
  authDecision: AuthDecision;
  authMode: AuthMode;
  cameraPosition: CameraPosition;
  device: CameraDevice | undefined;
  detectionError: string;
  enrolledCount: number;
  faceStatusText: string;
  faceSummary: FaceSummary;
  frameOutput?: CameraOutput;
  hasPermission: boolean;
  liveness: LivenessSummary;
  modelRuntime: ModelRuntimeSummary;
  qualityScore: number;
  statusText: string;
  onDetectionError: (error: Error) => void;
  onEnroll: () => void;
  onFacesDetected: (faces: Face[]) => void;
  onGoHome: () => void;
  onRequestPermission: () => void;
  onSwitchCamera: () => void;
  onVerify: () => void;
};

export function AuthScreen({
  authDecision,
  authMode,
  cameraPosition,
  device,
  enrolledCount,
  faceStatusText,
  faceSummary,
  frameOutput,
  hasPermission,
  liveness,
  modelRuntime,
  qualityScore,
  statusText,
  onDetectionError,
  onEnroll,
  onFacesDetected,
  onGoHome,
  onRequestPermission,
  onSwitchCamera,
  onVerify,
}: AuthScreenProps) {
  const frameHeartbeatOutput = useFrameOutput({
    pixelFormat: 'yuv',
    dropFramesWhileBusy: true,
    allowDeferredStart: true,
    enablePreviewSizedOutputBuffers: true,
    onFrame(frame) {
      'worklet';
      frame.dispose();
    },
  });

  const activeFrameOutput = frameOutput ?? frameHeartbeatOutput;
  const frameStreamReady = activeFrameOutput != null;

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#0B1220" />

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Field FaceAuth</Text>
            <Text style={styles.subtitle}>
              {authMode === 'enroll' ? 'Enrollment' : 'Verification'} |{' '}
              {statusText}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go to home"
            style={styles.homeButton}
            onPress={onGoHome}>
            <Text style={styles.homeButtonText}>Home</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Switch camera"
            style={styles.switchButton}
            onPress={onSwitchCamera}>
            <Text style={styles.switchButtonText}>
              {cameraPosition === 'front' ? 'Back' : 'Front'}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.cameraShell}>
        {device && hasPermission ? (
          <CameraPreview
            device={device}
            cameraPosition={cameraPosition}
            outputs={activeFrameOutput ? [activeFrameOutput] : undefined}
            onFacesDetected={onFacesDetected}
            onError={onDetectionError}
          />
        ) : (
          <View style={styles.emptyCamera}>
            <Text style={styles.emptyText}>{statusText}</Text>
            <Pressable style={styles.primaryButton} onPress={onRequestPermission}>
              <Text style={styles.primaryButtonText}>Allow Camera</Text>
            </Pressable>
          </View>
        )}
        <View style={styles.faceGuide} />
      </View>

      <View style={styles.statusPanel}>
        <Text style={styles.statusLabel}>Prototype stage</Text>
        <Text style={styles.statusValue}>{faceStatusText}</Text>
        <View style={styles.metricsGrid}>
          <Text style={styles.metric}>Faces: {faceSummary.count}</Text>
          <Text style={styles.metric}>
            Size: {Math.round(faceSummary.width)} x{' '}
            {Math.round(faceSummary.height)}
          </Text>
          <Text style={styles.metric}>Yaw: {faceSummary.yaw.toFixed(1)}</Text>
          <Text style={styles.metric}>Pitch: {faceSummary.pitch.toFixed(1)}</Text>
          <Text style={styles.metric}>Roll: {faceSummary.roll.toFixed(1)}</Text>
          <Text style={styles.metric}>
            Smile: {formatProbability(faceSummary.smiling)}
          </Text>
          <Text style={styles.metric}>
            Left eye: {formatProbability(faceSummary.leftEyeOpen)}
          </Text>
          <Text style={styles.metric}>
            Right eye: {formatProbability(faceSummary.rightEyeOpen)}
          </Text>
          <Text style={styles.metric}>Quality: {qualityScore}%</Text>
        </View>
        <Text style={styles.statusHint}>
          Passive liveness runs automatically from face quality, pose, eye
          confidence, and natural frame-to-frame motion.
        </Text>
        <View style={styles.modelPanel}>
          <Text style={styles.modelPanelTitle}>Offline AI pipeline</Text>
          <Text style={styles.modelPanelText}>
            {modelRuntime.label} | Model file:{' '}
            {modelRuntime.antiSpoofModel ? 'loaded' : 'pending'}
          </Text>
          <Text style={styles.modelPanelMeta}>
            Expected asset: {ANTI_SPOOF_MODEL_FILE}
          </Text>
          {modelRuntime.inputShape ? (
            <Text style={styles.modelPanelMeta}>
              Input: {modelRuntime.inputShape} | Output:{' '}
              {modelRuntime.outputShape ?? '--'}
            </Text>
          ) : null}
          {modelRuntime.error ? (
            <Text style={styles.modelPanelError}>{modelRuntime.error}</Text>
          ) : null}
        </View>
        <View
          style={[
            styles.livenessPanel,
            liveness.live ? styles.livenessPanelLive : styles.livenessPanelPending,
          ]}>
          <Text style={styles.livenessTitle}>
            Passive liveness: {liveness.score}%
          </Text>
          <Text style={styles.livenessMessage}>{liveness.message}</Text>
          {typeof liveness.antiSpoofLiveProbability === 'number' ? (
            <Text style={styles.livenessMessage}>
              Anti-spoof live score:{' '}
              {Math.round(liveness.antiSpoofLiveProbability * 100)}%
            </Text>
          ) : null}
          <View style={styles.livenessChecks}>
            <Text style={styles.livenessCheck}>
              Quality {liveness.quality ? 'OK' : '--'}
            </Text>
            <Text style={styles.livenessCheck}>
              Pose {liveness.stablePose ? 'OK' : '--'}
            </Text>
            <Text style={styles.livenessCheck}>
              Motion {liveness.naturalMotion ? 'OK' : '--'}
            </Text>
            <Text style={styles.livenessCheck}>
              Eyes {liveness.eyeSignal ? 'OK' : '--'}
            </Text>
            <Text style={styles.livenessCheck}>
              AI {liveness.antiSpoofReady ? 'OK' : '--'}
            </Text>
            <Text style={styles.livenessCheck}>
              Frame {frameStreamReady ? 'OK' : '--'}
            </Text>
          </View>
          <Text style={styles.livenessMessage}>
            Camera frame stream: {frameStreamReady ? 'attached' : 'pending'}
          </Text>
        </View>
        <View
          style={[
            styles.decisionPanel,
            authDecision.status === 'success' && styles.decisionPanelSuccess,
            authDecision.status === 'blocked' && styles.decisionPanelBlocked,
          ]}>
          <Text style={styles.decisionTitle}>{authDecision.title}</Text>
          <Text style={styles.decisionDetail}>{authDecision.detail}</Text>
          <Text style={styles.decisionMeta}>
            Local enrolled identities: {enrolledCount}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[
            styles.actionButton,
            authMode === 'enroll' && styles.actionButtonActive,
          ]}
          onPress={onEnroll}>
          <Text style={styles.actionButtonText}>Enroll</Text>
        </Pressable>
        <Pressable
          style={[
            styles.actionButton,
            authMode === 'verify' && styles.actionButtonActive,
          ]}
          onPress={onVerify}>
          <Text style={styles.actionButtonText}>Verify</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
