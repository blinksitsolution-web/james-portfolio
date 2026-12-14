"use server"

type ContactFormData = {
  name: string
  email: string
  subject: string
  message: string
}

export async function sendContactEmail(data: ContactFormData) {
  if (!process.env.RESEND_API_KEY) {
    return { success: false, error: "Email delivery is not configured" }
  }
  console.log("Contact form submission received for", data.email)
  return { success: true }
}

export async function subscribeToNewsletter(data: { email: string }) {
  if (!data.email.includes("@")) {
    return { success: false, error: "Invalid email" }
  }
  return { success: true }
}
