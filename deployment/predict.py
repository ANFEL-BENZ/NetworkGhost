import joblib
import pandas as pd
from pathlib import Path
import json
import numpy as np
from itertools import combinations

#get the path for thid directory containing this script
base_dir = Path(__file__).resolve().parent

#loadibng for iso forest
model = joblib.load(base_dir / "iso_forest.pkl")
scaler = joblib.load(base_dir / "scaler.pkl")
features = joblib.load(base_dir / "features.pkl")
threshold = joblib.load(base_dir / "threshold.pkl")

#loading for dbscan
dbscan_nn = joblib.load(base_dir / "dbscan_nn.pkl")
dbscan_scaler = joblib.load(base_dir / "dbscan_scaler.pkl")
dbscan_core_labels = joblib.load(base_dir / "dbscan_core_labels.pkl")
dbscan_eps = joblib.load(base_dir / "dbscan_eps.pkl")

#loading for lof
lof_model = joblib.load(base_dir / "lof.pkl")
lof_scaler = joblib.load(base_dir / "lof_scaler.pkl")
lof_features = joblib.load(base_dir / "lof_features.pkl")
lof_threshold = joblib.load(base_dir / "lof_threshold.pkl")

# load for charm
charm_path = base_dir / "charm_inference.json"
charm_bundle = json.loads(charm_path.read_text(encoding="utf-8")) if charm_path.is_file() else None
charm_features = charm_bundle["features_or_items"] if charm_bundle else []

# load for fpgrowth
fpgrowth_path = base_dir / "fpgrowth.pkl"
fpgrowth_bundle = (
    joblib.load(fpgrowth_path)
    if fpgrowth_path.is_file()
    else None
)

if fpgrowth_bundle:
    fp_features = fpgrowth_bundle["features"]
    fp_bins = fpgrowth_bundle["bins"]
    fp_pair_support = fpgrowth_bundle["pair_support"]
    fp_threshold = float(fpgrowth_bundle["threshold"])
else:
    fp_features = []
    fp_bins = {}
    fp_pair_support = {}
    fp_threshold = None



# load OCSVM artifacts
ocsvm_model = joblib.load(base_dir / "ocsvm.pkl")
ocsvm_scaler = joblib.load(base_dir / "ocsvm_scaler.pkl")
ocsvm_features = joblib.load(base_dir / "ocsvm_features.pkl")
ocsvm_threshold = joblib.load(base_dir / "ocsvm_threshold.pkl")



def predict_iso_forest(data) :
    data = data.copy()
    #keep only the features used during training
    data = data[features].copy()
    #scale them dooo noooott scale them 
    #data_scaled = scaler.transform(data)
    #calc the anomaly score
    scores = - model.decision_function(data)
    predictions = (scores >= threshold).astype(int)
    results = pd.DataFrame({
        "anomaly scores" : scores ,
        "Predictions"  :["ATTACK" if pred == 1 else "BENIGN" for pred in predictions ]
    })
    return results
    
    
    
def predict_dbscan (data):
    # Load DBSCAN model and required objects
    # Apply its prediction strategy
    # Return predictions
    data = data[features].copy()
    print("Input features:", list(data.columns))
    print("Scaler features:", list(dbscan_scaler.feature_names_in_))
    
    data_scaled = dbscan_scaler.transform(data)
    distances , indices = dbscan_nn.kneighbors(data_scaled)
    scores = distances[:,0]
    labels = dbscan_core_labels[indices[:,0]]
    #the anomaly
    predictions = (scores > dbscan_eps).astype(int)
    
    results = pd.DataFrame({
        "anomaly scores" : scores , "cluster" : labels , "Predictions" : ["ATTACK" if pred == 1 else "BENIGN" for pred in predictions]
    })
    
    return results

def predict_lof(data):
    # Keep only the features used during LOF training
    data = data[lof_features].copy()

    # Apply the same scaler used during training
    data_scaled = lof_scaler.transform(data)

    # Calculate anomaly scores
    scores = -lof_model.score_samples(data_scaled)

    # Classify observations using the saved threshold
    predictions = (scores >= lof_threshold).astype(int)

    results = pd.DataFrame({
        "anomaly scores": scores,
        "Predictions": [
            "ATTACK" if pred == 1 else "BENIGN"
            for pred in predictions
        ]
    })

    return results


