const EMPTY_CONTACT = {
  phone: "",
  email: "",
  portfolio: "",
  linkedin: "",
  github: "",
  location: "",
  other: [],
}

const EMPTY_SKILLS = {
  languages: [],
  frameworks: [],
  tools: [],
  databases: [],
  other: [],
}

const SECTION_ALIASES = {
  summary: [
    "professional summary",
    "summary",
    "profile",
    "career profile",
    "objective",
  ],
  contact: ["contact", "contact information", "contact details"],
  education: ["education", "academic background"],
  experience: [
    "experience",
    "work experience",
    "professional experience",
    "employment history",
    "relevant experience",
  ],
  projects: ["projects", "project experience", "selected projects"],
  skills: [
    "technical skills",
    "key skills",
    "skills",
    "core skills",
    "technologies",
  ],
  certifications: [
    "certifications",
    "certificates",
    "licenses",
    "licenses and certifications",
    "awards and certifications",
  ],
  extracurricular: [
    "extracurricular",
    "extracurricular activities",
    "leadership",
    "leadership / extracurricular",
    "activities",
    "volunteering",
    "volunteer experience",
  ],
  languages: ["languages", "spoken languages"],
  other: [
    "other",
    "additional",
    "additional information",
    "awards",
    "achievements",
    "additional improvements",
    "additional improvements / suggestions",
    "suggestions",
  ],
}

function parseResumeResponse(resumeText, fallbackText) {
  const cleanedText = sanitizeResumeText(resumeText)
  const fallbackSource = sanitizeResumeText(fallbackText)

  if (resumeText && typeof resumeText === "object") {
    return normalizeResumeData(resumeText, fallbackSource)
  }

  const jsonData = parseJsonResume(resumeText) || parseJsonResume(cleanedText)

  if (jsonData) {
    return normalizeResumeData(jsonData, fallbackSource)
  }

  return parseTextResume(cleanedText, fallbackSource)
}

