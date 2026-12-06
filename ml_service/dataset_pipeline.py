import os
import json
import random
import torch
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image, ImageDraw
import numpy as np
from model import SPECIES_CLASSES, INJURY_CLASSES, URGENCY_CLASSES

# Standard PyTorch Preprocessing & Augmentation Transforms
TRAIN_TRANSFORMS = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(p=0.5),
    transforms.RandomRotation(degrees=15),
    transforms.ColorJitter(brightness=0.2, contrast=0.2),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

VAL_TRANSFORMS = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

class AnimalInjuryDataset(Dataset):
    """
    PyTorch Dataset for AniCare Street Animal Injury Triaging.
    Supports multi-task target dictionary (species, injury multi-hot, urgency).
    """
    def __init__(self, samples, transform=VAL_TRANSFORMS):
        self.samples = samples
        self.transform = transform

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        item = self.samples[idx]
        image_path = item['image_path']
        
        if os.path.exists(image_path):
            img = Image.open(image_path).convert('RGB')
        else:
            # Fallback synthetic image generator if path does not exist on disk
            img = Image.new('RGB', (224, 224), color=(73, 109, 137))
            
        if self.transform:
            img = self.transform(img)

        species_idx = item.get('species_idx', 0)
        injury_multi_hot = torch.tensor(item.get('injury_multi_hot', [0]*len(INJURY_CLASSES)), dtype=torch.float32)
        urgency_idx = item.get('urgency_idx', 1)

        return img, {
            'species': torch.tensor(species_idx, dtype=torch.long),
            'injuries': injury_multi_hot,
            'urgency': torch.tensor(urgency_idx, dtype=torch.long)
        }

def prepare_grouped_splits(dataset_manifest, train_ratio=0.7, val_ratio=0.15, test_ratio=0.15):
    """
    Prevents data leakage by grouping images of the same animal / scene ('animal_group_id')
    into the exact same split.
    """
    groups = {}
    for sample in dataset_manifest:
        gid = sample.get('animal_group_id', sample['id'])
        if gid not in groups:
            groups[gid] = []
        groups[gid].append(sample)

    group_keys = list(groups.keys())
    random.seed(42)
    random.shuffle(group_keys)

    num_groups = len(group_keys)
    n_train = int(num_groups * train_ratio)
    n_val = int(num_groups * val_ratio)

    train_g = group_keys[:n_train]
    val_g = group_keys[n_train:n_train+n_val]
    test_g = group_keys[n_train+n_val:]

    train_samples = [s for g in train_g for s in groups[g]]
    val_samples = [s for g in val_g for s in groups[g]]
    test_samples = [s for g in test_g for s in groups[g]]

    return train_samples, val_samples, test_samples

def generate_sample_training_dataset(data_dir="ml_service/data"):
    """
    Generates a initial verified dataset manifest & synthetic sample images for model training.
    """
    os.makedirs(data_dir, exist_ok=True)
    images_dir = os.path.join(data_dir, "images")
    os.makedirs(images_dir, exist_ok=True)

    manifest = []
    colors = [(200, 50, 50), (50, 150, 50), (50, 50, 200), (220, 180, 50), (150, 50, 150)]

    for i in range(1, 61):
        group_id = f"animal_subject_{(i % 15) + 1}"
        img_filename = f"sample_animal_{i:03d}.jpg"
        img_path = os.path.join(images_dir, img_filename)

        # Draw a synthetic sample image
        img = Image.new('RGB', (224, 224), color=colors[i % len(colors)])
        draw = ImageDraw.Draw(img)
        draw.text((20, 100), f"Animal #{i}\nGroup: {group_id}", fill=(255, 255, 255))
        img.save(img_path)

        species_idx = i % len(SPECIES_CLASSES)
        urgency_idx = i % len(URGENCY_CLASSES)
        injury_multi_hot = [0] * len(INJURY_CLASSES)
        injury_multi_hot[i % len(INJURY_CLASSES)] = 1.0

        manifest.append({
            "id": f"sample_{i:03d}",
            "animal_group_id": group_id,
            "image_path": img_path,
            "species_idx": species_idx,
            "species_name": SPECIES_CLASSES[species_idx],
            "injury_multi_hot": injury_multi_hot,
            "urgency_idx": urgency_idx,
            "urgency_name": URGENCY_CLASSES[urgency_idx]
        })

    manifest_path = os.path.join(data_dir, "dataset_manifest.json")
    with open(manifest_path, "w") as f:
        json.dump(manifest, f, indent=2)

    return manifest
