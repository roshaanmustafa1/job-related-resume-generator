import ResumeSection from "@/components/resume-generator/ResumeSection"

function ResumeTemplate({ resumeData, resumeRef }) {
  return (
    <article
      ref={resumeRef}
      style={{
        backgroundColor: "#ffffff",
        color: "#000000",
        fontFamily: "Georgia, 'Times New Roman', serif",
        fontSize: "13px",
        lineHeight: 1.25,
        margin: "0 auto",
        minHeight: "1123px",
        overflow: "hidden",
        padding: "36px 44px",
        width: "794px",
      }}
    >
      <ResumeHeader resumeData={resumeData} />

      {hasSkills(resumeData.skills) ? (
        <ResumeSection title="Technical Skills">
          <SkillsList skills={resumeData.skills} />
        </ResumeSection>
      ) : null}

      {hasList(resumeData.experience) ? (
        <ResumeSection title="Experience">
          <ExperienceList items={resumeData.experience} />
        </ResumeSection>
      ) : null}

      {hasList(resumeData.projects) ? (
        <ResumeSection title="Projects">
          <ProjectList projects={resumeData.projects} />
        </ResumeSection>
      ) : null}

      {hasList(resumeData.certifications) ? (
        <ResumeSection title="Certifications">
          <SimpleList items={resumeData.certifications} />
        </ResumeSection>
      ) : null}

      {hasList(resumeData.extracurricular) ? (
        <ResumeSection title="Extracurricular Activities">
          <SimpleList items={resumeData.extracurricular} />
        </ResumeSection>
      ) : null}

      {hasList(resumeData.languages) ? (
        <ResumeSection title="Languages">
          <InlineList items={resumeData.languages} />
        </ResumeSection>
      ) : null}

      {hasList(resumeData.education) ? (
        <ResumeSection title="Education">
          <EducationList education={resumeData.education} />
        </ResumeSection>
      ) : null}

      {hasList(resumeData.other) ? (
        <ResumeSection title="Additional">
          <SimpleList items={resumeData.other} />
        </ResumeSection>
      ) : null}
    </article>
  )
}

