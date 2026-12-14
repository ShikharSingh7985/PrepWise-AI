import test from "node:test"
import assert from "node:assert/strict"
import { parseResumeData } from "../utils/resumeData.js"

test("parses normal analysis and supplies defaults for missing details", () => {
    const result = parseResumeData(JSON.stringify({ name: " Candidate ", score: 75, skills: ["JavaScript"] }))
    assert.equal(result.name, "Candidate")
    assert.equal(result.score, 75)
    assert.deepEqual(result.skills, ["JavaScript"])
    assert.deepEqual(result.experience, [])
    assert.equal(result.summary, "")
})

test("accepts JSON enclosed in a markdown fence", () => {
    const result = parseResumeData('```json\n{"score":80}\n```')
    assert.equal(result.score, 80)
})

test("converts structured entries to readable strings for Mongoose and React", () => {
    const result = parseResumeData(JSON.stringify({
        score: "82", phone: 12345,
        education: [{ degree: "B.Tech", institution: "University" }],
        projects: [{ name: "Tracker", technologies: ["React", "Node"], description: null }],
        experience: [null, " Internship ", ""],
    }))
    assert.equal(result.score, 82)
    assert.equal(result.phone, "12345")
    assert.deepEqual(result.education, ["degree: B.Tech; institution: University"])
    assert.deepEqual(result.projects, ["name: Tracker; technologies: React, Node"])
    assert.deepEqual(result.experience, ["Internship"])
})

test("rejects empty, malformed, truncated, and non-object responses", () => {
    for (const value of ["", null, '{"score":', "[]", "null", "42"]) {
        assert.throws(() => parseResumeData(value), /AI returned/)
    }
})

test("rejects invalid list fields, text fields, and scores", () => {
    assert.throws(() => parseResumeData('{"score":50,"skills":{}}'), /invalid skills list/)
    assert.throws(() => parseResumeData('{"score":50,"name":{}}'), /invalid name field/)
    for (const score of [null, "", "bad", -1, 101, true]) {
        assert.throws(() => parseResumeData(JSON.stringify({ score })), /invalid resume score/)
    }
})

test("does not allow AI output to overwrite server controlled fields", () => {
    const result = parseResumeData('{"score":70,"userId":"other-user","extractedText":"fake","_id":"fake"}')
    assert.equal(Object.hasOwn(result, "userId"), false)
    assert.equal(Object.hasOwn(result, "extractedText"), false)
    assert.equal(Object.hasOwn(result, "_id"), false)
})
