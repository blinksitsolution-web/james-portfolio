import type { SiteContent } from "@/lib/content/schema"

const STATUS = { active: "Active", expired: "Expired", training: "Training" } as const

export default function CvDocument({ content }: { content: SiteContent }) {
  const email = content.site.social.find((item) => item.id === "email")
  const linkedin = content.site.social.find((item) => item.id === "linkedin")
  const grc = content.site.social.find((item) => item.id === "grc")

  return (
    <article className="mx-auto max-w-3xl bg-white px-6 py-8 text-gray-900 print:max-w-none print:px-0">
      <header className="border-b border-gray-300 pb-4 text-center">
        <h1 className="text-3xl font-bold tracking-wide">{content.site.hero.name}</h1>
        <p className="mt-1 text-lg text-gray-700">{content.site.hero.headline}</p>
        <p className="mt-3 text-sm text-gray-600">{content.site.hero.location}</p>
        <p className="mt-1 text-sm text-gray-600">
          {email && <a href={email.href}>{email.href.replace("mailto:", "")}</a>}
          {linkedin && (
            <>
              {" "}
              · <a href={linkedin.href}>{linkedin.label}</a>
            </>
          )}
          {grc && (
            <>
              {" "}
              · <a href={grc.href}>{grc.label}</a>
            </>
          )}
        </p>
      </header>

      <section className="mt-6">
        <h2 className="border-b border-gray-300 text-lg font-bold">Summary</h2>
        <p className="mt-2 text-sm leading-relaxed">{content.site.hero.summary}</p>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-gray-300 text-lg font-bold">Experience</h2>
        <div className="mt-3 space-y-4">
          {content.experience.map((item) => (
            <div key={item.id}>
              <div className="flex flex-col justify-between gap-1 sm:flex-row">
                <h3 className="font-semibold">
                  {item.role}, {item.organization}
                </h3>
                <p className="text-sm text-gray-600">
                  {item.start} – {item.end}
                </p>
              </div>
              <p className="mt-1 text-sm">{item.summary}</p>
              {item.highlights.length > 0 && (
                <ul className="mt-1 list-disc pl-5 text-sm">
                  {item.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-gray-300 text-lg font-bold">Education & training</h2>
        <div className="mt-3 space-y-3">
          {content.education.map((item) => (
            <div key={item.id}>
              <div className="flex flex-col justify-between gap-1 sm:flex-row">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.period}</p>
              </div>
              <p className="text-sm">{[item.organization, item.detail].filter(Boolean).join(" — ")}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-gray-300 text-lg font-bold">Certifications & training</h2>
        <ul className="mt-2 list-disc pl-5 text-sm">
          {content.certifications.map((item) => (
            <li key={item.id}>
              {item.name} — {item.issuer}
              {item.date ? ` (${item.date})` : ""} · {STATUS[item.status]}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-gray-300 text-lg font-bold">Skills</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {content.skills.categories.map((category) => (
            <li key={category.id}>
              <span className="font-medium">{category.category}:</span> {category.skills}
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
