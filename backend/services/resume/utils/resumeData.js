const textFields = ["name", "email", "phone", "summary", "suggestedRole"]
const listFields = [
    "skills", "projects", "education", "experience", "strengths",
    "weaknesses", "missingSkills", "recommendations",
]

// Preserve useful details when the model returns structured list entries.
const formatEntry = (value) => {
    if (value == null) return ""
    if (typeof value === "string") return value.trim()
    if (typeof value === "number" || typeof value === "boolean") return String(value)
    if (Array.isArray(value)) return value.map(formatEntry).filter(Boolean).join(", ")
    return Object.entries(value)
        .map(([key, detail]) => {
            const text = formatEntry(detail)
            return text ? `${key}: ${text}` : ""
        })
        .filter(Boolean)
        .join("; ")
}

export const parseResumeData = (response) => {
    if (typeof response !== "string" || !response.trim()) {
        throw new Error("AI returned an empty resume analysis. Please try again.")
    }

    const json = response.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, "$1")
    let data
    try {
        data = JSON.parse(json)
    } catch {
        throw new Error("AI returned invalid JSON for the resume analysis. Please try again.")
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("AI returned an invalid resume analysis object. Please try again.")
    }

    // Only persist known resume fields, keeping userId and extractedText server controlled.
    const resume = {}
    for (const field of textFields) {
        const value = data[field] ?? ""
        if (typeof value !== "string" && typeof value !== "number") {
            throw new Error(`AI returned an invalid ${field} field. Please try again.`)
        }
        resume[field] = String(value).trim()
    }
    for (const field of listFields) {
        const value = data[field] ?? []
        if (!Array.isArray(value)) {
            throw new Error(`AI returned an invalid ${field} list. Please try again.`)
        }
        resume[field] = value.map(formatEntry).filter(Boolean)
    }
    const score = typeof data.score === "number"
        ? data.score
        : typeof data.score === "string" && data.score.trim() ? Number(data.score) : NaN
    if (!Number.isFinite(score) || score < 0 || score > 100) {
        throw new Error("AI returned an invalid resume score. Please try again.")
    }
    resume.score = score
    return resume
}
