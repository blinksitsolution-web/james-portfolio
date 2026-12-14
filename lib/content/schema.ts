import { z } from "zod"

const phonePattern = /542947685|\+233|233542947685/

/** Public copy must not carry a personal phone number. Zod effects do not expose .min(), so length is applied first. */
export function publicText(minLength = 0) {
  const schema = minLength > 0 ? z.string().min(minLength) : z.string()
  return schema.superRefine((value, ctx) => {
    if (phonePattern.test(value)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Personal phone numbers cannot be published",
      })
    }
  })
}

export const socialLinkSchema = z.object({
  id: z.string().min(1),
  label: publicText(1),
  href: publicText(1),
})

export const siteSchema = z.object({
  seo: z.object({
    title: publicText(1),
    description: publicText(1),
  }),
  nav: z
    .array(
      z.object({
        name: publicText(1),
        href: z.string().min(1),
        id: z.string().min(1),
      }),
    )
    .min(1),
  hero: z.object({
    greeting: publicText(1),
    name: publicText(1),
    headline: publicText(1),
    badges: z.array(publicText(1)).min(1),
    summary: publicText(1),
    location: publicText(1),
    image: z.string().min(1),
    imageAlt: publicText(1),
    ctas: z
      .array(
        z.object({
          label: publicText(1),
          href: z.string().min(1),
          variant: z.enum(["default", "outline"]),
        }),
      )
      .min(1),
  }),
  about: z.object({
    heading: publicText(1),
    tabs: z
      .array(
        z.object({
          id: z.string().min(1),
          label: publicText(1),
          paragraphs: z.array(publicText(1)).min(1),
        }),
      )
      .min(1),
  }),
  elevator: z.object({
    heading: publicText(1),
    headingAccent: publicText(1),
    intro: publicText(1),
    videoSrc: z.string().min(1),
    poster: z.string().min(1),
    closing: publicText(1),
    ctaLabel: publicText(1),
    ctaHref: z.string().min(1),
  }),
  contact: z.object({
    heading: publicText(1),
    title: publicText(1),
    description: publicText(1),
    helpHeading: publicText(1),
    help: z.array(publicText(1)).min(1),
    formTitle: publicText(1),
    formDescription: publicText(1),
    emailjs: z.object({
      serviceId: z.string().min(1),
      templateId: z.string().min(1),
      publicKey: z.string().min(1),
    }),
  }),
  footer: z.object({
    blurb: publicText(1),
    newsletter: publicText(1),
    blogLabel: publicText(1),
    blogUrl: z.string().url(),
    builtWith: publicText(1),
  }),
  social: z.array(socialLinkSchema).min(1),
})

export const experienceItemSchema = z.object({
  id: z.string().min(1),
  role: publicText(1),
  organization: publicText(1),
  start: publicText(1),
  end: publicText(1),
  location: publicText(),
  summary: publicText(1),
  highlights: z.array(publicText()),
})

export const educationItemSchema = z.object({
  id: z.string().min(1),
  title: publicText(1),
  organization: publicText(1),
  period: publicText(1),
  detail: publicText(),
  kind: z.enum(["degree", "diploma", "training"]),
})

export const skillsSchema = z.object({
  heading: publicText(1),
  categories: z
    .array(
      z.object({
        id: z.string().min(1),
        category: publicText(1),
        skills: publicText(1),
        icon: z.string().min(1),
      }),
    )
    .min(1),
  levels: z.array(
    z.object({
      id: z.string().min(1),
      name: publicText(1),
      level: z.number().int().min(0).max(100),
    }),
  ),
})

export const certificationItemSchema = z.object({
  id: z.string().min(1),
  name: publicText(1),
  issuer: publicText(1),
  date: publicText(),
  status: z.enum(["active", "expired", "training"]),
})

export const qualityItemSchema = z.object({
  id: z.string().min(1),
  title: publicText(1),
  description: publicText(1),
  icon: z.string().min(1),
})

export const projectItemSchema = z.object({
  id: z.string().min(1),
  title: publicText(1),
  role: publicText(1),
  description: publicText(1),
  tech: z.array(publicText(1)),
  liveLink: z.string().min(1).nullable(),
  githubLink: z.string().min(1).nullable(),
  achievements: z.array(publicText()),
  challenge: publicText(),
  solution: publicText(),
  caseStudy: z
    .object({
      title: publicText(1),
      requirements: z.array(publicText(1)),
    })
    .nullable(),
})

export const testimonialItemSchema = z.object({
  id: z.string().min(1),
  quote: publicText(1),
  author: publicText(1),
  role: publicText(1),
})

export const articleItemSchema = z.object({
  id: z.string().min(1),
  title: publicText(1),
  description: publicText(1),
  date: publicText(1),
  readTime: publicText(1),
  tags: z.array(publicText(1)),
  url: z.string().url(),
})

export const contentSchema = z.object({
  site: siteSchema,
  experience: z.array(experienceItemSchema).min(1),
  education: z.array(educationItemSchema).min(1),
  skills: skillsSchema,
  certifications: z.array(certificationItemSchema).min(1),
  qualities: z.array(qualityItemSchema).min(1),
  projects: z.array(projectItemSchema).min(1),
  testimonials: z.array(testimonialItemSchema).min(1),
  articles: z.array(articleItemSchema),
})

export type SiteContent = z.infer<typeof contentSchema>
export type SocialLink = z.infer<typeof socialLinkSchema>

export const CONTENT_FILE_NAMES = [
  "site",
  "experience",
  "education",
  "skills",
  "certifications",
  "qualities",
  "projects",
  "testimonials",
  "articles",
] as const

export type ContentFileName = (typeof CONTENT_FILE_NAMES)[number]

export function contentFilePath(name: ContentFileName) {
  return `content/${name}.json`
}
