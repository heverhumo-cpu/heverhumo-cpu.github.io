# Polish voice model attribution

Cześć Amigo uses the following community Piper Polish voice models for pre-generated dialogue recordings:

- Jarvis — pl_PL-jarvis_wg_glos-medium
- Justyna — pl_PL-justyna_wg_glos-medium
- Męski — pl_PL-meski_wg_glos-medium
- Żeński — pl_PL-zenski_wg_glos-medium

Model repository: https://huggingface.co/WitoldG/polish_piper_models
Model author: WitoldG
License stated by the model repository: MIT.

The models are used only in the audio-generation workflow. The Android app bundles the resulting dialogue recordings, not the ONNX models. The official Piper Polish models Gosia and Mc Speech are also used for selected characters; see https://huggingface.co/rhasspy/piper-voices.
