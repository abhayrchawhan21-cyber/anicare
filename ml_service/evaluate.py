import os
import json
import torch
from torch.utils.data import DataLoader
from sklearn.metrics import classification_report, confusion_matrix
import numpy as np
from model import AniCareInjuryModel, SPECIES_CLASSES, INJURY_CLASSES, URGENCY_CLASSES
from dataset_pipeline import AnimalInjuryDataset, VAL_TRANSFORMS, prepare_grouped_splits

def evaluate_model(model_path="ml_service/anicare_injury_model.pth", data_dir="ml_service/data"):
    print("Evaluating AniCare Injury Model on Held-out Test Set...")
    manifest_path = os.path.join(data_dir, "dataset_manifest.json")
    
    if not os.path.exists(manifest_path):
        print("Error: dataset manifest not found. Run dataset_pipeline.py first.")
        return

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    _, _, test_samples = prepare_grouped_splits(manifest)
    print(f"Test Set Size: {len(test_samples)} samples")

    test_ds = AnimalInjuryDataset(test_samples, transform=VAL_TRANSFORMS)
    test_loader = DataLoader(test_ds, batch_size=8, shuffle=False)

    model = AniCareInjuryModel(pretrained=False)
    if os.path.exists(model_path):
        model.load_state_dict(torch.load(model_path, map_location=torch.device('cpu')))
        print(f"Loaded checkpoint weights from {model_path}")
    else:
        print("Warning: Checkpoint weights not found, using untrained model weights.")

    model.eval()

    y_true_species, y_pred_species = [], []
    y_true_urgency, y_pred_urgency = [], []

    with torch.no_grad():
        for imgs, targets in test_loader:
            out = model(imgs)
            
            species_preds = torch.argmax(out['species_logits'], dim=1).numpy()
            urgency_preds = torch.argmax(out['urgency_logits'], dim=1).numpy()

            y_true_species.extend(targets['species'].numpy())
            y_pred_species.extend(species_preds)

            y_true_urgency.extend(targets['urgency'].numpy())
            y_pred_urgency.extend(urgency_preds)

    print("\n================ SPECIES CLASSIFICATION REPORT ================")
    print(classification_report(y_true_species, y_pred_species, target_names=SPECIES_CLASSES[:len(set(y_true_species) | set(y_pred_species))], zero_division=0))

    print("\n================ URGENCY CLASSIFICATION REPORT ================")
    print(classification_report(y_true_urgency, y_pred_urgency, target_names=URGENCY_CLASSES, zero_division=0))

    print("\n================ URGENCY CONFUSION MATRIX ================")
    print(confusion_matrix(y_true_urgency, y_pred_urgency))

if __name__ == "__main__":
    evaluate_model()
