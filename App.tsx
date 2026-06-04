import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {
  type CameraPosition,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import type {Face} from 'react-native-vision-camera-face-detector';

import {AuthScreen} from './src/features/auth/AuthScreen';
import {getGateMessage} from './src/features/auth/authDecision';
import {
  EMPTY_FACE_SUMMARY,
  calculateQualityScore,
  summarizeFaces,
} from './src/features/face/faceMetrics';
import {HomeScreen} from './src/features/home/HomeScreen';
import {
  INITIAL_LIVENESS,
  INITIAL_LIVENESS_TRACKER,
  resetPassiveLiveness,
  updatePassiveLiveness,
} from './src/features/liveness/passiveLiveness';
import {
  INITIAL_MODEL_RUNTIME,
  loadAntiSpoofModelRuntime,
} from './src/features/models/modelRuntime';
import type {
  AppScreen,
  AuthDecision,
  AuthMode,
  FaceSummary,
} from './src/types/auth';

function App() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [authMode, setAuthMode] = useState<AuthMode>('verify');
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [authDecision, setAuthDecision] = useState<AuthDecision>({
    status: 'idle',
    title: 'Ready',
    detail: 'Passive liveness and face quality must pass before verification.',
  });
  const [cameraPosition, setCameraPosition] =
    useState<CameraPosition>('front');
  const [faceSummary, setFaceSummary] =
    useState<FaceSummary>(EMPTY_FACE_SUMMARY);
  const [detectionError, setDetectionError] = useState('');
  const [modelRuntime, setModelRuntime] = useState(INITIAL_MODEL_RUNTIME);
  const [liveness, setLiveness] = useState(INITIAL_LIVENESS);

  const lastDetectionUpdateRef = useRef(0);
  const faceSummaryRef = useRef<FaceSummary>(EMPTY_FACE_SUMMARY);
  const livenessTrackerRef = useRef({...INITIAL_LIVENESS_TRACKER});
  const device = useCameraDevice(cameraPosition);
  const {hasPermission, requestPermission} = useCameraPermission();

  const statusText = useMemo(() => {
    if (!device) {
      return 'Front camera not found';
    }

    if (!hasPermission) {
      return 'Camera permission required';
    }

    return 'Ready for offline face authentication';
  }, [device, hasPermission]);

  const faceStatusText = useMemo(() => {
    if (detectionError) {
      return detectionError;
    }

    if (faceSummary.count === 0) {
      return 'No face detected';
    }

    if (faceSummary.count > 1) {
      return 'Multiple faces detected';
    }

    return 'One face detected';
  }, [detectionError, faceSummary.count]);

  const qualityScore = useMemo(
    () => calculateQualityScore(faceSummary),
    [faceSummary],
  );
  const canUseFace =
    faceSummary.count === 1 && liveness.live && qualityScore >= 70;

  const resetFaceState = useCallback((message?: string) => {
    setFaceSummary(EMPTY_FACE_SUMMARY);
    faceSummaryRef.current = EMPTY_FACE_SUMMARY;
    livenessTrackerRef.current = {...INITIAL_LIVENESS_TRACKER};
    setLiveness(resetPassiveLiveness(message));
  }, []);

  const openAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setAuthDecision({
      status: 'idle',
      title: mode === 'enroll' ? 'Enrollment ready' : 'Verification ready',
      detail: 'Keep one clear face in view while passive liveness runs.',
    });
    setScreen('auth');
  };

  const switchCamera = () => {
    resetFaceState();
    setDetectionError('');
    setAuthDecision({
      status: 'idle',
      title: 'Camera switched',
      detail: 'Passive liveness will restart on the new camera.',
    });
    setCameraPosition(current => (current === 'front' ? 'back' : 'front'));
  };

  const handleEnroll = () => {
    if (!canUseFace) {
      setAuthDecision({
        status: 'blocked',
        title: 'Enrollment blocked',
        detail: getGateMessage(faceSummary.count, liveness.live, qualityScore),
      });
      return;
    }

    setEnrolledCount(current => current + 1);
    setAuthDecision({
      status: 'success',
      title: 'Face enrolled locally',
      detail: 'Prototype template saved in app memory for this session.',
    });
  };

  const handleVerify = () => {
    if (enrolledCount === 0) {
      setAuthDecision({
        status: 'blocked',
        title: 'No local enrollment',
        detail: 'Enroll one face before running verification.',
      });
      return;
    }

    if (!canUseFace) {
      setAuthDecision({
        status: 'blocked',
        title: 'Verification blocked',
        detail: getGateMessage(faceSummary.count, liveness.live, qualityScore),
      });
      return;
    }

    setAuthDecision({
      status: 'success',
      title: 'Offline verification passed',
      detail:
        'Liveness and quality gates passed. Embedding match will be connected next.',
    });
  };

  const handleFacesDetected = useCallback((faces: Face[]) => {
    const now = Date.now();
    if (now - lastDetectionUpdateRef.current < 750) {
      return;
    }
    lastDetectionUpdateRef.current = now;

    setDetectionError(current => (current ? '' : current));

    const nextSummary = summarizeFaces(faces);
    faceSummaryRef.current = nextSummary;
    setFaceSummary(nextSummary);
    setLiveness(
      updatePassiveLiveness(nextSummary, livenessTrackerRef.current),
    );
  }, []);

  const handleDetectionError = useCallback((error: Error) => {
    setDetectionError(error.message || 'Face detection failed');
  }, []);

  useEffect(() => {
    if (screen === 'auth' && !hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission, screen]);

  useEffect(() => {
    let mounted = true;

    loadAntiSpoofModelRuntime().then(runtime => {
      if (mounted) {
        setModelRuntime(runtime);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <SafeAreaProvider>
      {screen === 'home' ? (
        <HomeScreen
          enrolledCount={enrolledCount}
          modelRuntime={modelRuntime}
          onStartAuth={() => openAuth('verify')}
          onStartEnroll={() => openAuth('enroll')}
        />
      ) : (
        <AuthScreen
          authDecision={authDecision}
          authMode={authMode}
          cameraPosition={cameraPosition}
          device={device}
          detectionError={detectionError}
          enrolledCount={enrolledCount}
          faceStatusText={faceStatusText}
          faceSummary={faceSummary}
          hasPermission={hasPermission}
          liveness={liveness}
          modelRuntime={modelRuntime}
          qualityScore={qualityScore}
          statusText={statusText}
          onDetectionError={handleDetectionError}
          onEnroll={handleEnroll}
          onFacesDetected={handleFacesDetected}
          onGoHome={() => setScreen('home')}
          onRequestPermission={requestPermission}
          onSwitchCamera={switchCamera}
          onVerify={handleVerify}
        />
      )}
    </SafeAreaProvider>
  );
}

export default App;
