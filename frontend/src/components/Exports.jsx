import { downloadLink, downloadReport } from "../api";
import { useState } from "react";

const action =
  "grid size-11 shrink-0 place-items-center rounded-[10px] bg-[#EFF6FF] text-primary hover:bg-[#DBEAFE]";

const FileText = () => (
  <div>
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M15.8333 9.16699C15.8333 8.48574 15.8333 7.85916 15.7065 7.55287C15.5796 7.24659 15.3387 7.00573 14.857 6.52401L10.9099 2.57689C10.4942 2.16116 10.2863 1.95329 10.0288 1.83011C9.9752 1.8045 9.92031 1.78176 9.86432 1.762C9.59512 1.66699 9.30115 1.66699 8.7132 1.66699C6.00902 1.66699 4.65692 1.66699 3.74111 2.40539C3.5561 2.55456 3.38757 2.72309 3.23839 2.9081C2.5 3.82391 2.5 5.17601 2.5 7.88019V11.667C2.5 14.8097 2.5 16.381 3.47631 17.3573C4.45262 18.3337 6.02397 18.3337 9.16667 18.3337H15.8333M10 2.08366V2.50033C10 4.85735 10 6.03586 10.7322 6.76809C11.4645 7.50032 12.643 7.50032 15 7.50032H15.4167"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke="#D64545"
      />
      <path
        d="M17.5 11.667H15.8334C15.3731 11.667 15 12.0401 15 12.5003V13.7503M15 13.7503V15.8337M15 13.7503H17.0834M5.83337 15.8337V14.167M5.83337 14.167V11.667H7.08337C7.77373 11.667 8.33337 12.2266 8.33337 12.917C8.33337 13.6073 7.77373 14.167 7.08337 14.167H5.83337ZM10.4167 11.667H11.4881C12.2771 11.667 12.9167 12.2888 12.9167 13.0559V14.4448C12.9167 15.2118 12.2771 15.8337 11.4881 15.8337H10.4167V11.667Z"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke="#D64545"
      />
    </svg>
  </div>
);
const FileSpreadsheet = () => (
  <div>
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8.57847 12.5139C8.54044 11.6873 7.97561 11.667 7.20939 11.667C6.02906 11.667 5.83337 11.949 5.83337 13.0559V14.4448C5.83337 15.5517 6.02906 15.8337 7.20939 15.8337C7.97561 15.8337 8.54044 15.8134 8.57847 14.9867M17.5 11.667L16.2804 14.9272C16.0544 15.5315 15.9414 15.8336 15.7624 15.8336C15.5834 15.8336 15.4703 15.5315 15.2443 14.9272L14.0247 11.667M12.2679 11.667H11.4574C11.1336 11.667 10.9716 11.667 10.8439 11.7199C10.4089 11.8999 10.4148 12.3231 10.4148 12.7087C10.4148 13.0943 10.4089 13.5175 10.8439 13.6975C10.9716 13.7503 11.1336 13.7503 11.4574 13.7503C11.7813 13.7503 11.9432 13.7503 12.071 13.8032C12.506 13.9832 12.5 14.4064 12.5 14.792C12.5 15.1776 12.506 15.6008 12.071 15.7808C11.9432 15.8337 11.7813 15.8337 11.4574 15.8337H10.5748"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke="#1C6D3A"
      />
      <path
        d="M15.8333 9.16699C15.8333 8.33366 15.8333 7.85916 15.7065 7.55287C15.5796 7.24659 15.3387 7.00573 14.857 6.52401L10.9099 2.57689C10.4942 2.16116 10.2863 1.95329 10.0288 1.83011C9.9752 1.8045 9.92031 1.78176 9.86432 1.762C9.59512 1.66699 9.30115 1.66699 8.7132 1.66699C6.00902 1.66699 4.65692 1.66699 3.74111 2.40539C3.5561 2.55456 3.38757 2.72309 3.23839 2.9081C2.5 3.82391 2.5 5.17601 2.5 7.88019V11.667C2.5 14.8097 2.5 16.381 3.47631 17.3573C4.45262 18.3337 6.02397 18.3337 9.16667 18.3337H15.8333M10 2.08366V2.50033C10 4.85735 10 6.03586 10.7322 6.76809C11.4645 7.50032 12.643 7.50032 15 7.50032H15.4167"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke="#1C6D3A"
      />
    </svg>
  </div>
);
const Download = () => (
  <div>
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.5 14.167C2.5 14.942 2.5 15.3295 2.58519 15.6474C2.81635 16.5101 3.49022 17.184 4.35295 17.4151C4.67087 17.5003 5.05836 17.5003 5.83333 17.5003L14.1667 17.5003C14.9416 17.5003 15.3291 17.5003 15.647 17.4151C16.5098 17.184 17.1836 16.5101 17.4148 15.6474C17.5 15.3295 17.5 14.942 17.5 14.167"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke="#3969C7"
      />
      <path
        d="M13.75 9.58336C13.75 9.58336 10.9882 13.3333 9.99997 13.3333C9.01177 13.3333 6.25 9.58333 6.25 9.58333M9.99997 12.5V2.5"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke="#3969C7"
      />
    </svg>
  </div>
);
const items = [
  {
    title: "Download Report (PDF)",
    text: "A summary of the detection results and dataset statistics.",
    Icon: FileText,
    color: "bg-[#FFE2E2] text-danger",
  },
  {
    title: "Download Predictions (CSV)",
    text: "The dataset with prediction labels.",
    Icon: FileSpreadsheet,
    color: "bg-[#ECF9F0] text-success",
  },
];

