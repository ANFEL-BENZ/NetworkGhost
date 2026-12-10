# NetworkGhost

NetworkGhost is a local web app for evaluating network-flow anomaly detection. Upload a CSV, choose a model, inspect the predictions and evaluation metrics, and export the results as CSV or PDF.

The app supports Isolation Forest, DBSCAN, Local Outlier Factor (LOF), CHARM, FP-Growth, and One-Class SVM.

## Prerequisites

- Git and Git LFS for the pretrained model files
- Python 3.14, used for the backend setup below
- Node.js 22.12 or newer and npm. PDF export uses Puppeteer, which normally downloads Chrome during installation.

## Clone the repository

```bash
git lfs install
git clone https://github.com/bouhafsrim/NetworkGhost.git
cd NetworkGhost
git lfs pull
```

The backend loads the pretrained artifacts from `backend/` on startup. Run `git lfs pull` if the `.pkl` files contain Git LFS pointer text or the backend reports an error loading them. The LOF model alone is about 485 MB.

## Start the backend

From the repository root, run the following in your first terminal.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install fastapi uvicorn python-multipart pandas numpy joblib "scikit-learn==1.9.1"
cd backend
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

On Windows PowerShell, create the environment with `py -3.14 -m venv .venv` and activate it with `.\.venv\Scripts\Activate.ps1`. The remaining commands are the same.

Keep this terminal running. The API documentation is available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

## Start the frontend and PDF service

Open a second terminal at the repository root.

```bash
npm --prefix pdf-service ci
npm --prefix frontend ci
npm --prefix frontend run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The dev script starts Vite on port 5173 and the PDF service on port 3001. Vite proxies prediction requests to the backend on port 8000.

## Run a prediction

1. Upload a network-flow CSV with the numeric feature columns required by the selected model. CICIDS2017 flow CSVs use the expected column names. Datasets are supplied separately from the repository.
2. Select a model and run the prediction. To see a confusion matrix and evaluation metrics, include a `Label` column with `BENIGN` for normal traffic and the original attack labels for attack traffic.
3. Review the results and download the prediction CSV or PDF report. The backend stores generated prediction CSVs in `backend/outputs/`.

For a first run, try `Friday-WorkingHours-Afternoon-DDos.pcap_ISCX.csv` with Isolation Forest. The Friday Morning file contains Bot traffic and produces a different evaluation.

## Repository layout

| Directory | Contents |
| --- | --- |
| `frontend/` | React dashboard and Vite configuration |
| `backend/` | FastAPI endpoints, CSV preprocessing, and saved models |
| `pdf-service/` | Express and Puppeteer PDF export |
| `notebooks/` | Data exploration, training, and evaluation |
| `deployment/` | Standalone prediction and preprocessing modules with model artifacts |
