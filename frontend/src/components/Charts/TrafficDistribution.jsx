import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

function Legend({ color, children }) {
  return (
    <span className="flex items-center gap-1.5 text-xs">
      <span className="h-2.5 w-3.5" style={{ background: color }} />
      {children}
    </span>
  )
}

export default function TrafficDistribution({ benign, attacks }) {
  const total = benign + attacks
  const percent = (n) => ((n / total) * 100).toFixed(2)
  const data = [
    { name: 'Attack', value: attacks, color: '#D64545' },
    { name: 'Benign', value: benign, color: '#3969C7' },
  ]

  return (
    <div className="flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-line p-7 shadow-[0_0_30px_rgba(0,0,0,0.04)]">
      <div className="flex justify-center gap-4">
        <Legend color="#3969C7">Benign Networks</Legend>
        <Legend color="#D64545">Attack Networks</Legend>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Legend color="#3969C7">Benign: {percent(benign)}%</Legend>
        <div className="relative size-[180px] shrink-0">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data} dataKey="value" innerRadius={67} outerRadius={89} startAngle={90} endAngle={-270} stroke="none">
                {data.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => v.toLocaleString('en-US')} />
            </PieChart>
          </ResponsiveContainer>
          <span className="pointer-events-none absolute inset-0 grid place-items-center text-xl font-medium">
            {total.toLocaleString('en-US')}
          </span>
        </div>
        <Legend color="#D64545">Attack: {percent(attacks)}%</Legend>
      </div>

      <h3 className="text-center font-medium">Traffic Distribution</h3>
    </div>
  )
}
