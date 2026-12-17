import { site } from "./content";

type ContactMail = { from: string; to: string; replyTo: string; subject: string; text: string };
type Send = (message: ContactMail) => Promise<{ data: { id: string } | null; error: unknown }>;

export async function handleContact(request: Request, send: Send) {
  const failure = (error: string, status = 400) => Response.json({ error }, { status });
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return failure("Check the form and try again.");
  const field = (key: string) => {
    const value = (body as Record<string, unknown>)[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const name = field("name");
  const email = field("email");
  const subject = field("subject");
  const message = field("message");
  if (!name || !email || !message) return failure("Name, email, and message are required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return failure("Invalid email address.");
  if (/[\n\r]/.test(name + subject)) return failure("Use one line for your name and the subject.");

  try {
    const result = await send({
      from: "Portfolio Contact <contact@mitchelcarson.com>",
      to: site.email,
      replyTo: email,
      subject: "[Portfolio] " + (subject || "New message from " + name),
      text: "Name: " + name + "\nEmail: " + email + "\n\n" + message,
    });
    if (result.data?.id && !result.error) return Response.json({ success: true });
  } catch {
    // Do not write personal details or provider errors to the server log.
  }
  return failure("The form couldn’t confirm your message. Please email me directly.", 502);
}
