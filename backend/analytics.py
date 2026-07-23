"""
SupplySphere-AI — analytics.py
================================
Pure functions that recompute the same kinds of metrics baked into
data/processed_data.json, but live from data/supply_chain.csv. Kept
separate from app.py so they can also be imported from ml/train_model.py
or a notebook without spinning up the Flask server.
"""
import pandas as pd


def _load(csv_path):
    df = pd.read_csv(csv_path, parse_dates=["order_date", "promised_delivery_date", "actual_delivery_date"])
    return df


def headline_kpis(csv_path):
    """Revenue, on-time-in-full rate, and order counts from the raw sales data."""
    df = _load(csv_path)

    total_revenue = float(df["total_value_usd"].sum())
    n_orders = int(len(df))

    delivered = df.dropna(subset=["actual_delivery_date", "promised_delivery_date"])
    on_time = delivered["actual_delivery_date"] <= delivered["promised_delivery_date"]
    on_time_pct = float(round(on_time.mean() * 100, 1)) if len(delivered) else None

    by_category = (
        df.groupby("product_category")["total_value_usd"]
        .sum()
        .sort_values(ascending=False)
        .round(2)
        .to_dict()
    )

    by_customer_type = (
        df.groupby("customer_type")["total_value_usd"]
        .sum()
        .round(2)
        .to_dict()
    )

    return {
        "total_revenue": round(total_revenue, 2),
        "n_orders": n_orders,
        "on_time_pct": on_time_pct,
        "revenue_by_category": by_category,
        "revenue_by_customer_type": by_customer_type,
    }


def supplier_scorecard(csv_path):
    """
    supply_chain.csv is sales-order-centric (customer-facing), so a true
    supplier scorecard needs purchase_orders.csv. This helper degrades
    gracefully: if only supply_chain.csv is available it returns customer
    on-time performance instead, which uses the same delivered-vs-promised
    logic and is useful as a stand-in demo endpoint.
    """
    df = _load(csv_path)
    delivered = df.dropna(subset=["actual_delivery_date", "promised_delivery_date"]).copy()
    delivered["on_time"] = delivered["actual_delivery_date"] <= delivered["promised_delivery_date"]
    delivered["delay_days"] = (
        delivered["actual_delivery_date"] - delivered["promised_delivery_date"]
    ).dt.total_seconds() / 86400.0

    grouped = (
        delivered.groupby("customer_name")
        .agg(
            orders=("so_number", "count"),
            spend=("total_value_usd", "sum"),
            on_time_pct=("on_time", lambda s: round(s.mean() * 100, 1)),
            avg_delay_days=("delay_days", lambda s: round(s.mean(), 2)),
        )
        .sort_values("spend", ascending=False)
        .head(25)
        .reset_index()
    )
    grouped["spend"] = grouped["spend"].round(2)
    return grouped.to_dict(orient="records")


def abc_classification(csv_path):
    """Simple ABC (Pareto) classification of products by revenue contribution."""
    df = _load(csv_path)
    rev = df.groupby("product_name")["total_value_usd"].sum().sort_values(ascending=False)
    cum_pct = (rev.cumsum() / rev.sum() * 100)

    def classify(pct):
        if pct <= 80:
            return "A"
        if pct <= 95:
            return "B"
        return "C"

    classes = cum_pct.apply(classify)
    summary = classes.value_counts().to_dict()
    return {"class_counts": summary}
