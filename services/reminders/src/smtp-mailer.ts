import nodemailer from 'nodemailer';
import type { EmailMessage, Mailer } from './types.js';

/** SMTP mailer. Locally it points at Mailpit; on AWS, swap in an SES mailer behind `Mailer`. */
export class SmtpMailer implements Mailer {
  private readonly transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'localhost',
    port: Number(process.env.SMTP_PORT ?? 1025),
    secure: false,
  });

  constructor(private readonly from = process.env.MAIL_FROM ?? 'reminders@subtracker.local') {}

  async send(message: EmailMessage): Promise<void> {
    await this.transport.sendMail({ from: this.from, ...message });
  }
}
