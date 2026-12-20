import * as admin from 'firebase-admin';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { defineSecret } from 'firebase-functions/params';
import * as logger from 'firebase-functions/logger';
import { Resend } from 'resend';

admin.initializeApp();

const RESEND_API_KEY = defineSecret('RESEND_API_KEY');
const RESTAURANT_OWNER_EMAIL = defineSecret('RESTAURANT_OWNER_EMAIL');

const FROM_ADDRESS = process.env.EMAIL_FROM || 'LUMIÈRE Dining <reservations@lumieredining.in>';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getResendClient(): Resend | null {
  const key = RESEND_API_KEY.value();
  if (!key) {
    logger.warn('RESEND_API_KEY secret is not configured. Skipping email delivery.');
    return null;
  }
  return new Resend(key);
}

function buildEmailLayout(title: string, bodyHtml: string): string {
  return `
    <!doctype html>
    <html lang="en">
      <body style="margin:0;padding:0;background:#F7F4EE;font-family:Inter,Arial,sans-serif;color:#252525;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E5DFD3;">
                <tr>
                  <td style="background:#171717;padding:28px 32px;text-align:center;">
                    <div style="font-family:Georgia,serif;font-size:24px;letter-spacing:0.22em;color:#F7F4EE;">LUMIÈRE</div>
                    <div style="font-size:11px;letter-spacing:0.18em;color:#C6A15B;margin-top:6px;">MODERN DINING &amp; KITCHEN</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:36px 32px;">
                    <h1 style="font-family:Georgia,serif;font-size:24px;font-weight:400;color:#171717;margin:0 0 16px;">${escapeHtml(title)}</h1>
                    ${bodyHtml}
                  </td>
                </tr>
                <tr>
                  <td style="padding:24px 32px;border-top:1px solid #E5DFD3;font-size:12px;color:#777777;line-height:1.6;">
                    42 Lavelle Road, Shanthala Nagar, Bengaluru 560001<br />
                    Tuesday – Sunday · Lunch 12:00 PM – 3:00 PM · Dinner 6:30 PM – 11:00 PM<br />
                    Concierge: +91 80 4123 7890 · concierge@lumieredining.in
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

// 1. Welcome email after customer profile creation (Firebase Auth handles email verification)
export const sendWelcomeEmailOnProfileCreate = onDocumentCreated(
  {
    document: 'users/{userId}',
    database: 'ai-studio-b2e9938f-5921-4d97-9ffb-aa1a0ba91122',
    secrets: [RESEND_API_KEY],
  },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const user = snap.data();
    const resend = getResendClient();
    if (!resend || !user.email) return;

    const fullName = escapeHtml(String(user.fullName || 'Guest'));
    await resend.emails.send({
      from: FROM_ADDRESS,
      to: String(user.email),
      subject: 'Welcome to LUMIÈRE – Modern Dining & Kitchen',
      html: buildEmailLayout(
        `Welcome, ${fullName}`,
        `
          <p style="font-size:15px;line-height:1.7;margin:0 0 16px;">
            Thank you for joining LUMIÈRE. Your dining profile is now active, allowing you to manage table reservations and revisit your evenings with us.
          </p>
          <p style="font-size:15px;line-height:1.7;margin:0;">
            Please verify your email address using the separate link sent by our authentication service to unlock full account security.
          </p>
        `
      ),
    });
  }
);

// 2. Reservation confirmation to customer + notification to restaurant owner
export const sendReservationEmails = onDocumentCreated(
  {
    document: 'reservations/{reservationId}',
    database: 'ai-studio-b2e9938f-5921-4d97-9ffb-aa1a0ba91122',
    secrets: [RESEND_API_KEY, RESTAURANT_OWNER_EMAIL],
  },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const r = snap.data();
    const resend = getResendClient();
    if (!resend) return;

    const code = escapeHtml(String(r.reservationCode || snap.id));
    const name = escapeHtml(String(r.customerName || 'Guest'));
    const date = escapeHtml(String(r.date || ''));
    const time = escapeHtml(String(r.time || ''));
    const guests = escapeHtml(String(r.guests || ''));
    const requests = escapeHtml(String(r.specialRequests || 'None'));
    const phone = escapeHtml(String(r.phone || ''));
    const email = String(r.email || '');

    const detailsTable = `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border:1px solid #E5DFD3;margin:20px 0;font-size:14px;">
        <tr><td style="color:#777777;width:40%;">Reservation ID</td><td style="color:#171717;font-weight:600;">${code}</td></tr>
        <tr><td style="color:#777777;">Guest Name</td><td>${name}</td></tr>
        <tr><td style="color:#777777;">Date</td><td>${date}</td></tr>
        <tr><td style="color:#777777;">Time</td><td>${time}</td></tr>
        <tr><td style="color:#777777;">Party Size</td><td>${guests} Guests</td></tr>
        <tr><td style="color:#777777;">Phone</td><td>${phone}</td></tr>
        <tr><td style="color:#777777;">Special Requests</td><td>${requests}</td></tr>
      </table>
    `;

    // Customer confirmation
    if (email) {
      await resend.emails.send({
        from: FROM_ADDRESS,
        to: email,
        subject: `Reservation Received · ${code} – LUMIÈRE`,
        html: buildEmailLayout(
          'Your table request has been received',
          `
            <p style="font-size:15px;line-height:1.7;margin:0 0 12px;">Dear ${name},</p>
            <p style="font-size:15px;line-height:1.7;margin:0;">
              Thank you for choosing LUMIÈRE. Our concierge team has logged your reservation request and will confirm table seating shortly.
            </p>
            ${detailsTable}
            <p style="font-size:13px;color:#777777;line-height:1.6;margin:0;">
              For changes or dietary notes, reply to concierge@lumieredining.in with your reservation reference ${code}.
            </p>
          `
        ),
      });
    }

    // Owner alert
    const ownerEmail = RESTAURANT_OWNER_EMAIL.value();
    if (ownerEmail) {
      await resend.emails.send({
        from: FROM_ADDRESS,
        to: ownerEmail,
        subject: `New Reservation · ${code} (${guests} guests on ${date})`,
        html: buildEmailLayout(
          'New Table Reservation',
          `
            <p style="font-size:15px;line-height:1.7;margin:0;">
              A new reservation request has been recorded in Firestore and awaits confirmation in the Admin Dashboard.
            </p>
            ${detailsTable}
            <p style="font-size:13px;color:#777777;">Guest email: ${escapeHtml(email)}</p>
          `
        ),
      });
    }
  }
);

// 3. Contact enquiry acknowledgement + restaurant owner notification
export const sendContactEnquiryEmails = onDocumentCreated(
  {
    document: 'contact_messages/{messageId}',
    database: 'ai-studio-b2e9938f-5921-4d97-9ffb-aa1a0ba91122',
    secrets: [RESEND_API_KEY, RESTAURANT_OWNER_EMAIL],
  },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const msg = snap.data();
    const resend = getResendClient();
    if (!resend) return;

    const fullName = escapeHtml(String(msg.fullName || 'Guest'));
    const subject = escapeHtml(String(msg.subject || 'Enquiry'));
    const messageBody = escapeHtml(String(msg.message || ''));
    const phone = escapeHtml(String(msg.phone || 'Not provided'));
    const email = String(msg.email || '');

    if (email) {
      await resend.emails.send({
        from: FROM_ADDRESS,
        to: email,
        subject: `We received your enquiry – LUMIÈRE`,
        html: buildEmailLayout(
          'Thank you for contacting LUMIÈRE',
          `
            <p style="font-size:15px;line-height:1.7;margin:0 0 12px;">Dear ${fullName},</p>
            <p style="font-size:15px;line-height:1.7;margin:0 0 16px;">
              We have received your message regarding <strong>${subject}</strong>. Our hospitality team responds to all enquiries within 24 hours.
            </p>
            <div style="background:#F7F4EE;border:1px solid #E5DFD3;padding:16px;font-size:14px;line-height:1.6;">
              ${messageBody}
            </div>
          `
        ),
      });
    }

    const ownerEmail = RESTAURANT_OWNER_EMAIL.value();
    if (ownerEmail) {
      await resend.emails.send({
        from: FROM_ADDRESS,
        to: ownerEmail,
        subject: `New Enquiry: ${subject}`,
        html: buildEmailLayout(
          'New Contact Enquiry',
          `
            <p style="font-size:14px;line-height:1.6;margin:0 0 12px;">
              <strong>From:</strong> ${fullName} (${escapeHtml(email)})<br />
              <strong>Phone:</strong> ${phone}<br />
              <strong>Subject:</strong> ${subject}
            </p>
            <div style="background:#F7F4EE;border:1px solid #E5DFD3;padding:16px;font-size:14px;line-height:1.6;">
              ${messageBody}
            </div>
          `
        ),
      });
    }
  }
);