function sanitizeResumeText(value) {
  if (!value || typeof value !== "string") {
    return ""
  }

  return value
    .replace(/\r/g, "")
    .replace(/```(?:json)?/gi, "")
    .replace(/```/g, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .split("\n")
    .map(function (line) {
      return cleanLine(line)
    })
    .filter(function (line) {
      return line && !isMarkdownTableSeparator(line)
    })
    .map(function (line) {
      return cleanPipeLine(line)
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function parseJsonResume(value) {
  if (!value || typeof value !== "string") {
    return null
  }

  const start = value.indexOf("{")
  const end = value.lastIndexOf("}")

  if (start === -1 || end === -1 || end <= start) {
    return null
  }

  try {
    return JSON.parse(value.slice(start, end + 1))
  } catch {
    return null
  }
}

function normalizeResumeData(data, fallbackSource) {
  const fallbackHeader = extractHeader(fallbackSource)
  const contactSource = [
    fallbackSource,
    getObjectSearchText(data.contact),
    data.name,
    data.designation,
    data.title,
  ]
    .filter(Boolean)
    .join("\n")

  return {
    name: cleanInline(data.name) || fallbackHeader.name,
    designation:
      cleanInline(data.designation || data.title || data.jobTitle || data.role) ||
      fallbackHeader.designation,
    contact: normalizeContact(data.contact, contactSource),
    summary: cleanParagraph(data.summary),
    skills: normalizeSkills(data.skills || data.technicalSkills),
    experience: normalizeExperience(
      data.experience || data.workExperience || data.professionalExperience
    ),
    projects: normalizeProjects(data.projects),
    certifications: normalizeStringArray(
      data.certifications || data.certificates || data.licenses
    ),
    education: normalizeEducation(data.education),
    extracurricular: normalizeLineArray(
      data.extracurricular || data.leadership || data.activities
    ),
    languages: normalizeStringArray(data.languages || data.spokenLanguages),
    other: normalizeAdditionalItems(data.other || data.additional),
  }
}

function parseTextResume(text, fallbackSource) {
  const sections = extractSections(text)
  const header = extractHeader(text)
  const fallbackHeader = extractHeader(fallbackSource)

  return {
    name: header.name || fallbackHeader.name,
    designation: header.designation || fallbackHeader.designation,
    contact: normalizeContact(null, [
      sectionText(sections.contact),
      text,
      fallbackSource,
    ]
      .filter(Boolean)
      .join("\n")),
    summary: cleanParagraph(sectionText(sections.summary)),
    skills: parseSkills(sectionText(sections.skills)),
    experience: parseExperience(sectionText(sections.experience)),
    projects: parseProjects(sectionText(sections.projects)),
    certifications: parseSimpleList(sectionText(sections.certifications)),
    education: parseEducation(sectionText(sections.education)),
    extracurricular: normalizeAdditionalItems(sectionText(sections.extracurricular)),
    languages: parseSimpleList(sectionText(sections.languages)),
    other: normalizeAdditionalItems(sectionText(sections.other)),
  }
}

function extractSections(text) {
  const sections = {}
  const lines = text.split("\n")
  let currentSection = null

  lines.forEach(function (line) {
    const key = getSectionKey(line)

    if (key) {
      currentSection = key
      sections[currentSection] = sections[currentSection] || []
      return
    }

    if (currentSection) {
      sections[currentSection].push(line)
    }
  })

  return sections
}

function getSectionKey(line) {
  const heading = cleanInline(line)
    .replace(/^\d+[\).]\s*/, "")
    .replace(/:$/, "")
    .toLowerCase()

  if (!heading || heading.length > 90) {
    return null
  }

  return (
    Object.keys(SECTION_ALIASES).find(function (key) {
      return SECTION_ALIASES[key].includes(heading)
    }) || null
  )
}

function sectionText(section) {
  return Array.isArray(section) ? section.join("\n").trim() : ""
}

function extractHeader(text) {
  const lines = getCleanLines(text)
  const headerLines = []

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]

    if (getSectionKey(line)) {
      break
    }

    if (!isBullet(line) && !looksLikeContact(line) && !looksLikeDateRange(line)) {
      headerLines.push(line)
    }

    if (headerLines.length === 2) {
      break
    }
  }

  return {
    name: headerLines[0] || "",
    designation: headerLines[1] || "",
  }
}

function normalizeContact(contact, fallbackText) {
  const normalized = {
    ...EMPTY_CONTACT,
    other: [],
  }
  const sourceParts = [fallbackText]

  if (contact && typeof contact === "object" && !Array.isArray(contact)) {
    normalized.phone = cleanInline(
      contact.phone || contact.mobile || contact.mobileNumber || contact.cell
    )
    normalized.email = cleanInline(contact.email)
    normalized.portfolio = cleanInline(
      contact.portfolio ||
        contact.website ||
        contact.personalWebsite ||
        contact.site
    )
    normalized.linkedin = cleanInline(contact.linkedin)
    normalized.github = cleanInline(contact.github)
    normalized.location = cleanInline(contact.location || contact.address)
    normalized.other = normalizeStringArray(contact.other)
    sourceParts.push(getObjectSearchText(contact))
  } else if (typeof contact === "string") {
    sourceParts.push(contact)
  }

  const source = sourceParts.filter(Boolean).join("\n")

  if (!normalized.email) {
    const email = source.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)
    normalized.email = email ? email[0] : ""
  }

  if (!normalized.phone) {
    const phone = source.match(/(?:\+?\d[\d\s().-]{7,}\d)/)
    normalized.phone = phone ? cleanInline(phone[0]) : ""
  }

  getContactTokens(source).forEach(function (token) {
    applyContactToken(normalized, token)
  })

  normalized.other = uniqueList(
    normalized.other.filter(function (item) {
      return !isKnownContactValue(normalized, item)
    })
  )

  return normalized
}

function getContactTokens(source) {
  return getCleanLines(source).flatMap(function (line) {
    return line
      .split(/\s+\|\s+|•|·/)
      .map(function (part) {
        return removeContactLabel(part)
      })
      .filter(Boolean)
  })
}

