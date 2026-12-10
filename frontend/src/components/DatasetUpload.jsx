import { FileText, Upload, X } from 'lucide-react'

export default function DatasetUpload({ file, onChange }) {
  // Keep the browser File itself so FormData can upload its bytes.
  const pick = (f) => f && onChange(f)

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <h3 className="flex items-center gap-2 text-lg font-medium">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M6.25002 14.3493C6.20384 13.3574 5.51797 13.333 4.58756 13.333C3.15431 13.333 2.91669 13.6714 2.91669 14.9997V16.6663C2.91669 17.9946 3.15431 18.333 4.58756 18.333C5.51797 18.333 6.20383 18.3087 6.25002 17.3167M17.0834 13.333L15.6024 17.2453C15.3279 17.9704 15.1907 18.333 14.9733 18.333C14.756 18.333 14.6187 17.9704 14.3442 17.2453L12.8633 13.333M10.73 13.333H9.7459C9.35264 13.333 9.15601 13.333 9.00091 13.3965C8.4727 13.6125 8.47988 14.1203 8.47988 14.583C8.47988 15.0457 8.4727 15.5536 9.00091 15.7696C9.15601 15.833 9.35265 15.833 9.7459 15.833C10.1392 15.833 10.3358 15.833 10.4909 15.8965C11.0191 16.1125 11.0119 16.6203 11.0119 17.083C11.0119 17.5457 11.0191 18.0536 10.4909 18.2696C10.3358 18.333 10.1392 18.333 9.74591 18.333H8.67408" stroke-width="1.5" stroke-linecap="round" stroke="#141B34"/>
<path d="M16.6666 10.8337V8.88104C16.6666 8.19979 16.6666 7.85916 16.5398 7.55288C16.4129 7.24659 16.1721 7.00573 15.6903 6.52402L11.7432 2.57689C11.3275 2.16116 11.1196 1.95329 10.8621 1.83011C10.8085 1.8045 10.7536 1.78176 10.6976 1.762C10.4284 1.66699 10.1345 1.66699 9.54652 1.66699C6.84233 1.66699 5.49024 1.66699 4.57442 2.40539C4.38941 2.55456 4.22088 2.72309 4.07171 2.9081C3.33331 3.82391 3.33331 5.17601 3.33331 7.8802V10.8337M10.8333 2.08366V2.50033C10.8333 4.85735 10.8333 6.03586 11.5655 6.76809C12.2978 7.50033 13.4763 7.50033 15.8333 7.50033H16.25" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#141B34"/>
</svg>
 Dataset
      </h3>

      {file ? (
        <div className="flex h-16 items-center justify-between gap-2 rounded-2xl border border-line p-3 [corner-shape:squircle] ios-corners ">
          <div className="flex min-w-0 items-center gap-3">
            <span className=" grid size-[39px] shrink-0 place-items-center rounded-[10px] bg-[#EFF6FF] text-primary">
              <FileText size={19} />
            </span>
            <div className="min-w-0">
              <p className="truncate font-medium leading-5">{file.name}</p>
              <p className="text-[13px] leading-[18px] text-[#5B6373]">
                {file.rows && `${file.rows.toLocaleString('en-US')} rows · `}
                {(file.size / 1024 / 1024).toFixed(1)} MB
              </p>
            </div>
          </div>
          <button
            onClick={() => onChange(null)}
            aria-label={`Remove ${file.name}`}
            className="grid size-8 shrink-0 place-items-center rounded- text-[#5B6373] hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            pick(e.dataTransfer.files[0])
          }}
          className="flex h-16 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-muted hover:border-primary"
        >
          <Upload size={18} /> Drop a CSV file or click to upload
          <input type="file" accept=".csv" className="sr-only" onChange={(e) => pick(e.target.files[0])} />
        </label>
      )}
    </div>
  )
}
