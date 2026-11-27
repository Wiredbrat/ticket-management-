import { env } from '../config/env.js';

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);

const ticketLink = (ticket) => `${env.clientUrl}/tickets/${ticket?.id || ticket?._id}`;

function template(title, bodyText, bodyHtml, ticket) {
  const url = escapeHtml(ticketLink(ticket));
  return {
    subject: title,
    text: `${title}\n\n${bodyText}\n\nView ticket: ${url}`,
    html: `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#111">
      <h2>${escapeHtml(title)}</h2><p>${bodyHtml}</p>
      <p><a href="${url}">View ticket</a></p>
      <hr><small>HelpDesk notification</small></body></html>`,
  };
}

export const emailTemplates = {
  ticketCreated({ ticket, actor }) {
    return template(
      `Ticket received: ${ticket.title}`,
      `Hi ${ticket.createdBy?.name || 'there'},\n\nWe received your ticket "${ticket.title}". Our team will review it shortly.`,
      `Hi ${escapeHtml(ticket.createdBy?.name || 'there')},<br><br>We received your ticket <strong>${escapeHtml(ticket.title)}</strong>. Our team will review it shortly.`,
      ticket,
    );
  },

  commentAdded({ ticket, actor, comment }) {
    return template(
      `New comment on: ${ticket.title}`,
      `${actor?.name || 'Someone'} commented: ${comment.message}`,
      `<strong>${escapeHtml(actor?.name || 'Someone')}</strong> commented:<br>${escapeHtml(comment.message)}`,
      ticket,
    );
  },

  ticketAssigned({ ticket, actor, assignee }) {
    return template(
      `Ticket assigned: ${ticket.title}`,
      `${actor?.name || 'An administrator'} assigned "${ticket.title}"${assignee?.name ? ` to ${assignee.name}` : ''}.`,
      `${escapeHtml(actor?.name || 'An administrator')} assigned <strong>${escapeHtml(ticket.title)}</strong>${assignee?.name ? ` to ${escapeHtml(assignee.name)}` : ''}.`,
      ticket,
    );
  },

  statusChanged({ ticket, actor, metadata }) {
    return template(
      `Status updated: ${ticket.title}`,
      `${actor?.name || 'An administrator'} changed the status from ${metadata?.from || 'N/A'} to ${metadata?.to || 'N/A'}.`,
      `${escapeHtml(actor?.name || 'An administrator')} changed the status from <strong>${escapeHtml(metadata?.from || 'N/A')}</strong> to <strong>${escapeHtml(metadata?.to || 'N/A')}</strong>.`,
      ticket,
    );
  },

  ticketResolved({ ticket, actor }) {
    return template(
      `Ticket resolved: ${ticket.title}`,
      `${actor?.name || 'An administrator'} marked "${ticket.title}" as resolved.`,
      `${escapeHtml(actor?.name || 'An administrator')} marked <strong>${escapeHtml(ticket.title)}</strong> as resolved.`,
      ticket,
    );
  },
};
