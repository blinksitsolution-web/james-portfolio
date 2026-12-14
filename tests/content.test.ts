import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { contentSchema } from "../lib/content/schema"

const root = path.join(import.meta.dirname, "..")

function readContent() {
  const names = ["site", "experience", "education", "skills", "certifications", "qualities", "projects", "testimonials", "articles"]
  const data: Record<string, unknown> = {}
  for (const name of names) {
    data[name] = JSON.parse(fs.readFileSync(path.join(root, "content", `${name}.json`), "utf8"))
  }
  return contentSchema.parse(data)
}

test("shipped content matches the schema", () => {
  const content = readContent()
  assert.equal(content.site.hero.name, "James Ackah-Blay")
  assert.equal(content.site.seo.title, "James Ackah-Blay | GRC & Cloud Security Compliance")
})

test("public content has no phone number and uses the confirmed profile", () => {
  const raw = fs.readFileSync(path.join(root, "content", "site.json"), "utf8")
  const all = fs.readdirSync(path.join(root, "content")).map((file) => fs.readFileSync(path.join(root, "content", file), "utf8")).join("\n")
  assert.equal(all.includes("542947685"), false)
  assert.equal(all.includes("+233"), false)
  assert.equal(all.includes("3+"), false)
  assert.equal(all.includes("Codomax"), false)
  assert.equal(all.includes("Developer Associate"), false)
  assert.equal(all.includes("2x AWS"), false)
  assert.match(raw, /https:\/\/www\.linkedin\.com\/in\/jamesackahblay/)
  assert.match(raw, /https:\/\/github\.com\/blinksitsolution-web\/CyberSecurity/)
  assert.match(raw, /jamesblay80@gmail.com/)
})

test("experience, education, and certifications match the confirmed record", () => {
  const content = readContent()
  const roles = content.experience.map((item) => item.role)
  assert.equal(roles.includes("DevOps Engineer"), false)
  assert.equal(JSON.stringify(content.experience).includes("2021"), false)

  const kolonos = content.experience.find((item) => item.organization === "Kolonos BV")
  assert.ok(kolonos)
  assert.equal(kolonos.role, "System Administrator")
  assert.equal(kolonos.start, "Mar 2022")
  assert.equal(kolonos.end, "Present")
  assert.match(kolonos.summary, /4\+ years/)

  const intern = content.experience.find((item) => item.organization === "YesYouCan Cyber Secure")
  assert.equal(intern?.role, "Cybersecurity Intern (Remote)")
  assert.equal(intern?.start, "Feb 2026")
  assert.equal(intern?.end, "Jul 2026")
  assert.match(intern?.highlights.join(" ") ?? "", /CIS Windows 11/)
  assert.match(intern?.highlights.join(" ") ?? "", /OWASP Dependency-Check/)

  const exlearn = content.experience.find((item) => item.organization === "ExLearn Technologies")
  assert.equal(exlearn?.role, "DevOps Intern (Remote)")
  assert.equal(exlearn?.start, "Oct 2024")
  assert.equal(exlearn?.end, "Dec 2024")

  const instructing = content.experience.filter((item) => item.organization === "Charlotte Dolphyne Technical Institute")
  assert.deepEqual(instructing.map((item) => `${item.start}–${item.end}`).sort(), ["Apr 2023–Sep 2023", "Apr 2025–Present"])

  const degree = content.education.find((item) => item.title.startsWith("BSc"))
  assert.equal(degree?.period, "2019–2023")
  assert.match(degree?.detail ?? "", /Second Class Upper/)
  const diploma = content.education.find((item) => item.title.startsWith("Advanced Diploma"))
  assert.equal(diploma?.period, "2008–2012")
  assert.ok(content.education.some((item) => item.title.includes("YesYouCan CyberSecure GRC")))
  assert.ok(content.education.some((item) => item.title.includes("Maxim Nyansa")))

  const active = content.certifications.filter((item) => item.status === "active")
  assert.deepEqual(active.map((item) => item.name), ["AWS Certified Solutions Architect – Associate"])
  const expired = content.certifications.find((item) => item.name.includes("Cloud Practitioner"))
  assert.equal(expired?.status, "expired")

  const skillText = content.skills.categories.map((item) => item.skills).join(" ")
  for (const skill of ["ISO 27001", "SOC 2", "NIST CSF 2.0", "NIST SP 800-30", "Act 843", "PCI DSS", "CIS Benchmarks", "Terraform", "GitHub Actions"]) {
    assert.match(skillText, new RegExp(skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
  }
})

test("schema rejects a personal phone number", () => {
  const content = readContent()
  content.site.hero.summary = "Call +233 542947685"
  const result = contentSchema.safeParse(content)
  assert.equal(result.success, false)
})