function applyContactToken(contact, token) {
  const clean = removeContactLabel(token)
  const lower = clean.toLowerCase()

  if (!contact.email && /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(clean)) {
    contact.email = clean
    return
  }

  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(clean)) {
    return
  }

  if (!contact.phone && /(?:\+?\d[\d\s().-]{7,}\d)/.test(clean)) {
    contact.phone = clean
    return
  }

  if (/(?:\+?\d[\d\s().-]{7,}\d)/.test(clean)) {
    return
  }

  if (!contact.linkedin && lower.includes("linkedin.com")) {
    contact.linkedin = clean
    return
  }

  if (!contact.github && lower.includes("github.com")) {
    contact.github = clean
    return
  }

  if (
    !contact.portfolio &&
    (lower.includes("portfolio") ||
      lower.includes("website") ||
      (looksLikeUrl(clean) &&
        !lower.includes("linkedin.com") &&
        !lower.includes("github.com")))
  ) {
    contact.portfolio = clean
    return
  }

  if (!contact.location && looksLikeLocation(clean)) {
    contact.location = clean
    return
  }

  if (looksLikeUrl(clean) && !contact.other.includes(clean)) {
    contact.other.push(clean)
  }
}

function normalizeEducation(value) {
  if (!Array.isArray(value)) {
    return normalizeLineArray(value)
  }

  return value
    .map(function (item) {
      if (typeof item === "string") {
        return cleanInline(item)
      }

      const education = {
        school: cleanInline(
          item?.school || item?.institution || item?.university || item?.name
        ),
        degree: cleanInline(item?.degree || item?.program || item?.qualification),
        location: cleanInline(item?.location),
        date: cleanInline(item?.date || item?.dates || item?.graduationDate),
        details: normalizeLineArray(item?.details || item?.honors || item?.coursework),
      }

      return hasEducationData(education) ? education : null
    })
    .filter(Boolean)
}

function parseEducation(text) {
  const lines = getCleanLines(text)

  if (!lines.length) {
    return []
  }

  if (lines.length <= 2) {
    return lines
  }

  return [
    {
      school: lines[0] || "",
      degree: lines[1] || "",
      location: "",
      date: findFirstDate(lines.slice(2)),
      details: lines.slice(2).filter(function (line) {
        return !looksLikeDateRange(line)
      }),
    },
  ]
}

function hasEducationData(education) {
  return (
    education.school ||
    education.degree ||
    education.location ||
    education.date ||
    education.details.length
  )
}

function normalizeExperience(value) {
  if (typeof value === "string") {
    return parseExperience(value)
  }

  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map(function (entry) {
      return {
        title: cleanInline(
          entry?.title || entry?.role || entry?.position || entry?.designation
        ),
        company: cleanInline(entry?.company || entry?.organization || entry?.employer),
        location: cleanInline(entry?.location),
        date: cleanInline(entry?.date || entry?.dates || entry?.duration),
        bullets: normalizeLineArray(
          entry?.bullets || entry?.responsibilities || entry?.achievements
        ),
      }
    })
    .filter(function (entry) {
      return entry.title || entry.company || entry.bullets.length
    })
}

function parseExperience(text) {
  const entries = []
  let currentEntry = null

  getCleanLines(text).forEach(function (line) {
    if (isBullet(line)) {
      currentEntry = currentEntry || createExperienceEntry("")
      currentEntry.bullets.push(stripBullet(line))
      return
    }

    if (!currentEntry || currentEntry.bullets.length) {
      pushExperienceEntry(entries, currentEntry)
      currentEntry = createExperienceEntry(line)
      return
    }

    if (!currentEntry.title) {
      applyRoleLine(currentEntry, line)
      return
    }

    if (!currentEntry.company) {
      applyCompanyLine(currentEntry, line)
      return
    }

    if (looksLikeDateRange(line)) {
      applyLocationDateLine(currentEntry, line)
      return
    }

    currentEntry.bullets.push(line)
  })

  pushExperienceEntry(entries, currentEntry)
  return entries
}

function applyRoleLine(entry, line) {
  const parts = splitStructuredLine(line)

  entry.title = parts[0] || line

  if (parts.length > 1) {
    entry.location = entry.location || parts.slice(1).join(", ")
  }
}

function createExperienceEntry(line) {
  const datedLine = parseCompanyDateLine(line)

  if (datedLine) {
    return {
      company: datedLine.company,
      title: "",
      location: datedLine.location,
      date: datedLine.date,
      bullets: [],
    }
  }

  const parts = splitStructuredLine(line)
  const date = findFirstDate(parts)

  if (parts.length >= 3 && date) {
    return {
      title: parts[0],
      company: parts[1],
      location: parts
        .filter(function (part) {
          return part !== parts[0] && part !== parts[1] && part !== date
        })
        .join(", "),
      date,
      bullets: [],
    }
  }

  if (parts.length >= 2) {
    return {
      company: parts[0],
      title: parts[1],
      location: "",
      date: "",
      bullets: [],
    }
  }

  return {
    company: line,
    title: "",
    location: "",
    date: "",
    bullets: [],
  }
}

