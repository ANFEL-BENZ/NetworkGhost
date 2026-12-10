// Route API calls through Vite's proxy so frontend requests reach the backend.
const API = '/api'

async function request(url, options) {
  const res = await fetch(API + url, options)
  const data = await res.json().catch(() => null)
  console.log("this is the data: ", data)
  if (!res.ok) {
    const detail = typeof data?.detail === 'string' ? data.detail : JSON.stringify(data?.detail)
    throw new Error(detail || `Request failed (${res.status})`)
  }
  return data
}

export function predict(model, file) {
  const body = new FormData()
  body.append('file', file)
  return request(`/predict/${model}`, { method: 'POST', body })
}

const nameOf = (downloadUrl) => encodeURIComponent(downloadUrl.replace('/download/', ''))

export const downloadLink = (downloadUrl) => `${API}/download/${nameOf(downloadUrl)}`

export const getPreview = (downloadUrl, page, size, signal) =>
  request(`/preview/${nameOf(downloadUrl)}?page=${page}&size=${size}`, { signal })

export async function downloadReport(report) {
  const response = await fetch('/pdf/generate-report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(report),
  })
  if (!response.ok) {
    const data = await response.json().catch(() => null)
    if (response.status === 502 || response.status === 503) {
      throw new Error('PDF service is unavailable. Start it with `npm run dev:pdf` from the frontend directory.')
    }
    throw new Error(data?.error || `PDF generation failed (${response.status})`)
  }
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'NetworkGhost-Report.pdf'
  link.click()
  URL.revokeObjectURL(url)
}
