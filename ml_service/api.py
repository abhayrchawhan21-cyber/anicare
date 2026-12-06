import os
import io
import torch
import numpy as np
from PIL import Image
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from torchvision import transforms
from model import AniCareInjuryModel, SPECIES_CLASSES, INJURY_CLASSES, URGENCY_CLASSES
from validator import validate_animal_image

app = FastAPI(
    title="AniCare AI Animal Validation & Injury Assessment API",
    description="PyTorch FastAPI Service for Animal Verification and Injury Triaging",
    version="2.0.0"
)

# Enable CORS for Vite React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def find_model_checkpoint():
    candidates = [
        os.path.join(os.path.dirname(__file__), "anicare_injury_model.pth"),
        os.path.join(os.getcwd(), "anicare_injury_model.pth"),
        os.path.join(os.getcwd(), "ml_service", "anicare_injury_model.pth")
    ]
    for p in candidates:
        if os.path.exists(p):
            return p
    return candidates[0]

MODEL_PATH = find_model_checkpoint()
injury_model = AniCareInjuryModel(pretrained=False)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

if os.path.exists(MODEL_PATH):
    try:
        injury_model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
        print(f" Loaded PyTorch Injury Model weights from {MODEL_PATH}")
    except Exception as e:
        print(f" Warning loading weights: {e}")

injury_model.to(device)
injury_model.eval()

preprocess = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "validation_service": "active",
        "injury_model_loaded": os.path.exists(MODEL_PATH),
        "device": str(device)
    }

@app.post("/validate")
async def validate_image_endpoint(file: UploadFile = File(...)):
    """
    Step 1: Dedicated Animal Validation Endpoint.
    Determines if image contains a recognizable supported street animal.
    """
    if not file.content_type.startswith("image/"):
        return {
            "is_valid": False,
            "reason_code": "invalid_file",
            "message": "This file cannot be processed. Please select a valid JPG, PNG, or supported image file."
        }

    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        return {
            "is_valid": False,
            "reason_code": "invalid_file",
            "message": "Image file size exceeds 10MB limit. Please select a smaller photo."
        }

    try:
        pil_img = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception:
        return {
            "is_valid": False,
            "reason_code": "invalid_file",
            "message": "This file cannot be processed. Please select a valid JPG, PNG, or supported image file."
        }

    # Run PyTorch Object Detection Animal Validation
    val_result = validate_animal_image(pil_img)
    return val_result

@app.post("/predict")
async def predict_injury_endpoint(file: UploadFile = File(...)):
    """
    Step 2: Combined Pipeline (Backend Re-validates before running Injury Assessment).
    Pipeline: Image Upload -> Backend Animal Validation -> Animal Detected? -> Injury Assessment.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="This file cannot be processed. Please select a valid JPG, PNG, or supported image file.")

    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image size exceeds 10MB limit.")

    try:
        pil_img = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="This file cannot be processed. Please select a valid JPG, PNG, or supported image file.")

    # MANDATORY RE-VALIDATION ON BACKEND (Never trust frontend validation claims alone!)
    val_result = validate_animal_image(pil_img)
    if not val_result["is_valid"]:
        raise HTTPException(status_code=400, detail={
            "validation": val_result,
            "message": val_result["message"]
        })

    # If Animal Validation Succeeds -> Check PyTorch Injury Prediction Model Status
    is_model_configured = os.path.exists(MODEL_PATH)
    
    if not is_model_configured:
        probable_species = val_result["animal_category"] or "Street Animal"
        detected_injuries = ["Injury assessment inconclusive"]
        urgency_level = "Urgency assessment unavailable"
        injury_confidence = None
    else:
        try:
            input_tensor = preprocess(pil_img).unsqueeze(0).to(device)
            with torch.no_grad():
                output = injury_model(input_tensor)
                
                # Species Softmax
                species_probs = torch.softmax(output['species_logits'], dim=1)[0]
                species_idx = torch.argmax(species_probs).item()
                species_conf = species_probs[species_idx].item()
                
                if species_conf >= 0.50:
                    probable_species = SPECIES_CLASSES[species_idx]
                else:
                    probable_species = val_result["animal_category"] or "Street Animal"

                # Urgency Softmax - require >= 0.50 confidence or mark unavailable
                urgency_probs = torch.softmax(output['urgency_logits'], dim=1)[0]
                urgency_idx = torch.argmax(urgency_probs).item()
                urgency_conf = urgency_probs[urgency_idx].item()
                
                if urgency_conf >= 0.50:
                    urgency_level = URGENCY_CLASSES[urgency_idx]
                else:
                    urgency_level = "Urgency assessment unavailable"

                # Multi-label Injury Sigmoid with strict 0.65 per-class threshold
                injury_sigmoids = torch.sigmoid(output['injury_logits'])[0]
                detected_injuries = []
                for idx, prob in enumerate(injury_sigmoids):
                    if prob.item() >= 0.65:
                        detected_injuries.append(INJURY_CLASSES[idx])
                        
                if not detected_injuries:
                    detected_injuries = ["Injury assessment inconclusive"]

            injury_confidence = round(float(species_conf), 2) if species_conf >= 0.50 else None
        except Exception as e:
            print(f"Injury prediction warning: {e}")
            probable_species = val_result["animal_category"] or "Street Animal"
            detected_injuries = ["Injury assessment inconclusive"]
            urgency_level = "Urgency assessment unavailable"
            injury_confidence = None

    return {
        "validation": val_result,
        "probableCategory": probable_species,
        "animalDetectionConfidence": val_result["animal_confidence"],  # Kept separate from injury confidence!
        "visibleInjuries": detected_injuries,
        "urgencyLevel": urgency_level,
        "injuryConfidenceScore": injury_confidence,
        "analysisMode": "PyTorch Animal Verification + Injury Model",
        "isConfigured": is_model_configured,
        "disclaimer": "⚠️ DISCLAIMER: This machine learning prediction provides preliminary emergency triaging assistance only. It does NOT replace a certified veterinarian."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