function applyCompanyLine(entry, line) {
  const datedLine = parseCompanyDateLine(line)

  if (datedLine) {
    entry.company = entry.company || datedLine.company
    entry.location = entry.location || datedLine.location
    entry.date = entry.date || datedLine.date
    return
  }

  const parts = splitStructuredLine(line)
  entry.company = entry.company || parts[0] || line

  if (parts.length > 1) {
    entry.location = parts.slice(1).join(", ")
  }
}

function pushExperienceEntry(entries, entry) {
  if (entry && (entry.title || entry.company || entry.bullets.length)) {
    entries.push(entry)
  }
}

function normalizeProjects(value) {
  if (typeof value === "string") {
    return parseProjects(value)
  }

  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map(function (entry) {
      return {
        name: cleanInline(entry?.name || entry?.title),
        technologies: normalizeStringArray(
          entry?.technologies || entry?.tech || entry?.tools
        ),
        date: cleanInline(entry?.date || entry?.dates),
        description: cleanParagraph(entry?.description),
        bullets: normalizeLineArray(entry?.bullets || entry?.details),
      }
    })
    .filter(function (entry) {
      return entry.name || entry.description || entry.bullets.length
    })
}

function parseProjects(text) {
  const projects = []
  let currentProject = null

  getCleanLines(text).forEach(function (line) {
    if (isBullet(line)) {
      currentProject = currentProject || createProject("")
      currentProject.bullets.push(stripBullet(line))
      return
    }

    if (!currentProject || currentProject.bullets.length) {
      pushProject(projects, currentProject)
      currentProject = createProject(line)
      return
    }

    if (looksLikeDateRange(line)) {
      currentProject.date = currentProject.date || line
      return
    }

    currentProject.description = currentProject.description
      ? `${currentProject.description} ${line}`
      : line
  })

  pushProject(projects, currentProject)
  return projects
}

function createProject(line) {
  const parts = splitStructuredLine(line)
  const date = findFirstDate(parts)
  const name = parts[0] || line
  const technologies = parts.filter(function (part) {
    return part !== name && part !== date
  })

  return {
    name: cleanInline(name),
    technologies: normalizeStringArray(technologies.join(",")),
    date: date || "",
    description: "",
    bullets: [],
  }
}

function pushProject(projects, project) {
  if (project && (project.name || project.description || project.bullets.length)) {
    projects.push(project)
  }
}

function normalizeSkills(value) {
  const skills = createEmptySkills()

  if (!value) {
    return skills
  }

  if (Array.isArray(value) || typeof value === "string") {
    skills.other = normalizeStringArray(value)
    return categorizeSkills(skills)
  }

  if (typeof value === "object") {
    skills.languages = normalizeStringArray(
      value.languages || value.language || value.programmingLanguages
    )
    skills.frameworks = normalizeStringArray(
      value.frameworks ||
        value.technologies ||
        value.technology ||
        value.libraries ||
        value.technologiesFrameworks ||
        value["technologies/frameworks"]
    )
    skills.tools = normalizeStringArray(
      value.tools || value.developerTools || value.devTools
    )
    skills.databases = normalizeStringArray(value.databases || value.database)
    skills.other = normalizeStringArray(value.other || value.additional)
  }

  return categorizeSkills(skills)
}

function parseSkills(text) {
  const skills = createEmptySkills()

  getCleanLines(text).forEach(function (line) {
    const clean = stripBullet(line)
    const parts = clean.split(":")

    if (parts.length > 1) {
      addSkillItems(skills, parts[0], parts.slice(1).join(":"))
      return
    }

    skills.other = skills.other.concat(splitCommaList(clean))
  })

  return categorizeSkills(skills)
}

function addSkillItems(skills, label, value) {
  const key = getSkillKey(label)
  skills[key] = skills[key].concat(splitCommaList(value))
}

