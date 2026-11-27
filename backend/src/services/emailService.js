import { env, isEmailConfigured } from '../config/env.js';
import { logger } from '../utils/logger.js';

const RESEND_API_URL = 'https://api.resend.com/emails';
const REQUEST_TIMEOUT_MS = 8000;

/**
 * Small Resend wrapper. Keeping it here means controllers, services and event
 * listeners never talk to the provider directly, and swapping providers later
 * only changes this file.
 */
class ResendClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
  }

  async send({ from, to, subject, text, html }) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(RESEND_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: Array.isArray(to) ? to : [to],
          subject,
          text,
          html,
        }),
        signal: controller.signal,
      });

      const body = await response.text();
      if (!response.ok) {
        throw new Error(`Resend responded ${response.status}: ${body}`);
      }
      return body ? JSON.parse(body) : {};
    } finally {
      clearTimeout(timer);
    }
  }
}

const client = isEmailConfigured ? new ResendClient(env.resend.apiKey) : null;

/**
 * Email is a non-critical side effect: a missing API key or delivery failure
 * is logged but never thrown back into the request that triggered it.
 */
export async function sendTemplateEmail(to, buildTemplate, context = {}) {
  if (!to) return false;

  if (!client) {
    if (!env.isTest) {
      logger.info(
        `Email skipped (set RESEND_API_KEY and EMAIL_FROM to enable): ${buildTemplate.name || 'template'}`,
      );
    }
    return false;
  }

  const mail = buildTemplate(context);
  try {
    await client.send({
      from: env.resend.from,
      to,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
    return true;
  } catch (error) {
    logger.error('Resend email delivery failed', error?.message || error);
    return false;
  }
}

export { ResendClient };