function ResumeHeader({ resumeData }) {
  const contactItems = getContactItems(resumeData.contact)
  const designation = resumeData.designation || resumeData.title

  return (
    <header style={{ marginBottom: "8px", textAlign: "center" }}>
      {resumeData.name ? (
        <h1
          style={{
            color: "#000000",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: "32px",
            fontVariant: "small-caps",
            fontWeight: 500,
            letterSpacing: "2px",
            lineHeight: 1,
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          {resumeData.name}
        </h1>
      ) : null}

      {designation ? (
        <p
          style={{
            color: "#000000",
            fontSize: "14px",
            fontWeight: 600,
            lineHeight: 1.2,
            margin: "4px 0 0",
          }}
        >
          {designation}
        </p>
      ) : null}

      {contactItems.length ? (
        <p
          style={{
            color: "#000000",
            fontSize: "12px",
            lineHeight: 1.3,
            margin: "6px 0 0",
          }}
        >
          {contactItems.join(" | ")}
        </p>
      ) : null}
    </header>
  )
}

function EducationList({ education }) {
  return (
    <div style={{ display: "grid", gap: "5px" }}>
      {education.map(function (item, index) {
        if (typeof item === "string") {
          return (
            <p key={`${item}-${index}`} style={paragraphStyle()}>
              {item}
            </p>
          )
        }

        return (
          <div key={`${item.school}-${index}`}>
            <ResumeRow
              left={item.school}
              right={item.date}
              leftStrong={true}
              rightStrong={true}
            />
            <ResumeRow
              left={item.degree}
              right={item.location}
              italicLeft={true}
              italicRight={true}
            />
            {hasList(item.details) ? <SimpleList items={item.details} /> : null}
          </div>
        )
      })}
    </div>
  )
}

function ExperienceList({ items }) {
  return (
    <div style={{ display: "grid", gap: "7px" }}>
      {items.map(function (item, index) {
        return (
          <div key={`${item.company}-${item.title}-${index}`}>
            <ResumeRow
              left={item.company || item.title}
              right={item.date}
              leftStrong={true}
              rightStrong={true}
            />
            <ResumeRow
              left={item.company ? item.title : ""}
              right={item.location}
              italicLeft={true}
              italicRight={true}
            />
            <BulletList items={item.bullets} />
          </div>
        )
      })}
    </div>
  )
}

function ProjectList({ projects }) {
  return (
    <div style={{ display: "grid", gap: "7px" }}>
      {projects.map(function (project, index) {
        return (
          <div key={`${project.name}-${index}`}>
            <ResumeRow
              left={formatProjectHeading(project)}
              right={project.date}
              leftStrong={true}
              rightStrong={true}
            />
            {project.description ? (
              <p style={paragraphStyle()}>{project.description}</p>
            ) : null}
            <BulletList items={project.bullets} />
          </div>
        )
      })}
    </div>
  )
}

function SkillsList({ skills }) {
  const rows = [
    ["Languages", skills.languages],
    ["Frameworks", skills.frameworks || skills.technologies],
    ["Tools", skills.tools || skills.developerTools],
    ["Databases", skills.databases],
    ["Other", skills.other],
  ].filter(function (row) {
    return hasList(row[1])
  })

  return (
    <div style={{ display: "grid", gap: "1px", marginTop: "3px" }}>
      {rows.map(function (row) {
        return (
          <p key={row[0]} style={paragraphStyle()}>
            <strong>{row[0]}:</strong> {row[1].join(", ")}
          </p>
        )
      })}
    </div>
  )
}

function SimpleList({ items }) {
  return <BulletList items={items} />
}

function InlineList({ items }) {
  if (!hasList(items)) {
    return null
  }

  return <p style={paragraphStyle()}>{items.join(", ")}</p>
}

function BulletList({ items }) {
  if (!hasList(items)) {
    return null
  }

  return (
    <ul
      style={{
        listStylePosition: "outside",
        listStyleType: "disc",
        margin: "2px 0 0",
        paddingLeft: "20px",
      }}
    >
      {items.map(function (item, index) {
        return (
          <li key={`${item}-${index}`} style={{ margin: "0 0 1px" }}>
            {item}
          </li>
        )
      })}
    </ul>
  )
}

function ResumeRow({
  left,
  right,
  leftStrong,
  rightStrong,
  italicLeft,
  italicRight,
}) {
  if (!left && !right) {
    return null
  }

  return (
    <div
      style={{
        alignItems: "baseline",
        display: "grid",
        gridTemplateColumns: "1fr auto",
        gap: "16px",
      }}
    >
      <div style={rowTextStyle(leftStrong, italicLeft)}>{left}</div>
      <div
        style={{ ...rowTextStyle(rightStrong, italicRight), textAlign: "right" }}
      >
        {right}
      </div>
    </div>
  )
}

function formatProjectHeading(project) {
  if (hasList(project.technologies)) {
    return `${project.name} | ${project.technologies.join(", ")}`
  }

  return project.name
}

function getContactItems(contact) {
  if (!contact) {
    return []
  }

  return [
    contact.phone,
    contact.email,
    contact.portfolio,
    contact.linkedin,
    contact.github,
    contact.location,
    ...(Array.isArray(contact.other) ? contact.other : []),
  ].filter(Boolean)
}

function hasSkills(skills) {
  if (!skills) {
    return false
  }

  return (
    hasList(skills.languages) ||
    hasList(skills.frameworks) ||
    hasList(skills.tools) ||
    hasList(skills.databases) ||
    hasList(skills.developerTools) ||
    hasList(skills.technologies) ||
    hasList(skills.other)
  )
}

function hasList(items) {
  return Array.isArray(items) && items.length > 0
}

function paragraphStyle() {
  return {
    color: "#000000",
    margin: 0,
  }
}

function rowTextStyle(isStrong, isItalic) {
  return {
    color: "#000000",
    fontStyle: isItalic ? "italic" : "normal",
    fontWeight: isStrong ? 700 : 400,
    margin: 0,
  }
}

export default ResumeTemplate
