import nodemailer from "nodemailer";

export async function notifyStaff(subject: string, text: string): Promise<void> {
  const host = process.env.SMTP_HOST?.trim() ?? "";
  const to = process.env.NOTIFY_EMAIL?.trim() ?? "";
  if (!host || !to) return;
  const port = Number(process.env.SMTP_PORT || "587");
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER || to,
    to,
    subject,
    text,
  });
}
