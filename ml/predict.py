"""
SupplySphere-AI — predict.py
==============================
Standalone CLI for scoring a single order against saved_model.pkl,
without going through the Flask API. Handy for quick checks after
retraining.

Usage:
    python predict.py --qty 250 --price 4.20 --customer-type Retailer --category Snacks
"""
import argparse
import os
import pickle

import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "saved_model.pkl")


def parse_args():
    p = argparse.ArgumentParser(description="Predict late-delivery probability for a sales order.")
    p.add_argument("--qty", type=int, required=True, dest="ordered_quantity")
    p.add_argument("--price", type=float, required=True, dest="unit_price_usd")
    p.add_argument("--customer-type", type=str, required=True, dest="customer_type",
                    choices=["Retailer", "Wholesaler", "E-commerce"])
    p.add_argument("--category", type=str, required=True, dest="product_category")
    return p.parse_args()


def main():
    args = parse_args()

    if not os.path.exists(MODEL_PATH):
        raise SystemExit("saved_model.pkl not found — run `python train_model.py` first.")

    with open(MODEL_PATH, "rb") as f:
        bundle = pickle.load(f)

    row = pd.DataFrame([{
        "ordered_quantity": args.ordered_quantity,
        "unit_price_usd": args.unit_price_usd,
        "customer_type": args.customer_type,
        "product_category": args.product_category,
    }])

    proba = bundle["pipeline"].predict_proba(row)[0][1]
    label = "LATE" if proba >= 0.5 else "ON TIME"

    print(f"Prediction:        {label}")
    print(f"Late probability:  {proba:.1%}")
    print(f"Model version:     {bundle.get('version', 'unknown')}")


if __name__ == "__main__":
    main()
