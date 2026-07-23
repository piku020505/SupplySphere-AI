"""
SupplySphere-AI — Backend API
==============================
Flask application that serves the pre-computed dashboard dataset
(data/processed_data.json) plus a handful of live endpoints that
recompute analytics on demand from data/supply_chain.csv, and a
simple prediction endpoint backed by the model in ml/saved_model.pkl.

Run:
    pip install -r requirements.txt
    python app.py
    -> http://localhost:5000

Endpoints:
    GET  /api/dashboard              full pre-computed dashboard payload
    GET  /api/dashboard/<section>     a single top-level section (e.g. "sales")
    GET  /api/health                 service + data health check
    GET  /api/analytics/suppliers    live-recomputed supplier scorecard
    GET  /api/analytics/kpis         live-recomputed headline KPIs
    POST /api/predict/late-delivery  predicts probability a sales order
                                      will be delivered late
"""
from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import os

import analytics
import prediction

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "..", "data", "processed_data.json")
CSV_PATH = os.path.join(BASE_DIR, "..", "data", "supply_chain.csv")

app = Flask(__name__)
CORS(app)  # allow the static frontend (served separately) to call this API

_dashboard_cache = None


def load_dashboard():
    global _dashboard_cache
    if _dashboard_cache is None:
        with open(DATA_PATH, "r", encoding="utf-8") as f:
            _dashboard_cache = json.load(f)
    return _dashboard_cache


@app.route("/api/health")
def health():
    ok = os.path.exists(DATA_PATH)
    return jsonify({
        "status": "ok" if ok else "degraded",
        "data_file_found": ok,
        "csv_file_found": os.path.exists(CSV_PATH),
    })


@app.route("/api/dashboard")
def dashboard():
    return jsonify(load_dashboard())


@app.route("/api/dashboard/<section>")
def dashboard_section(section):
    data = load_dashboard()
    if section not in data:
        return jsonify({"error": f"Unknown section '{section}'", "available": list(data.keys())}), 404
    return jsonify(data[section])


@app.route("/api/analytics/suppliers")
def suppliers_live():
    """Recompute supplier reliability/on-time rankings from the raw CSV."""
    try:
        result = analytics.supplier_scorecard(CSV_PATH)
    except FileNotFoundError:
        return jsonify({"error": "supply_chain.csv not found — run from the project root"}), 500
    return jsonify(result)


@app.route("/api/analytics/kpis")
def kpis_live():
    """Recompute headline KPIs (revenue, OTIF, etc.) from the raw CSV."""
    try:
        result = analytics.headline_kpis(CSV_PATH)
    except FileNotFoundError:
        return jsonify({"error": "supply_chain.csv not found — run from the project root"}), 500
    return jsonify(result)


@app.route("/api/predict/late-delivery", methods=["POST"])
def predict_late_delivery():
    """
    Predict the probability a sales order will be delivered late.

    Expected JSON body:
        {
          "ordered_quantity": 120,
          "unit_price_usd": 4.5,
          "customer_type": "Retailer",
          "product_category": "Snacks"
        }
    """
    payload = request.get_json(silent=True) or {}
    try:
        result = prediction.predict_late_delivery(payload)
    except Exception as exc:  # noqa: BLE001 — surface a clean 400 to the client
        return jsonify({"error": str(exc)}), 400
    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
