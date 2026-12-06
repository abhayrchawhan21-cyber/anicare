import torch
import torch.nn as nn
import torchvision.models as models

SPECIES_CLASSES = ['Dog', 'Cat', 'Bird', 'Cattle', 'Wildlife', 'Other']
INJURY_CLASSES = ['Laceration/Trauma', 'Fracture/Limb Injury', 'Entanglement/Manja', 'Eye Infection/Disease', 'Normal/Healthy']
URGENCY_CLASSES = ['Low', 'Medium', 'High']

class AniCareInjuryModel(nn.Module):
    """
    Multi-task PyTorch Transfer Learning Vision Model for Street Animal Triaging.
    Uses MobileNetV3-Small backbone for fast, low-latency CPU inference.
    """
    def __init__(self, num_species=len(SPECIES_CLASSES), num_injuries=len(INJURY_CLASSES), pretrained=True):
        super(AniCareInjuryModel, self).__init__()
        
        # Load MobileNetV3 pretrained backbone
        weights = models.MobileNet_V3_Small_Weights.DEFAULT if pretrained else None
        backbone = models.mobilenet_v3_small(weights=weights)
        
        # Extract feature representation layer
        in_features = backbone.classifier[0].in_features
        self.features = backbone.features
        self.avgpool = backbone.avgpool
        
        # Head 1: Species Classification Branch
        self.species_head = nn.Sequential(
            nn.Linear(in_features, 128),
            nn.BatchNorm1d(128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, num_species)
        )
        
        # Head 2: Injury Multi-label Classification Branch
        self.injury_head = nn.Sequential(
            nn.Linear(in_features, 128),
            nn.BatchNorm1d(128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, num_injuries)
        )
        
        # Head 3: Preliminary Urgency Classification Branch (Low, Medium, High)
        self.urgency_head = nn.Sequential(
            nn.Linear(in_features, 64),
            nn.BatchNorm1d(64),
            nn.ReLU(),
            nn.Linear(64, len(URGENCY_CLASSES))
        )

    def forward(self, x):
        feat = self.features(x)
        feat = self.avgpool(feat)
        feat = torch.flatten(feat, 1)
        
        species_logits = self.species_head(feat)
        injury_logits = self.injury_head(feat)
        urgency_logits = self.urgency_head(feat)
        
        return {
            'species_logits': species_logits,
            'injury_logits': injury_logits,
            'urgency_logits': urgency_logits
        }

def check_image_suitability(pil_img):
    """
    Sanity check to detect out-of-distribution, extremely dark, or blurry images.
    """
    import numpy as np
    img_np = np.array(pil_img)
    if img_np.ndim < 3:
        return False, "Image is grayscale or lacks color channels."
    
    std_dev = np.std(img_np)
    mean_val = np.mean(img_np)
    
    if mean_val < 15:
        return False, "Image is extremely dark / underexposed. Please retake photo with better light."
    if mean_val > 245:
        return False, "Image is overexposed / washed out."
    if std_dev < 10:
        return False, "Image lacks sufficient contrast / detail for AI analysis."
        
    return True, "OK"
