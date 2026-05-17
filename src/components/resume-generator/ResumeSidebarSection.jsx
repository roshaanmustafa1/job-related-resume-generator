function ResumeSidebarSection({ title, icon: Icon, children }) {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center gap-3">
        <div
          className="flex size-8 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: "#0f3fb4", color: "#ffffff" }}
        >
          {Icon ? <Icon className="size-4" /> : null}
        </div>
        <h3
          className="text-[13px] font-extrabold uppercase tracking-normal"
          style={{ color: "#0f3fb4" }}
        >
          {title}
        </h3>
      </div>
      <div className="h-px" style={{ backgroundColor: "#1d4ed8" }} />
      <div className="text-[11px] leading-[1.45]" style={{ color: "#111827" }}>
        {children}
      </div>
    </section>
  )
}

export default ResumeSidebarSection
