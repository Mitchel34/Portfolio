import { Resend } from "resend";
import { handleContact } from "@/lib/contact";

export async function POST(request: Request) {
  return handleContact(request, email => new Resend(process.env.RESEND_API_KEY).emails.send(email));
}
