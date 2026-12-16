import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function Trend({ rows, keys, colors, band, height = 220 }: { rows: object[]; keys: string[]; colors?: string[]; band?: [number | undefined, number | undefined]; height?: number }) {
  if (rows.length < 2) return <p className="muted">Add at least two entries to see a trend.</p>
  const [lo, hi] = band ?? []
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
        <XAxis dataKey="date" fontSize={11} />
        <YAxis domain={['auto', 'auto']} fontSize={11} />
        <Tooltip />
        {(lo !== undefined || hi !== undefined) && <ReferenceArea y1={lo} y2={hi} fill="#4caf50" fillOpacity={0.12} />}
        {keys.map((k, i) => <Line key={k} dataKey={k} stroke={colors?.[i] ?? '#d6336c'} connectNulls />)}
      </LineChart>
    </ResponsiveContainer>
  )
}
