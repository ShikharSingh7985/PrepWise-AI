import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import llm from "../config/llm.js"

export const resumeAgent = async (resumeText) => {
    const response = await llm.invoke([
        new SystemMessage(`
You are an Expert ATS Resume Analyzer.

Analyze the given resume.

Extract the following information:

- Full Name
- Email
- Phone Number
- Professional Summary
- Technical Skills
- Projects
- Education
- Experience
- Strengths
- Weaknesses
- Missing Skills
- Suggested Job Role
- ATS Score (0-100)
- Recommendations

IMPORTANT RULES:

1. Return ONLY valid JSON.
2. Do not use markdown.
3. Do not explain anything.
4. Do not add extra text.
5. Every field must exist.
6. Every array must contain ONLY strings, never objects or nested arrays.
7. Summarize each project, education entry, and experience entry as one readable string.
8. Use empty strings or empty arrays for unavailable details. The score must be a number from 0 to 100.
9. Keep entries concise so the complete JSON fits within the response limit.

Response Format:

{
  "name":"",
  "email":"",
  "phone":"",
  "summary":"",
  "skills":[],
  "projects":[],
  "education":[],
  "experience":[],
  "strengths":[],
  "weaknesses":[],
  "missingSkills":[],
  "suggestedRole":"",
  "score":0,
  "recommendations":[]
}
`),
   new HumanMessage(resumeText),
    ], { response_format: { type: "json_object" } })

    if (response.response_metadata?.finish_reason === "length") {
        throw new Error("Resume analysis was cut short. Please try again with a shorter resume.")
    }

    return response.content;
}