function getSkillKey(label) {
  const lower = label.toLowerCase()

  if (lower.includes("language") || lower.includes("programming")) {
    return "languages"
  }

  if (lower.includes("database")) {
    return "databases"
  }

  if (lower.includes("tool") || lower.includes("platform")) {
    return "tools"
  }

  if (
    lower.includes("technology") ||
    lower.includes("framework") ||
    lower.includes("library")
  ) {
    return "frameworks"
  }

  return "other"
}

function categorizeSkills(skills) {
  const normalized = createEmptySkills()

  skills.languages.forEach(function (skill) {
    normalized.languages.push(skill)
  })
  skills.frameworks.forEach(function (skill) {
    normalized.frameworks.push(skill)
  })
  skills.tools.forEach(function (skill) {
    normalized.tools.push(skill)
  })
  skills.databases.forEach(function (skill) {
    normalized.databases.push(skill)
  })

  uniqueList(skills.other).forEach(function (skill) {
    const key = inferSkillKey(skill)
    normalized[key].push(skill)
  })

  normalized.languages = uniqueList(normalized.languages)
  normalized.frameworks = uniqueList(normalized.frameworks)
  normalized.tools = uniqueList(normalized.tools)
  normalized.databases = uniqueList(normalized.databases)
  normalized.other = uniqueList(normalized.other)

  return normalized
}

function inferSkillKey(skill) {
  const lower = skill.toLowerCase()

  if (
    /\b(mysql|postgres|postgresql|mongodb|redis|firebase|sqlite|oracle|sql server|mariadb|supabase)\b/.test(
      lower
    )
  ) {
    return "databases"
  }

  if (
    /\b(javascript|typescript|python|java|c\+\+|c#|php|ruby|go|golang|sql|html|css|swift|kotlin|dart)\b/.test(
      lower
    )
  ) {
    return "languages"
  }

  if (
    /\b(vs code|visual studio|postman|git|github|docker|figma|jira|jenkins|aws|azure|gcp|vercel|netlify)\b/.test(
      lower
    )
  ) {
    return "tools"
  }

  if (
    /\b(react|vue|angular|node|node\.js|express|next|next\.js|tailwind|laravel|wordpress|django|flask|spring|bootstrap|vite|redux|zustand)\b/.test(
      lower
    )
  ) {
    return "frameworks"
  }

  return "other"
}

function createEmptySkills() {
  return {
    languages: [],
    frameworks: [],
    tools: [],
    databases: [],
    other: [],
  }
}

function normalizeStringArray(value) {
  return normalizeArray(value, true)
}

function normalizeLineArray(value) {
  return normalizeArray(value, false)
}

function normalizeArray(value, splitCommas) {
  const source = Array.isArray(value) ? value : [value]

  return uniqueList(
    source
      .flatMap(function (item) {
        if (typeof item === "string") {
          return item.split("\n")
        }

        if (item && typeof item === "object") {
          return Object.values(item).flat()
        }

        return []
      })
      .flatMap(function (item) {
        const clean = cleanInline(String(item || ""))

        if (!splitCommas) {
          return [stripBullet(clean)]
        }

        return splitCommaList(clean)
      })
  )
}

function parseSimpleList(text) {
  return normalizeStringArray(getCleanLines(text))
}

function normalizeAdditionalItems(value) {
  return normalizeLineArray(value).filter(function (item) {
    const lower = item.toLowerCase()

    return (
      item.length <= 180 &&
      !/^(consider|suggest|recommend|tailor|add|include|quantify|ensure|review|proofread)\b/.test(
        lower
      )
    )
  })
}

function splitCommaList(value) {
  return cleanInline(value)
    .split(/,|;/)
    .map(function (item) {
      return stripBullet(item)
    })
    .filter(Boolean)
}

function uniqueList(items) {
  return Array.from(
    new Set(
      items
        .map(function (item) {
          return cleanInline(item)
        })
        .filter(Boolean)
    )
  )
}

function getCleanLines(text) {
  if (!text) {
    return []
  }

  return text
    .split("\n")
    .map(function (line) {
      return cleanInline(line)
    })
    .filter(Boolean)
}

