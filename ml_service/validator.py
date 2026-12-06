import torch
import torchvision.transforms as T
import torchvision.models.detection as detection
from PIL import Image, ImageStat
import numpy as np

# COCO Class Mapping for SSDLite / FasterRCNN
COCO_CLASSES = {
    1: 'person', 16: 'bird', 17: 'cat', 18: 'dog', 19: 'horse',
    20: 'sheep', 21: 'cow', 22: 'elephant', 23: 'bear', 24: 'zebra', 25: 'giraffe'
}

SUPPORTED_ANIMAL_MAP = {
    'dog': 'Dog',
    'cat': 'Cat',
    'bird': 'Bird',
    'cow': 'Cattle',
    'sheep': 'Cattle',
    'horse': 'Cattle',
    'elephant': 'Wildlife',
    'bear': 'Wildlife',
    'zebra': 'Wildlife',
    'giraffe': 'Wildlife'
}

UNSUPPORTED_ANIMAL_CLASSES = {'elephant', 'bear', 'zebra', 'giraffe'}

ANIMAL_CONFIDENCE_THRESHOLD = 0.50
PERSON_CONFIDENCE_THRESHOLD = 0.40

# Lazy-loaded PyTorch SSDLite Model
_detector_model = None
_transform = T.Compose([T.ToTensor()])

def get_detector_model():
    global _detector_model
    if _detector_model is None:
        print("Loading SSDLite320 MobileNetV3 Object Detector for Animal Verification...")
        weights = detection.SSDLite320_MobileNet_V3_Large_Weights.DEFAULT
        _detector_model = detection.ssdlite320_mobilenet_v3_large(weights=weights)
        _detector_model.eval()
    return _detector_model

def is_text_or_document(pil_img):
    """
    Detects text screenshots, documents, scans, or text-heavy images.
    """
    img = pil_img.convert('RGB')
    stat = ImageStat.Stat(img)
    
    # Text documents often have very low color variance / saturation
    # Calculate RGB channel variance
    r_mean, g_mean, b_mean = stat.mean
    rgb_diff = abs(r_mean - g_mean) + abs(g_mean - b_mean) + abs(r_mean - b_mean)
    
    # Calculate contrast / standard deviation
    std_dev = np.mean(stat.stddev)
    
    # High contrast binarized image (black text on white or dark mode code screenshot)
    img_gray = img.convert('L')
    np_gray = np.array(img_gray)
    high_contrast_pixels = np.sum((np_gray < 50) | (np_gray > 225)) / np_gray.size

    if rgb_diff < 12.0 and high_contrast_pixels > 0.65 and std_dev > 50:
        return True
    return False

def is_blurry_or_corrupted(pil_img):
    """
    Detects unreadable, extremely blurry, or dark/blank images.
    """
    try:
        np_img = np.array(pil_img.convert('L'))
        std_dev = np.std(np_img)
        mean_val = np.mean(np_img)

        # Extremely dark, blank, or completely uniform blur
        if mean_val < 15 or mean_val > 245 or std_dev < 12.0:
            return True
        return False
    except Exception:
        return True

def validate_animal_image(pil_img):
    """
    Strict AI Image Validation System for AniCare.
    Validates image before injury prediction or report submission.
    
    Returns dict:
      is_valid: bool
      reason_code: str
      message: str
      detected_animal: str or None
      animal_category: str or None
      animal_confidence: float or None
      person_detected: bool
    """
    # 1. Invalid or unreadable file check
    if pil_img is None:
        return {
            "is_valid": False,
            "reason_code": "invalid_file",
            "message": "This file cannot be processed. Please select a valid JPG, PNG, or supported image file.",
            "detected_animal": None,
            "animal_category": None,
            "animal_confidence": None,
            "person_detected": False
        }

    # 2. Text / Document screenshot check
    if is_text_or_document(pil_img):
        return {
            "is_valid": False,
            "reason_code": "text_document",
            "message": "This appears to be a document or text image. Please use a clear animal photograph.",
            "detected_animal": None,
            "animal_category": None,
            "animal_confidence": None,
            "person_detected": False
        }

    # 3. Blurry / Corrupted check
    if is_blurry_or_corrupted(pil_img):
        return {
            "is_valid": False,
            "reason_code": "blurry_inconclusive",
            "message": "We couldn't confidently identify an animal. Please capture a clearer photo of a supported animal.",
            "detected_animal": None,
            "animal_category": None,
            "animal_confidence": None,
            "person_detected": False
        }

    # 4. Object Detection via SSDLite PyTorch Model
    try:
        detector = get_detector_model()
        tensor_img = _transform(pil_img)
        
        with torch.no_grad():
            predictions = detector([tensor_img])[0]
            
        boxes = predictions['boxes']
        labels = predictions['labels'].tolist()
        scores = predictions['scores'].tolist()

        detected_animals = []
        person_detected = False
        highest_person_conf = 0.0

        for label, score in zip(labels, scores):
            class_name = COCO_CLASSES.get(label, None)
            
            if class_name == 'person' and score >= PERSON_CONFIDENCE_THRESHOLD:
                person_detected = True
                highest_person_conf = max(highest_person_conf, score)
            elif class_name in SUPPORTED_ANIMAL_MAP and score >= ANIMAL_CONFIDENCE_THRESHOLD:
                detected_animals.append({
                    'class_name': class_name,
                    'category': SUPPORTED_ANIMAL_MAP[class_name],
                    'confidence': round(float(score), 2)
                })

        # Sort animals by highest confidence score
        detected_animals.sort(key=lambda x: x['confidence'], reverse=True)

        # Decision Logic:
        # Case A: Supported Animal Detected (with or without person in background)
        if detected_animals:
            best_animal = detected_animals[0]
            
            if best_animal['class_name'] in UNSUPPORTED_ANIMAL_CLASSES:
                return {
                    "is_valid": False,
                    "reason_code": "unsupported_animal",
                    "message": "This animal type is not currently supported. Please try a supported animal photo.",
                    "detected_animal": best_animal['class_name'],
                    "animal_category": best_animal['category'],
                    "animal_confidence": best_animal['confidence'],
                    "person_detected": person_detected
                }
                
            return {
                "is_valid": True,
                "reason_code": "animal_verified",
                "message": f"Successfully verified recognizable street animal ({best_animal['category']}).",
                "detected_animal": best_animal['class_name'],
                "animal_category": best_animal['category'],
                "animal_confidence": best_animal['confidence'],
                "person_detected": person_detected
            }

        # Case B: Person Detected WITHOUT Animal (e.g. Selfie or Human Only)
        if person_detected and not detected_animals:
            return {
                "is_valid": False,
                "reason_code": "human_only",
                "message": "This image appears to contain a person rather than a supported animal. Please upload an animal photo.",
                "detected_animal": None,
                "animal_category": None,
                "animal_confidence": None,
                "person_detected": True
            }

        # Case C: No animal & no human (e.g. car, landscape, building, toy)
        return {
            "is_valid": False,
            "reason_code": "no_animal",
            "message": "No recognizable animal was detected. Please capture or upload a clear photo of an injured street animal.",
            "detected_animal": None,
            "animal_category": None,
            "animal_confidence": None,
            "person_detected": False
        }

    except Exception as e:
        print(f"Validation service error: {e}")
        return {
            "is_valid": False,
            "reason_code": "model_unavailable",
            "message": "Animal verification is temporarily unavailable. Please try again later.",
            "detected_animal": None,
            "animal_category": None,
            "animal_confidence": None,
            "person_detected": False
        }
