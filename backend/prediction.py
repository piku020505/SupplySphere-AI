"""
SupplySphere-AI — prediction.py
=================================
Loads the model trained by ml/train_model.py (ml/saved_model.pkl) and
exposes a small predict_late_delivery() helper used by the /api/predict/
late-delivery endpoint in app.py.

The model is a lightweight gradient-boosted / logistic classifier — see
ml/train_model.py for exactly how it was fit. This module only needs to
know its expected input schema.
"""
import os
import pickle

import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "ml", "saved_model.pkl")

FEATURE_COLUMNS = ["ordered_quantity", "unit_price_usd", "customer_type", "product_category"]

_model_cache = None


def _load_model():
    global _model_cache
    if _model_cache is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                "ml/saved_model.pkl not found — run `python ml/train_model.py` first."
            )
        with open(MODEL_PATH, "rb") as f:
            _model_cache = pickle.load(f)
    return _model_cache


def predict_late_delivery(payload: dict) -> dict:
    """
    payload: {
      "ordered_quantity": int,
      "unit_price_usd": float,
      "customer_type": "Retailer" | "Wholesaler" | "E-commerce",
      "product_category": str
    }
    """
    missing = [c for c in FEATURE_COLUMNS if c not in payload]
    if missing:
        raise ValueError(f"Missing required field(s): {', '.join(missing)}")

    bundle = _load_model()
    pipeline = bundle["pipeline"]

    row = pd.DataFrame([{c: payload[c] for c in FEATURE_COLUMNS}])
    proba = float(pipeline.predict_proba(row)[0][1])
    label = "late" if proba >= 0.5 else "on_time"

    return {
        "prediction": label,
        "late_probability": round(proba, 4),
        "model_version": bundle.get("version", "unknown"),
        "features_used": FEATURE_COLUMNS,
    }
