import { Bot, ChevronDown } from 'lucide-react'

// value = the name FastAPI expects
const models = [
  { value: 'isolation_forest', label: 'Isolation Forest' },
  { value: 'dbscan', label: 'DBSCAN' },
  { value: 'charm', label: 'CHARM' },
  { value: 'fpgrowth', label: 'FPGROWTH' },
  { value: 'lof', label: 'LOF' },
  { value: 'ocsvm', label: 'One Class SVM' },
]

export default function ModelSelector({ value, onChange }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <label htmlFor="model" className="flex items-center gap-2 text-lg font-medium">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M6.51519 18.3337H13.4849C14.1186 18.3337 14.4355 18.3337 14.6981 18.2765C15.6545 18.0685 16.4015 17.3215 16.6096 16.3651C16.6667 16.1024 16.6667 15.7856 16.6667 15.1518V13.3337C16.6667 9.65176 13.6819 6.66699 10 6.66699C6.31814 6.66699 3.33337 9.65176 3.33337 13.3337V15.1518C3.33337 15.7856 3.33337 16.1024 3.39051 16.3651C3.59856 17.3215 4.34557 18.0685 5.30196 18.2765C5.5646 18.3337 5.88146 18.3337 6.51519 18.3337Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#141B34"/>
<path d="M10 6.66699V4.16699" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#141B34"/>
<circle cx="10" cy="2.91699" r="1.25" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#141B34"/>
<path d="M7.5 10.833V11.6663M12.5 10.833V11.6663" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#141B34"/>
<path d="M3.33337 15.417H6.74888C7.21817 15.417 7.6564 15.1825 7.91671 14.792C8.17702 14.4015 8.61525 14.167 9.08453 14.167H10.9156C11.3848 14.167 11.8231 14.4015 12.0834 14.792C12.3437 15.1825 12.7819 15.417 13.2512 15.417H16.6667" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#141B34"/>
</svg>
 Model
      </label>
      <div className="relative">
        <select
          id="model"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-16 w-full appearance-none rounded-[10px] border border-line bg-white pl-[22px] pr-12 font-medium"
        >
          {models.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
        <ChevronDown size={20} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" />
      </div>
    </div>
  )
}
