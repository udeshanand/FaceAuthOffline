FaceAuth Offline source structure
=================================

This folder keeps related code together so the app stays easy to extend while
the anti-spoof model is being trained in Colab.

Folders
-------

- `assets/models`
  - Stores trained AI model files.
  - Put the Colab export here as `anti_spoof.tflite`.

- `constants`
  - Shared fixed values, such as model file paths.

- `features/auth`
  - Authentication screen and authentication decision helpers.
  - This is where enroll/verify UI and pass/fail gate logic lives.

- `features/camera`
  - Camera preview components.
  - This wraps VisionCamera and face detection camera setup.

- `features/face`
  - Face metric utilities.
  - Converts detector output into face summary data and quality score.

- `features/home`
  - Landing/home screen and home-only components.

- `features/liveness`
  - Passive liveness algorithm.
  - Current version uses face quality, pose, eye signal, and natural motion.
  - The trained `anti_spoof.tflite` model will be integrated with this area.

- `features/models`
  - TFLite/runtime availability checks.
  - This is where model loading status is prepared for the UI.

- `services`
  - Model-facing service helpers.
  - `antiSpoofModel.ts` defines the TFLite model input/output contract.

- `styles`
  - Shared React Native styles used by screens and components.

- `types`
  - Shared TypeScript types used across features.

- `utils`
  - Small generic helpers used by multiple features.
