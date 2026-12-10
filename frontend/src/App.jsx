import { useState } from "react";
import { LoaderCircle} from "lucide-react";
import { predict } from "./api";
import Header from "./components/Header";
import DatasetUpload from "./components/DatasetUpload";
import ModelSelector from "./components/ModelSelector";
import ResultsSummary from "./components/ResultsSummary";
import AnomalyScoreChart from "./components/Charts/AnomalyScoreChart";
import TrafficDistribution from "./components/Charts/TrafficDistribution";
import PredictionsTable from "./components/PredictionsTable";
import Exports from "./components/Exports";
import Report from "./components/Report";
import Evaluation from "./components/Evaluation";

export default function App() {
  if (window.location.pathname === "/report") return <Report />;
  const [file, setFile] = useState(null);
  const [model, setModel] = useState("isolation_forest");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Old results no longer match once the file or model changes
  const change = (setter) => (value) => {
    setter(value);
    setResult(null);
    setError("");
  };

  async function run() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      setResult(await predict(model, file));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-[1496px] flex-col gap-[30px] p-4 md:p-8">
      <Header />

      <fieldset
        disabled={loading}
        className="flex min-w-0 flex-col gap-[18px] rounded-2xl border border-line bg-white p-5 lg:flex-row lg:items-end"
      >
        <DatasetUpload file={file} onChange={change(setFile)} />
        <ModelSelector value={model} onChange={change(setModel)} />
        <button
          disabled={!file || loading}
          onClick={run}
          className="mb-3.5 flex h-9 w-full items-center justify-center gap-2 whitespace-nowrap rounded-[11px] bg-primary px-4 font-medium text-white hover:brightness-110 disabled:opacity-50 lg:w-auto lg:shrink-0"
        >
          {loading ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M11.2715 14.1967C14.0556 12.615 15.4477 11.8242 15.7422 10.705C15.8638 10.243 15.8638 9.75699 15.7422 9.29502C15.4477 8.17583 14.0556 7.38497 11.2715 5.80327C8.58012 4.27423 7.23442 3.50971 6.14994 3.81702C5.70158 3.94407 5.29307 4.18537 4.96362 4.51777C4.16675 5.32175 4.16675 6.88117 4.16675 10C4.16675 13.1188 4.16675 14.6783 4.96362 15.4822C5.29307 15.8146 5.70158 16.0559 6.14994 16.183C7.23442 16.4903 8.58012 15.7258 11.2715 14.1967Z"
                stroke-width="1.5"
                stroke-linejoin="round"
                stroke="white"
              />
            </svg>
          )}
          {loading ? "Analyzing…" : "Run Detection"}
        </button>
      </fieldset>

      {error && (
        <p role="alert" className="rounded-2xl bg-[#FFE2E2] p-4 text-danger">
          {error}
        </p>
      )}

      {result && (
        <>
          <section className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5">
            <h2 className="flex items-center gap-2 text-lg font-medium">
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M5 16.6663V3.33301M15 16.6663V13.333M10 16.6663V8.33301"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="black"
                />
              </svg>
              Results
            </h2>
            <ResultsSummary
              total={result.total_flows}
              valid={result.valid_flows}
              normal={result.benign}
              attacks={result.attacks}
            />
            {result.cleaning_report.removed_rows > 0 && (
              <p className="text-sm text-muted">
                {result.cleaning_report.removed_rows.toLocaleString("en-US")}{" "}
                rows were removed during cleaning. The detection rate uses the{" "}
                {result.valid_flows.toLocaleString("en-US")} valid flows.
              </p>
            )}
            <div className="grid gap-5 lg:grid-cols-[842fr_530fr]">
              <AnomalyScoreChart data={result.score_distribution} />
              <TrafficDistribution
                benign={result.benign}
                attacks={result.attacks}
              />
            </div>
          </section>

          <Evaluation evaluation={result.evaluation} />

          <div className="grid gap-[30px] lg:grid-cols-[879fr_523fr]">
            <PredictionsTable
              key={result.download_url}
              total={result.valid_flows}
              downloadUrl={result.download_url}
            />
            <Exports downloadUrl={result.download_url} report={result} />
          </div>
        </>
      )}
    </main>
  );
}