function cleanLine(line) {
  return String(line || "")
    .replace(/^#{1,6}\s*/, "")
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

function cleanInline(value) {
  return cleanLine(value)
    .replace(/^\|+|\|+$/g, "")
    .replace(/^[-–—]{3,}$/, "")
    .replace(/\s+\|\s+/g, " | ")
    .trim()
}

function cleanParagraph(value) {
  return getCleanLines(String(value || "")).join(" ")
}

function cleanPipeLine(line) {
  if (!line.includes("|")) {
    return line
  }

  const cells = line
    .split("|")
    .map(function (cell) {
      return cleanInline(cell)
    })
    .filter(function (cell) {
      return cell && !/^:?-{2,}:?$/.test(cell)
    })

  if (isTableHeaderNoise(cells)) {
    return ""
  }

  if (cells.length > 1 && getSectionKey(cells[0])) {
    return `${cells[0]}:\n${cells.slice(1).join("\n")}`
  }

  return cells.join(" | ")
}

function isTableHeaderNoise(cells) {
  const joined = cells.join(" ").toLowerCase()

  return /^(section|field|category|content|details|resume section|item|description)(\s|$)/.test(
    joined
  )
}

function isMarkdownTableSeparator(line) {
  return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line)
}

function stripBullet(line) {
  return cleanInline(line).replace(/^[-*•]\s*/, "").trim()
}

function isBullet(line) {
  return /^[-*•]\s+/.test(line)
}

function splitStructuredLine(line) {
  return cleanInline(line)
    .split(/\s+\|\s+|\s+–\s+|\s+—\s+/)
    .map(function (part) {
      return cleanInline(part)
    })
    .filter(Boolean)
}

function parseCompanyDateLine(line) {
  const dateIndex = line.search(
    /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|\d{4})/i
  )

  if (dateIndex <= 0) {
    return null
  }

  const beforeDate = line
    .slice(0, dateIndex)
    .replace(/[-–—|,\s]+$/, "")
    .trim()
  const date = line.slice(dateIndex).trim()
  const parts = beforeDate
    .split(/\s+-\s+|\s+–\s+|\s+—\s+|\s+\|\s+/)
    .map(function (part) {
      return cleanInline(part)
    })
    .filter(Boolean)

  if (!beforeDate || !date) {
    return null
  }

  return {
    company: parts[0] || beforeDate,
    location: parts.slice(1).join(", "),
    date,
  }
}

function applyLocationDateLine(entry, line) {
  const dateIndex = line.search(
    /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|\d{4})/i
  )

  if (dateIndex <= 0) {
    entry.date = line
    return
  }

  const location = line
    .slice(0, dateIndex)
    .replace(/[-–—|,\s]+$/, "")
    .replace(/\s+\|\s+/g, ", ")
    .trim()
  const date = line.slice(dateIndex).trim()

  entry.location = entry.location || location
  entry.date = entry.date || date
}

function findFirstDate(items) {
  return (
    items.find(function (item) {
      return looksLikeDateRange(item)
    }) || ""
  )
}

function removeContactLabel(line) {
  return cleanInline(line).replace(
    /^(email|e-mail|phone|mobile|cell|location|address|linkedin|github|portfolio|website):\s*/i,
    ""
  )
}

function looksLikeContact(line) {
  return (
    /@|linkedin\.com|github\.com|portfolio|website|\+?\d[\d\s().-]{7,}\d/i.test(
      line
    ) || looksLikeUrl(line)
  )
}

function looksLikeUrl(line) {
  return /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|dev|io|net|org|app|me)\b/i.test(
    line
  )
}

function looksLikeLocation(line) {
  const lower = line.toLowerCase()

  return (
    lower.includes("remote") ||
    /^(location|address)\b/i.test(line) ||
    /^[a-z .'-]+,\s*[a-z .'-]+$/i.test(line) ||
    /^[a-z .'-]+,\s*[a-z]{2}$/i.test(line)
  )
}

function looksLikeDateRange(line) {
  return /\b(?:19|20)\d{2}\b|\b(?:present|current|jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\b/i.test(
    line
  )
}

function getObjectSearchText(value) {
  if (!value || typeof value !== "object") {
    return ""
  }

  return Object.values(value)
    .flatMap(function (item) {
      if (Array.isArray(item)) {
        return item
      }

      if (item && typeof item === "object") {
        return Object.values(item)
      }

      return [item]
    })
    .filter(Boolean)
    .join("\n")
}

function isKnownContactValue(contact, value) {
  return [
    contact.phone,
    contact.email,
    contact.portfolio,
    contact.linkedin,
    contact.github,
    contact.location,
  ].includes(value)
}

export { parseResumeResponse, sanitizeResumeText }
