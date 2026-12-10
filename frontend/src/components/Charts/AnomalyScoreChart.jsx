import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export default function AnomalyScoreChart({ data = [] }) {
  const formatCount = (value) =>
    new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value)

  return (
    <div className="flex min-h-[300px] min-w-0 flex-col gap-5 rounded-2xl border border-line p-7">
      {data.length ? (
        <div className="h-[230px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 12 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="score"
                type="number"
                domain={['dataMin', 'dataMax']}
                tickFormatter={(value) => Number(value).toPrecision(3)}
                tick={{ fontSize: 11 }}
                minTickGap={24}
                tickMargin={8}
              />
              <YAxis
                allowDecimals={false}
                tickFormatter={formatCount}
                tick={{ fontSize: 11 }}
                tickMargin={8}
                width={54}
              />
              <Tooltip
                labelFormatter={(_, payload) => payload?.[0]?.payload?.range ?? 'Score'}
                formatter={(value) => [Number(value).toLocaleString('en-US'), 'Flows']}
              />
              <Bar dataKey="count" fill="#3969C7" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="m-auto text-center text-muted">Score data is unavailable for this result.</p>
      )}
      <h3 className="text-center font-medium">Anomaly Score Distribution</h3>
    </div>
  )
}
