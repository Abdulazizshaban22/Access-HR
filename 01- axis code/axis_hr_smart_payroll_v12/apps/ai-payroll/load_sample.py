import pandas as pd
from feature_store import init, upsert_ts, upsert_features

def main():
    init()
    ts = pd.read_csv("/app/data/sample_payroll_timeseries.csv")
    feats = pd.read_csv("/app/data/sample_payroll_features.csv")
    upsert_ts(ts)
    upsert_features(feats)
    print("Loaded sample data: ", len(ts), " ts points,", len(feats), " feature rows.")

if __name__ == "__main__":
    main()
