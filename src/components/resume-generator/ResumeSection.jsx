function ResumeSection({ title, children }) {
  if (!children) {
    return null
  }

  return (
    <section style={{ marginTop: "10px" }}>
      <h2
        style={{
          borderBottom: "1px solid #000000",
          color: "#000000",
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: "20px",
          fontWeight: 700,
          lineHeight: 1.05,
          margin: "0 0 5px",
          paddingBottom: "1px",
        }}
      >
        {title}
      </h2>
      {children}
    </section>
  )
}

export default ResumeSection
