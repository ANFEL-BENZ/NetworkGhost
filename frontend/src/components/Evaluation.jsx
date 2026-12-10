const int = (n) => Number(n || 0).toLocaleString('en-US')
const pct = (v) => `${(Number(v || 0) * 100).toFixed(2)}%`

const METRICS = [
  { id: 'accuracy', label: 'Accuracy', hint: 'Correct predictions / all flows' },
  { id: 'precision', label: 'Precision', hint: 'Flagged flows that are real attacks' },
  { id: 'recall', label: 'Recall', hint: 'Real attacks that were caught' },
  { id: 'f1_score', label: 'F1 Score', hint: 'Balance of precision and recall' },
  { id: 'specificity', label: 'Specificity', hint: 'Benign flows correctly left alone' },
  { id: 'false_positive_rate', label: 'False Positive Rate', hint: 'Benign flows wrongly flagged', bad: true },
]

function Cell({ code, title, value, total, good }) {
  const tone = good
    ? 'bg-[#ECF9F0] text-success border-[#CDEBD7]'
    : 'bg-[#FFE2E2] text-danger border-[#F8C9C9]'
  return (
    <div className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 ${tone}`}>
      <div className="flex items-center justify-between text-sm font-medium">
        <span>{title}</span>
        <span className="rounded-md bg-white/70 px-2 py-0.5 text-xs font-semibold">{code}</span>
      </div>
      <div>
        <p className="text-2xl font-semibold leading-8 text-[#1F2937]">{int(value)}</p>
        <p className="text-sm text-muted">{total ? ((value / total) * 100).toFixed(2) : '0.00'}% of flows</p>
      </div>
    </div>
  )
}

function MetricCard({ label, hint, value, bad }) {
  const v = Number(value || 0)
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line p-5">
      <div>
        <p className="leading-5 text-muted">{label}</p>
        <p className="text-xl font-medium leading-7 text-[#1F2937]">{pct(v)}</p>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[#F3F4F6]" role="presentation">
        <div
          className={`h-full rounded-full ${bad ? 'bg-danger' : 'bg-primary'}`}
          style={{ width: `${Math.min(100, Math.max(0, v * 100))}%` }}
        />
      </div>
      <p className="text-xs leading-4 text-muted">{hint}</p>
    </div>
  )
}

export default function Evaluation({ evaluation }) {
  if (!evaluation?.available) {
    return (
      <section className="rounded-2xl border border-line bg-white p-5 text-muted">
        Evaluation metrics are not available for this dataset.
      </section>
    )
  }

  const { TP, TN, FP, FN } = evaluation.confusion_matrix
  const total = evaluation.evaluated_flows || TP + TN + FP + FN
  const m = evaluation.metrics

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5">
      <h2 className="flex items-center gap-2 text-lg font-medium">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="black" strokeWidth="1.5" />
          <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="black" strokeWidth="1.5" />
          <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="black" strokeWidth="1.5" />
          <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="black" strokeWidth="1.5" />
        </svg>
        Model Evaluation
      </h2>

      <div className="grid gap-5 lg:grid-cols-[530fr_842fr]">
        {/* Confusion matrix */}
        <div className="flex min-w-0 flex-col gap-4 rounded-2xl border border-line p-7 shadow-[0_0_30px_rgba(0,0,0,0.04)]">
          <div className="grid grid-cols-[auto_1fr_1fr] gap-3">
            <span />
            <p className="text-center text-sm font-medium text-muted">Predicted Benign</p>
            <p className="text-center text-sm font-medium text-muted">Predicted Attack</p>

            <p className="flex items-center text-sm font-medium text-muted [writing-mode:vertical-rl] rotate-180 justify-center">Actual Benign</p>
            <Cell code="TN" title="True Negative" value={TN} total={total} good />
            <Cell code="FP" title="False Positive" value={FP} total={total} />

            <p className="flex items-center text-sm font-medium text-muted [writing-mode:vertical-rl] rotate-180 justify-center">Actual Attack</p>
            <Cell code="FN" title="False Negative" value={FN} total={total} />
            <Cell code="TP" title="True Positive" value={TP} total={total} good />
          </div>
          <h3 className="text-center font-medium">Confusion Matrix</h3>
        </div>

        {/* Metrics */}
        <div className="flex min-w-0 flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {METRICS.map(({ id, ...item }) => (
              <MetricCard key={id} {...item} value={m[id]} />
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              ['Evaluated Flows', evaluation.evaluated_flows],
              ['Correct Predictions', evaluation.correct_predictions],
              ['Incorrect Predictions', evaluation.incorrect_predictions],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-line p-5">
                <p className="leading-5 text-muted">{label}</p>
                <p className="font-medium leading-6 text-[#1F2937]">{int(value)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
