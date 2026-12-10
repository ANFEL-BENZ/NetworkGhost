import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, TableProperties } from 'lucide-react'
import { getPreview } from '../api'

const PER_PAGE = 5

export default function PredictionsTable({ total, downloadUrl }) {
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ page: 0, rows: [], error: '' })
  const pages = Math.ceil(total / PER_PAGE)
  const start = (page - 1) * PER_PAGE
  const loading = data.page !== page
  const rows = loading ? [] : data.rows

  useEffect(() => {
    const controller = new AbortController()
    getPreview(downloadUrl, page, PER_PAGE, controller.signal)
      .then((res) => setData({ page, rows: res.rows, error: '' }))
      .catch((e) => {
        if (e.name !== 'AbortError') setData({ page, rows: [], error: e.message })
      })
    return () => controller.abort()
  }, [downloadUrl, page])

  // Sliding window of 5 page numbers
  const first = Math.max(1, Math.min(page - 2, pages - 4))
  const numbers = Array.from({ length: Math.min(5, pages) }, (_, i) => first + i)

  const btn = 'flex h-10 min-w-10 items-center justify-center gap-1 rounded-lg border border-line px-3 text-sm font-medium disabled:text-muted'
  const pageBtn = (n) => (
    <button key={n} onClick={() => setPage(n)} className={`${btn} ${n === page ? 'border-primary bg-primary text-white' : ''}`}>
      {n.toLocaleString('en-US')}
    </button>
  )

  return (
    <section className="flex min-w-0 flex-col gap-6 rounded-2xl border border-line bg-white p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-medium">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M10.0001 17.9163C6.26815 17.9163 4.40217 17.9163 3.2428 16.757C2.08344 15.5976 2.08344 13.7316 2.08344 9.99968C2.08344 6.26772 2.08344 4.40175 3.2428 3.24238C4.40217 2.08301 6.26815 2.08301 10.0001 2.08301C13.7321 2.08301 15.598 2.08301 16.7574 3.24238C17.9168 4.40175 17.9168 6.26772 17.9168 9.99968C17.9168 13.7316 17.9168 15.5976 16.7574 16.757C15.598 17.9163 13.7321 17.9163 10.0001 17.9163Z" stroke-width="1.5" stroke="#141B34"/>
<path d="M2.08331 6.66699L17.9166 6.66699" stroke-width="1.5" stroke-linejoin="round" stroke="#141B34"/>
<path d="M9.16665 14.167L14.1666 14.167M5.83331 14.167L6.66665 14.167" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#141B34"/>
<path d="M9.16665 10.833L14.1666 10.833M5.83331 10.833L6.66665 10.833" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#141B34"/>
</svg>
 Predictions Preview
        </h2>
        <p className="text-sm text-muted">
          Showing {(start + 1).toLocaleString('en-US')} – {Math.min(start + PER_PAGE, total).toLocaleString('en-US')} of {total.toLocaleString('en-US')} flows
        </p>
      </div>

      <table className="w-full text-center text-sm">
        <thead className="bg-[#F3F4F6]">
          <tr>
            <th className="w-1/2 rounded-l-lg py-3 font-medium">CSV row</th>
            <th className="rounded-r-lg font-medium">Prediction</th>
          </tr>
        </thead>
        <tbody>
          {(loading || data.error) && (
            <tr>
              <td colSpan={2} className="py-6 text-muted">{loading ? 'Loading…' : data.error}</td>
            </tr>
          )}
          {rows.map((row) => {
            const bad = row.Predictions === 'ATTACK'
            return (
              <tr key={row.row_number} className="border-b border-line/60 last:border-0">
                <td className="py-3.5">{row.row_number.toLocaleString('en-US')}</td>
                <td>
                  <span className={`inline-block rounded-md px-4 py-1 text-xs font-medium ${bad ? 'bg-[#FFE2E2] text-danger' : 'bg-[#ECF9F0] text-success'}`}>
                    {bad ? 'Attack' : 'Benign'}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
        <button className={`${btn} mr-3`} disabled={page === 1} onClick={() => setPage(page - 1)}>
          <ChevronLeft size={16} /> Previous
        </button>
        {numbers.map(pageBtn)}
        {numbers.at(-1) < pages && (
          <>
            <span className="text-muted">…</span>
            {pageBtn(pages)}
          </>
        )}
        <button className={`${btn} ml-3 text-primary`} disabled={page === pages} onClick={() => setPage(page + 1)}>
          Next <ChevronRight size={16} />
        </button>
      </nav>
    </section>
  )
}