export default function Exports({ downloadUrl, report }) {
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState("");
  return (
    <section className="flex min-w-0 flex-col gap-6 rounded-2xl border border-line bg-white p-5 md:p-8">
      <h2 className="flex items-center gap-2 text-lg font-medium">
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2.08337 16.6663V7.39713C2.08337 6.32422 2.08337 5.78776 2.32115 5.39174C2.46179 5.1575 2.65787 4.96143 2.89211 4.82078C3.28812 4.58301 3.82878 4.58301 4.91009 4.58301C5.4362 4.58301 5.69925 4.58301 5.93847 4.6565C6.09803 4.70553 6.24933 4.77824 6.38729 4.87221C6.59411 5.0131 6.7572 5.21696 7.08337 5.62467C7.40955 6.03239 7.57263 6.23625 7.77946 6.37713C7.91742 6.47111 8.06871 6.54382 8.22828 6.59285C8.46749 6.66634 8.72856 6.66634 9.25069 6.66634H12.5C13.6704 6.66634 14.2556 6.66634 14.676 6.94722C14.858 7.06882 15.0142 7.22507 15.1358 7.40706C15.4167 7.82743 15.4167 8.41262 15.4167 9.58301"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke="#141B34"
          />
          <path
            d="M3.02811 13.345L3.6836 11.6784C4.08274 10.6635 4.28231 10.1561 4.69846 9.86956C5.11462 9.58301 5.65198 9.58301 6.72668 9.58301H13.396C15.6803 9.58301 16.8224 9.58301 17.3066 10.3447C17.7909 11.1064 17.3222 12.1657 16.3849 14.2842L15.6474 15.9509C15.2252 16.9051 15.0141 17.3822 14.608 17.6493C14.2018 17.9163 13.6874 17.9163 12.6586 17.9163H6.07118C3.87785 17.9163 2.78118 17.9163 2.29371 17.1841C1.80623 16.4518 2.21352 15.4162 3.02811 13.345Z"
            stroke-width="1.5"
            stroke="#141B34"
          />
          <path
            d="M9.58337 3.76181C10.346 2.73642 11.3885 2.12963 12.9271 2.08435C13.4296 2.06956 13.9294 2.17796 14.3902 2.37921C15.479 2.85468 16.1821 3.46337 16.6667 4.58301L17.9167 2.49967"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke="#141B34"
          />
        </svg>
        Exports
      </h2>
      {items.map(({ title, text, Icon, color }) => (
        <div
          key={title}
          className="flex items-center gap-4 rounded-2xl border border-line p-4"
        >
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-[10px] ${color}`}
          >
            <Icon size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{title}</p>
            <p className="text-sm text-muted">{text}</p>
          </div>
          {title.includes("CSV") ? (
            <a
              href={downloadLink(downloadUrl)}
              download
              aria-label={title}
              className={action}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.5 14.167C2.5 14.942 2.5 15.3295 2.58519 15.6474C2.81635 16.5101 3.49022 17.184 4.35295 17.4151C4.67087 17.5003 5.05836 17.5003 5.83333 17.5003L14.1667 17.5003C14.9416 17.5003 15.3291 17.5003 15.647 17.4151C16.5098 17.184 17.1836 16.5101 17.4148 15.6474C17.5 15.3295 17.5 14.942 17.5 14.167"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="#3969C7"
                />
                <path
                  d="M13.75 9.58336C13.75 9.58336 10.9882 13.3333 9.99997 13.3333C9.01177 13.3333 6.25 9.58333 6.25 9.58333M9.99997 12.5V2.5"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="#3969C7"
                />
              </svg>
            </a>
          ) : (
            <button
              disabled={pdfLoading}
              aria-label={title}
              onClick={async () => {
                setPdfLoading(true);
                setPdfError("");
                try {
                  await downloadReport(report);
                } catch (error) {
                  setPdfError(error.message);
                } finally {
                  setPdfLoading(false);
                }
              }}
              className={`${action} disabled:cursor-wait disabled:opacity-50`}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.5 14.167C2.5 14.942 2.5 15.3295 2.58519 15.6474C2.81635 16.5101 3.49022 17.184 4.35295 17.4151C4.67087 17.5003 5.05836 17.5003 5.83333 17.5003L14.1667 17.5003C14.9416 17.5003 15.3291 17.5003 15.647 17.4151C16.5098 17.184 17.1836 16.5101 17.4148 15.6474C17.5 15.3295 17.5 14.942 17.5 14.167"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="#3969C7"
                />
                <path
                  d="M13.75 9.58336C13.75 9.58336 10.9882 13.3333 9.99997 13.3333C9.01177 13.3333 6.25 9.58333 6.25 9.58333M9.99997 12.5V2.5"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="#3969C7"
                />
              </svg>
            </button>
          )}
        </div>
      ))}
      {pdfError && <p role="alert" className="text-sm text-danger">{pdfError}</p>}
    </section>
  );
}
