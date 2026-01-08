import fetch from "node-fetch";
import { env } from "../env.js";

const baseUrl = "https://smtp.maileroo.com/api/v2";

export async function sendMailerooEmail(args: {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}) {
  if (!env.MAILEROO_API_KEY) throw new Error("MAILEROO_API_KEY not configured");
  if (!env.MAILEROO_FROM_EMAIL) throw new Error("MAILEROO_FROM_EMAIL not configured");

  const payload: any = {
    from: { address: env.MAILEROO_FROM_EMAIL, name: env.MAILEROO_FROM_NAME },
    to: [{ address: args.to }],
    subject: args.subject,
  };

  if (args.html) payload.html = args.html;
  if (args.text) payload.text = args.text;

  const res = await fetch(`${baseUrl}/emails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${env.MAILEROO_API_KEY}`,
    },
    body: JSON.stringify(payload),
  });

  const json = (await res.json().catch(() => ({}))) as {
    message?: string;
    [key: string]: any;
  };
  
  if (!res.ok) {
    throw new Error(json?.message ?? `Maileroo send failed (HTTP ${res.status})`);
  }
  return json;
}
