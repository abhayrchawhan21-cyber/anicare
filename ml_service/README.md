# AniCare Machine Learning Service (PyTorch + FastAPI)

This module provides a machine-learning vision pipeline for street animal injury triaging and urgency assessment, integrated with the AniCare web application.

---

## 📐 Architecture & Multi-Task Prediction
- **Backbone:** MobileNetV3-Small (Transfer Learning pretrained on ImageNet).
- **Prediction Tasks:**
  1. **Species Category:** Dog, Cat, Bird, Cattle, Wildlife, Other.
  2. **Multi-label Injury Detection:** Laceration/Trauma, Fracture/Limb Injury, Entanglement/Manja, Eye Infection, Normal/Healthy.
  3. **Preliminary Urgency:** Low, Medium, High.
  4. **Quality Sanity Check:** Warns if image is underexposed, overexposed, or blurred.

---

## 🛠️ Installation & Setup

1. **Install Python Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Train Model:**
   ```bash
   python train.py
   ```
   *Generates PyTorch model weights saved to `anicare_injury_model.pth`.*

3. **Evaluate Model Metrics (Precision, Recall, F1, Confusion Matrix):**
   ```bash
   python evaluate.py
   ```

4. **Start FastAPI Inference Server:**
   ```bash
   python api.py
   # OR
   uvicorn api:app --host 0.0.0.0 --port 8000 --reload
   ```

---

## 🛡️ Data Leakage Prevention & Dataset Protocol
- **Group-based Stratified Splitting:** Images belonging to the same subject animal or captured from the same location (`animal_group_id`) are assigned together to either `Train`, `Validation`, or `Test` set. Near-duplicate photos are never split across training and test sets.

---

## ⚠️ Non-Veterinary Disclaimer
This machine learning model provides preliminary emergency triaging assistance only. It does NOT diagnose internal injuries, estimate survival probability, or replace professional veterinary diagnosis.
