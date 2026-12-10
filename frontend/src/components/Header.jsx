export default function Header() {
  return (
    <header className="flex flex-col gap-1.5">
      <h1 className="text-[27px] font-semibold leading-9 tracking-[0.5px] text-[#1F2937]">
        Welcome back to <span className="text-primary">Network</span>Ghost!
      </h1>
      <p className="leading-6 text-muted">
        Upload your network traffic dataset, select a model, and analyze it.
      </p>
    </header>
  )
}
