"""
SupplySphere-AI — train_model.py
===================================
Trains a small classifier that predicts whether a sales order will be
delivered late (actual_delivery_date > promised_delivery_date), using
only fields known at order-creation time (no leakage from the delivery
outcome itself).

Usage:
    pip install -r ../backend/requirements.txt
    python train_model.py

Writes: saved_model.pkl (a dict with the fitted sklearn Pipeline plus
a version tag and basic eval metrics), used by backend/prediction.py.
"""
import os
import pickle

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import accuracy_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(BASE_DIR, "..", "data", "supply_chain.csv")
MODEL_OUT = os.path.join(BASE_DIR, "saved_model.pkl")

NUMERIC_FEATURES = ["ordered_quantity", "unit_price_usd"]
CATEGORICAL_FEATURES = ["customer_type", "product_category"]
TARGET = "is_late"


def load_training_data():
    df = pd.read_csv(
        CSV_PATH,
        parse_dates=["order_date", "promised_delivery_date", "actual_delivery_date"],
    )
    df = df.dropna(subset=["actual_delivery_date", "promised_delivery_date"])
    df[TARGET] = (df["actual_delivery_date"] > df["promised_delivery_date"]).astype(int)
    return df


def build_pipeline():
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", "passthrough", NUMERIC_FEATURES),
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
        ]
    )
    model = GradientBoostingClassifier(n_estimators=150, max_depth=3, random_state=42)
    return Pipeline(steps=[("preprocess", preprocessor), ("model", model)])


def main():
    print(f"Loading training data from {CSV_PATH} ...")
    df = load_training_data()
    print(f"  {len(df):,} labeled orders  |  late rate: {df[TARGET].mean():.1%}")

    X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y = df[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    pipeline = build_pipeline()
    print("Training GradientBoostingClassifier ...")
    pipeline.fit(X_train, y_train)

    preds = pipeline.predict(X_test)
    proba = pipeline.predict_proba(X_test)[:, 1]
    acc = accuracy_score(y_test, preds)
    try:
        auc = roc_auc_score(y_test, proba)
    except ValueError:
        auc = None

    print(f"  Test accuracy: {acc:.3f}")
    if auc is not None:
        print(f"  Test ROC-AUC:  {auc:.3f}")

    bundle = {
        "pipeline": pipeline,
        "version": "1.0.0",
        "features": NUMERIC_FEATURES + CATEGORICAL_FEATURES,
        "metrics": {"accuracy": round(float(acc), 4), "roc_auc": round(float(auc), 4) if auc else None},
    }
    with open(MODEL_OUT, "wb") as f:
        pickle.dump(bundle, f)
    print(f"Saved model to {MODEL_OUT}")


if __name__ == "__main__":
    main()
