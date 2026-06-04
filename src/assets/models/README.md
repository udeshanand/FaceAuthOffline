Anti-spoof TFLite model slot
============================

Place the passive liveness model here:

    src/assets/models/anti_spoof.tflite

Expected model contract for the current mobile pipeline:

- Input: RGB face crop
- Size: 128x128 or 224x224
- Data type: uint8 or float32
- Output: one liveness probability, where higher means live
- Runtime: react-native-fast-tflite
- Frame preprocessing: react-native-vision-camera-resizer

Do not add a fake model file. The app currently uses passive heuristic liveness
until a real trained anti-spoof model is placed here and wired to the frame
processor.
