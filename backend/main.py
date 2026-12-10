from fastapi import FastAPI , UploadFile , File , HTTPException
import json , predict
import pandas as pd 
from preprocessing import clean_data
from pathlib import Path
import uuid
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
import numpy as np

app = FastAPI(title="NetworkGhost API" , description="Network intrusion detection using ML")
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_methods=["*"],
    allow_headers=["*"],
)

batch_size = 50_000
output_dir = Path(__file__).resolve().parent / "outputs"
output_dir.mkdir(exist_ok=True)



@app.get('/')
def home() : 
    return{"message": "Welcome to NetworkGhost API"}




@app.post("/predict/{model_name}")
async def make_prediction ( model_name : str , file : UploadFile = File(...)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400 , detail="please upload a CSV file")
    if model_name not in ["isolation_forest", "dbscan", "lof", "charm" , "fpgrowth" , "ocsvm"]:
        raise HTTPException( status_code=400, detail="unknown model. choose isolation_forest, dbscan, lof , charm , fpgrowth or ocsvm" )
    if model_name == "charm" and predict.charm_bundle is None:
        raise HTTPException(status_code=503, detail="CHARM is not trained yet. Run the CHARM training notebook first.")

    original_filename = Path(file.filename).stem
    output_filename = f"{original_filename}_{uuid.uuid4().hex[:8]}_predictions.csv"
    output_path = output_dir / output_filename
    
    total_rows = 0
    valid_rows = 0
    benign_count = 0
    attack_count = 0
    score_chunks = []
    cleaning_report = {
        "original_rows": 0,
        "missing_rows": 0,
        "infinite_rows": 0,
        "negative_duration_rows": 0,
        "removed_rows": 0,
        "valid_rows": 0
    }
    row_offset = 0
    
    
    # evaluation counters
    has_ground_truth = None
    evaluation_rows = 0

    TP = 0
    TN = 0
    FP = 0
    FN = 0
        
    try:
        with open(output_path, "w", newline="") as output_file:
            for chunk in pd.read_csv( file.file, chunksize=batch_size):
                total_rows += len(chunk)
                required_features = (
                    predict.lof_features if model_name == "lof"
                    else predict.charm_features if model_name == "charm"
                    else predict.fp_features if model_name == "fpgrowth"
                    else predict.ocsvm_features if model_name =="ocsvm"
                    else predict.features
                )
                cleaned_data, cleaned_labels, report = clean_data( chunk, required_features)
                
                
                print("IF features:", len(predict.features))
                print("LOF features:", len(predict.lof_features))

                print("Same features and order:",
                    predict.features == predict.lof_features)
                
                
                
                chunk_has_labels = cleaned_labels is not None

                if has_ground_truth is None:
                    has_ground_truth = chunk_has_labels
                elif has_ground_truth != chunk_has_labels:
                    raise ValueError(
                        "The Label column must be present in all chunks or absent in all chunks."
                    )
                
                if has_ground_truth is None:
                    has_ground_truth = cleaned_labels is not None
                
                for key in cleaning_report: cleaning_report[key] += report[key]
                
                if cleaned_data.empty:
                    row_offset += len(chunk)
                    continue
                
                if model_name == "isolation_forest":
                    results = predict.predict_iso_forest(cleaned_data)

                elif model_name == "dbscan":
                    results = predict.predict_dbscan(cleaned_data)

                elif model_name == "lof":
                    results = predict.predict_lof(cleaned_data)
                elif model_name == "charm":
                    results = predict.predict_charm(cleaned_data)
                elif model_name == "fpgrowth":
                    results = predict.predict_fpgrowth(cleaned_data)
                elif model_name == "ocsvm":
                    results = predict.predict_ocsvm(cleaned_data)
                else : raise HTTPException(status_code=400 , detail="unknown model, choose isolation_forest or dbscan !!!" )
                
                if cleaned_labels is not None :
                    actual = (cleaned_labels.str.upper() != "BENIGN").to_numpy()
                    predicted = (results["Predictions"] == "ATTACK").to_numpy()
                    TP += int(np.sum(actual & predicted))
                    TN += int(np.sum(~actual & ~predicted))
                    FP += int(np.sum(~actual & predicted))
                    FN += int(np.sum(actual & ~predicted))

                    evaluation_rows += len(actual)
                #+1 for the header , +1 cause df starts with index 0 and we have to calc starting from 1
                results.insert(0,"row_number" , cleaned_data.index + row_offset + 2)
                benign_count += int((results["Predictions"] == "BENIGN").sum())
                attack_count += int((results["Predictions"] == "ATTACK").sum())
                score_chunks.append(results["anomaly scores"].to_numpy(dtype=float))
                valid_rows += len(results)
                results.to_csv( output_file, index=False, header=(valid_rows == len(results)))

                row_offset += len(chunk)
        

        if valid_rows == 0:
            raise HTTPException(status_code=422, detail="no valid rows remain after cleaning")

        counts, edges = np.histogram(np.concatenate(score_chunks), bins=24)
        score_distribution = [
            {
                "score": float((edges[i] + edges[i + 1]) / 2),
                "range": f"{edges[i]:.4g}–{edges[i + 1]:.4g}",
                "count": int(counts[i]),
            }
            for i in range(len(counts))
        ]
        
        
        # Calculate evaluation metrics when ground-truth labels exist
        evaluation = None

        if has_ground_truth:

            correct_predictions = TP + TN
            incorrect_predictions = FP + FN

            accuracy = (
                correct_predictions / evaluation_rows
                if evaluation_rows else 0
            )

            precision = (
                TP / (TP + FP)
                if (TP + FP) else 0
            )

            recall = (
                TP / (TP + FN)
                if (TP + FN) else 0
            )

            f1_score = (
                2 * precision * recall / (precision + recall)
                if (precision + recall) else 0
            )

            specificity = (
                TN / (TN + FP)
                if (TN + FP) else 0
            )

            false_positive_rate = (
                FP / (FP + TN)
                if (FP + TN) else 0
            )

            evaluation = {
                "available": True,
                "evaluated_flows": evaluation_rows,
                "confusion_matrix": {
                    "TP": TP,
                    "TN": TN,
                    "FP": FP,
                    "FN": FN
                },

                "correct_predictions": correct_predictions,
                "incorrect_predictions": incorrect_predictions,

                "metrics": {
                    "accuracy": round(accuracy, 4),
                    "precision": round(precision, 4),
                    "recall": round(recall, 4),
                    "f1_score": round(f1_score, 4),
                    "specificity": round(specificity, 4),
                    "false_positive_rate": round( false_positive_rate, 4)
                }
            }

        else:
            evaluation = {
                "available": False,
                "message": "Ground-truth labels are not available."
            }

        
        
        return {
            "model": model_name,
            "total_flows": total_rows,
            "valid_flows": valid_rows,
            "benign": benign_count,
            "attacks": attack_count,
            "cleaning_report": cleaning_report,
            "score_distribution": score_distribution,
            "evaluation": evaluation,
            "download_url": f"/download/{output_filename}"
        }
        
    except HTTPException:
        if output_path.exists():
            output_path.unlink()
        raise
    except Exception as e:
        if output_path.exists(): output_path.unlink()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        await file.close()




@app.get("/preview/{filename}")
def preview_predictions(filename: str, page: int = 1, size: int = 5):
    if page < 1 or size < 1 or size > 100:
        raise HTTPException(status_code=400, detail="page must be positive and size must be between 1 and 100")

    safe_filename = Path(filename).name
    file_path = output_dir / safe_filename
    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="prediction file not found")

    start = (page - 1) * size
    rows = pd.read_csv(
        file_path,
        skiprows=range(1, start + 1),
        nrows=size,
        usecols=["row_number", "Predictions"],
    )
    return {"page": page, "rows": rows.to_dict(orient="records")}


@app.get("/download/{filename}")
def download_predictions(filename: str):
    safe_filename = Path(filename).name
    file_path = output_dir / safe_filename
    if not file_path.is_file():
        raise HTTPException( status_code=404, detail="prediction file not found")
    return FileResponse(
        path=file_path, filename=safe_filename,  media_type="text/csv"
    )