def predict_charm(data):
    if charm_bundle is None:
        raise RuntimeError("CHARM is not trained yet. Run the CHARM training notebook and save its bundle to backend/charm_inference.json.")

    values = data[charm_features].to_numpy(dtype=np.float64)
    bin_count = int(charm_bundle["n_bins"])
    encoded = np.empty(values.shape, dtype=np.int32)
    for column, edges in enumerate(charm_bundle["bin_edges"]):
        column_values = values[:, column]
        codes = np.searchsorted(np.asarray(edges, dtype=np.float64), column_values, side="right")
        codes[~np.isfinite(column_values)] = bin_count
        encoded[:, column] = column * (bin_count + 1) + codes + 1

    patterns = [frozenset(pattern) for pattern in charm_bundle["patterns"]]
    by_first_item = {}
    for pattern in patterns:
        by_first_item.setdefault(min(pattern), []).append(pattern)

    scores = np.empty(len(encoded), dtype=np.float64)
    for row_index, row in enumerate(encoded):
        transaction = set(map(int, row))
        covered = set()
        for item in transaction:
            for pattern in by_first_item.get(item, ()):
                if pattern <= transaction:
                    covered.update(pattern)
        scores[row_index] = 1.0 - len(covered) / len(transaction) if transaction else 1.0

    predictions = scores >= float(charm_bundle["threshold"])
    return pd.DataFrame({
        "anomaly scores": scores,
        "Predictions": np.where(predictions, "ATTACK", "BENIGN"),
    })


def predict_fpgrowth(data):
    if fpgrowth_bundle is None:
        raise RuntimeError(
            "FP-Growth bundle not found. Put fpgrowth.pkl beside predict.py."
        )

    missing = [feature for feature in fp_features if feature not in data.columns]
    if missing:
        raise ValueError(f"Missing FP-Growth features: {missing}")

    binned = pd.DataFrame(index=data.index)

    for column in fp_features:
        bins = fp_bins[column]
        labels = [f"Q{i + 1}" for i in range(len(bins) - 1)]
        binned[column] = pd.cut(
            pd.to_numeric(data[column], errors="coerce"),
            bins=bins,
            labels=labels,
            include_lowest=True,
        )

    scores = []
    for row in binned.itertuples(index=False, name=None):
        if any(pd.isna(value) for value in row):
            raise ValueError("FP-Growth input contains values that could not be binned.")

        transaction = [
            f"{column}_{value}"
            for column, value in zip(fp_features, row)
        ]
        pair_scores = [
            fp_pair_support.get(frozenset(pair), 0.0)
            for pair in combinations(transaction, 2)
        ]
        scores.append(1.0 - float(np.mean(pair_scores)))

    scores = np.asarray(scores, dtype=np.float64)
    predictions = scores > fp_threshold  # Matches your notebook's threshold rule.

    return pd.DataFrame({
        "anomaly scores": scores,
        "Predictions": np.where(predictions, "ATTACK", "BENIGN"),
    })
    
    
    

def predict_ocsvm(data):

    # Keep only the required features in training order
    missing = set(ocsvm_features) - set(data.columns)

    if missing:
        raise ValueError(f"Missing required features: {missing}")

    X = data[ocsvm_features].copy()

    # Handle invalid values
    X = X.replace([np.inf, -np.inf], np.nan)

    if X.isna().any().any():
        raise ValueError("Input contains missing or infinite values.")

    # Scale using the training scaler
    X_scaled = ocsvm_scaler.transform(X)

    # Calculate anomaly scores
    scores = -ocsvm_model.decision_function(X_scaled)

    # Apply the saved threshold
    predictions = (scores > ocsvm_threshold).astype(int)

    return pd.DataFrame({
        "anomaly scores": scores,
        "Predictions": np.where(scores > ocsvm_threshold, "ATTACK", "BENIGN"),
    })

