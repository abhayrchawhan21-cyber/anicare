import os
import json
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from model import AniCareInjuryModel, SPECIES_CLASSES, INJURY_CLASSES, URGENCY_CLASSES
from dataset_pipeline import (
    AnimalInjuryDataset, 
    TRAIN_TRANSFORMS, 
    VAL_TRANSFORMS, 
    prepare_grouped_splits, 
    generate_sample_training_dataset
)

def train_model(epochs=5, batch_size=8, lr=0.001, output_dir="ml_service"):
    print("Initializing AniCare PyTorch Model Training Pipeline...")
    
    data_dir = os.path.join(output_dir, "data")
    manifest_path = os.path.join(data_dir, "dataset_manifest.json")
    
    if not os.path.exists(manifest_path):
        print("Creating sample training dataset manifest...")
        manifest = generate_sample_training_dataset(data_dir)
    else:
        with open(manifest_path, "r", encoding="utf-8") as f:
            manifest = json.load(f)

    # Prepare leak-free group splits
    train_samples, val_samples, test_samples = prepare_grouped_splits(manifest)
    print(f"Dataset Split: {len(train_samples)} Train | {len(val_samples)} Val | {len(test_samples)} Test")

    train_ds = AnimalInjuryDataset(train_samples, transform=TRAIN_TRANSFORMS)
    val_ds = AnimalInjuryDataset(val_samples, transform=VAL_TRANSFORMS)

    train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_ds, batch_size=batch_size, shuffle=False)

    model = AniCareInjuryModel(pretrained=True)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model.to(device)

    criterion_species = nn.CrossEntropyLoss()
    criterion_injury = nn.BCEWithLogitsLoss()
    criterion_urgency = nn.CrossEntropyLoss()

    optimizer = optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)

    best_val_loss = float('inf')
    model_save_path = os.path.join(output_dir, "anicare_injury_model.pth")

    for epoch in range(1, epochs + 1):
        model.train()
        running_loss = 0.0

        for imgs, targets in train_loader:
            imgs = imgs.to(device)
            species_t = targets['species'].to(device)
            injuries_t = targets['injuries'].to(device)
            urgency_t = targets['urgency'].to(device)

            optimizer.zero_grad()
            out = model(imgs)

            loss_s = criterion_species(out['species_logits'], species_t)
            loss_i = criterion_injury(out['injury_logits'], injuries_t)
            loss_u = criterion_urgency(out['urgency_logits'], urgency_t)

            total_loss = loss_s + loss_i + loss_u
            total_loss.backward()
            optimizer.step()

            running_loss += total_loss.item() * imgs.size(0)

        epoch_train_loss = running_loss / len(train_ds)

        # Validation phase
        model.eval()
        val_loss = 0.0
        with torch.no_grad():
            for imgs, targets in val_loader:
                imgs = imgs.to(device)
                species_t = targets['species'].to(device)
                injuries_t = targets['injuries'].to(device)
                urgency_t = targets['urgency'].to(device)

                out = model(imgs)
                loss_s = criterion_species(out['species_logits'], species_t)
                loss_i = criterion_injury(out['injury_logits'], injuries_t)
                loss_u = criterion_urgency(out['urgency_logits'], urgency_t)

                val_loss += (loss_s + loss_i + loss_u).item() * imgs.size(0)

        epoch_val_loss = val_loss / len(val_ds)

        print(f"Epoch [{epoch}/{epochs}] - Train Loss: {epoch_train_loss:.4f} | Val Loss: {epoch_val_loss:.4f}")

        if epoch_val_loss < best_val_loss:
            best_val_loss = epoch_val_loss
            torch.save(model.state_dict(), model_save_path)
            print(f"Saved Model Checkpoint -> {model_save_path}")

    print("\nModel Training Completed Successfully!")
    return model_save_path

if __name__ == "__main__":
    train_model()
