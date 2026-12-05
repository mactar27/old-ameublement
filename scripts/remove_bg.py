"""
Script de détourage automatique (fond transparent) pour les photos de meubles OLD Ameublement.
Prérequis : pip install rembg pillow onnxruntime
Usage :
  1. Placer les photos originales dans public/uploads/raw/
  2. Exécuter : python scripts/remove_bg.py
  3. Les PNG à fond transparent sont enregistrés dans public/uploads/
"""
from pathlib import Path
from rembg import remove
from PIL import Image, ImageOps

RAW_DIR = Path("public/uploads/raw")
OUT_DIR = Path("public/uploads")
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def main():
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    files = [p for p in RAW_DIR.iterdir() if p.suffix.lower() in EXTENSIONS]
    if not files:
        print(f"Aucune image trouvée dans {RAW_DIR}")
        return

    for src in files:
        dest = OUT_DIR / f"{src.stem}.png"
        with Image.open(src) as img:
            img = ImageOps.exif_transpose(img)
            out = remove(img)
            bbox = out.getbbox()
            if bbox:
                out = out.crop(bbox)
            out.save(dest, format="PNG")
        print(f"Fond supprimé : {src.name} -> {dest}")


if __name__ == "__main__":
    main()
