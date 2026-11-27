import { PRIORITY_LABELS, STATUS_LABELS } from '../../constants/tickets';

/**
 * Isolated demo data for the mock adapter.
 *
 * Nothing in this folder is used when VITE_USE_MOCKS=false. The mock server
 * implements the same routes and payload contract documented in README.md.
 */

const DB_KEY = 'helpdesk_mock_db_v1';
const SESSION_KEY = 'helpdesk_mock_session_v1';

const DAY = 24 * 60 * 60 * 1000;

const users = [
  {
    id: 'usr_admin_1',
    name: 'Sarah Chen',
    email: 'admin@helpdesk.com',
    role: 'ADMIN',
    password: 'Admin@123',
  },
  {
    id: 'usr_admin_2',
    name: 'Marcus Reed',
    email: 'marcus@helpdesk.com',
    role: 'ADMIN',
    password: 'Admin@123',
  },
  {
    id: 'usr_user_1',
    name: 'Atul Verma',
    email: 'user@helpdesk.com',
    role: 'USER',
    password: 'User@123',
  },
  {
    id: 'usr_user_2',
    name: 'Priya Sharma',
    email: 'priya@helpdesk.com',
    role: 'USER',
    password: 'User@123',
  },
];

const ticketSeeds = [
  ['TKT-1042', 'VPN connection drops every few minutes', 'Technical Issue', 'HIGH', 'OPEN', 'usr_user_1', 'usr_admin_1', 0],
  ['TKT-1041', 'Unable to reset account password', 'Account Issue', 'MEDIUM', 'IN_PROGRESS', 'usr_user_1', 'usr_admin_2', 1],
  ['TKT-1040', 'Invoice shows duplicate payment', 'Payment Issue', 'URGENT', 'OPEN', 'usr_user_1', null, 2],
  ['TKT-1039', 'Dashboard crashes when exporting report', 'Bug Report', 'HIGH', 'IN_PROGRESS', 'usr_user_1', 'usr_admin_1', 3],
  ['TKT-1038', 'Request dark mode for mobile app', 'Feature Request', 'LOW', 'OPEN', 'usr_user_1', null, 4],
  ['TKT-1037', 'SSO login loop after latest update', 'Technical Issue', 'URGENT', 'RESOLVED', 'usr_user_1', 'usr_admin_1', 5],
  ['TKT-1036', 'Billing address not saving', 'Account Issue', 'MEDIUM', 'CLOSED', 'usr_user_1', 'usr_admin_2', 7],
  ['TKT-1035', 'Need CSV export for ticket history', 'Feature Request', 'LOW', 'RESOLVED', 'usr_user_1', null, 9],
  ['TKT-1034', 'Payment failed but amount was deducted', 'Payment Issue', 'URGENT', 'IN_PROGRESS', 'usr_user_1', 'usr_admin_1', 10],
  ['TKT-1033', 'App freezes on large attachments', 'Bug Report', 'HIGH', 'OPEN', 'usr_user_2', 'usr_admin_2', 1],
  ['TKT-1032', 'New employee onboarding access', 'Account Issue', 'MEDIUM', 'OPEN', 'usr_user_2', null, 2],
  ['TKT-1031', 'Refund request for annual plan', 'Payment Issue', 'HIGH', 'RESOLVED', 'usr_user_2', 'usr_admin_1', 6],
  ['TKT-1030', 'Two-factor authentication codes rejected', 'Technical Issue', 'URGENT', 'IN_PROGRESS', 'usr_user_2', 'usr_admin_2', 8],
  ['TKT-1029', 'Add keyboard shortcuts to ticket list', 'Feature Request', 'LOW', 'CLOSED', 'usr_user_2', null, 12],
  ['TKT-1028', 'Email notifications are not arriving', 'Technical Issue', 'HIGH', 'RESOLVED', 'usr_user_2', 'usr_admin_1', 14],
  ['TKT-1027', 'Profile picture upload fails', 'Bug Report', 'MEDIUM', 'CLOSED', 'usr_user_2', 'usr_admin_2', 18],
];

const descriptions = {
  'TKT-1042': 'The VPN disconnects roughly every five minutes while I am working remotely. I have to reconnect repeatedly, which interrupts calls and file uploads.',
  'TKT-1041': 'I requested a password reset link but the email never arrives. I checked spam and tried two different browsers. Please help me regain access.',
  'TKT-1040': 'My latest invoice has the same subscription charge listed twice. I need this corrected before I submit expenses for reimbursement.',
  'TKT-1039': 'Exporting the monthly analytics report crashes the dashboard and returns to the login screen. It only happens when more than 5,000 rows are selected.',
  'TKT-1038': 'A dark theme for the mobile application would make it much easier to use at night. Please consider adding it in a future release.',
  'TKT-1037': 'After the latest update, signing in with SSO redirects back to the login page in an endless loop. This blocks the whole team.',
  'TKT-1036': 'Changes to the billing address are not persisted. The form shows a success message, but the old address appears after a refresh.',
  'TKT-1035': 'I would like to export the full ticket history as CSV so I can analyse response times with our internal reporting tool.',
  'TKT-1034': 'The payment was marked as failed, but the amount was deducted from my card. I need confirmation and a receipt or a refund.',
  'TKT-1033': 'Uploading attachments larger than 10 MB freezes the application. I need to share design files with the support team.',
  'TKT-1032': 'Please provision access for three new employees who joined this week. They need the standard user role and access to the knowledge base.',
  'TKT-1031': 'We decided not to continue with the annual plan. I would like to request a prorated refund for the unused months.',
  'TKT-1030': 'The authenticator app codes are being rejected even though the time is correct. I cannot sign in without backup codes.',
  'TKT-1029': 'Keyboard shortcuts for navigating the ticket list and marking tickets as read would speed up our triage workflow considerably.',
  'TKT-1028': 'Ticket notification emails have stopped arriving. In-app notifications still work, but I miss replies when I am away from my desk.',
  'TKT-1027': 'Uploading a new profile picture fails with a generic error. I tried JPG and PNG files under 2 MB without success.',
};

function iso(daysAgo) {
  return new Date(Date.now() - daysAgo * DAY).toISOString();
}

function hoursAfter(timestamp, hours) {
  return new Date(new Date(timestamp).getTime() + hours * 60 * 60 * 1000).toISOString();
}

export function publicUser(user) {
  if (!user) return null;
  const { password: _password, ...safe } = user;
  return safe;
}

function buildSeed() {
  const tickets = ticketSeeds.map(
    ([code, title, category, priority, status, createdBy, assignedTo, daysAgo]) => {
      const createdAt = iso(daysAgo + 0.35);
      const updatedAt = iso(Math.max(daysAgo - 0.25, 0.02));

      return {
        id: code,
        code,
        title,
        description: descriptions[code],
        category,
        priority,
        status,
        createdBy,
        assignedTo,
        createdAt,
        updatedAt,
        resolvedAt: status === 'RESOLVED' || status === 'CLOSED' ? updatedAt : null,
      };
    },
  );

  const comments = [];
  const activities = [];

  tickets.forEach((ticket, index) => {
    const creator = users.find((user) => user.id === ticket.createdBy);
    const assignee = users.find((user) => user.id === ticket.assignedTo);

    activities.push({
      id: `act_${ticket.code}_created`,
      ticketId: ticket.id,
      type: 'CREATED',
      description: 'Ticket created',
      actorId: ticket.createdBy,
      createdAt: ticket.createdAt,
    });

    if (assignee) {
      activities.push({
        id: `act_${ticket.code}_assigned`,
        ticketId: ticket.id,
        type: 'ASSIGNED',
        description: `Ticket assigned to ${assignee.name}`,
        actorId: assignee.id,
        createdAt: hoursAfter(ticket.createdAt, 2),
      });
    }

    if (index % 3 === 0 && ticket.priority !== 'LOW') {
      activities.push({
        id: `act_${ticket.code}_priority`,
        ticketId: ticket.id,
        type: 'PRIORITY_CHANGED',
        description: `Priority changed to ${PRIORITY_LABELS[ticket.priority]}`,
        actorId: assignee?.id || 'usr_admin_1',
        createdAt: hoursAfter(ticket.createdAt, 3),
      });
    }

    if (ticket.status !== 'OPEN') {
      activities.push({
        id: `act_${ticket.code}_status`,
        ticketId: ticket.id,
        type: 'STATUS_CHANGED',
        description: `Status changed from Open to ${STATUS_LABELS[ticket.status]}`,
        actorId: assignee?.id || 'usr_admin_1',
        createdAt: ticket.updatedAt,
      });

      if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') {
        activities.push({
          id: `act_${ticket.code}_resolved`,
          ticketId: ticket.id,
          type: 'RESOLVED',
          description:
            ticket.status === 'CLOSED' ? 'Ticket closed' : 'Ticket marked as resolved',
          actorId: assignee?.id || 'usr_admin_1',
          createdAt: ticket.updatedAt,
        });
      }
    }

    if (index % 4 === 0) {
      activities.push({
        id: `act_${ticket.code}_updated`,
        ticketId: ticket.id,
        type: 'UPDATED',
        description: 'Ticket details updated',
        actorId: creator.id,
        createdAt: ticket.updatedAt,
      });
    }
  });

  const commentSeeds = [
    ['TKT-1042', 'usr_user_1', 'I am connected through the company VPN client, version 4.8.2.', 0.2],
    ['TKT-1042', 'usr_admin_1', 'Thanks Atul. Please try the beta client and let me know if the disconnects continue.', 0.1],
    ['TKT-1041', 'usr_admin_2', 'I triggered a fresh reset link for you. Please check your inbox again.', 0.3],
    ['TKT-1039', 'usr_user_1', 'I can reproduce this with the October dataset. Happy to share a screen recording.', 0.4],
    ['TKT-1034', 'usr_user_1', 'The transaction reference is PAY-88213 if that helps with the lookup.', 0.5],
    ['TKT-1030', 'usr_admin_2', 'We reset your authenticator enrolment. Please re-scan the QR code when you sign in.', 0.6],
  ];

  commentSeeds.forEach(([ticketId, authorId, message, daysAgo], index) => {
    comments.push({
      id: `cmt_${index + 1}`,
      ticketId,
      authorId,
      message,
      createdAt: iso(daysAgo),
    });
  });

  return { version: 1, users, tickets, comments, activities };
}

function canUseStorage() {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
}

export function loadDb() {
  if (!canUseStorage()) return buildSeed();

  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (!raw) {
      const seed = buildSeed();
      window.localStorage.setItem(DB_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed?.tickets || !parsed?.users) throw new Error('Invalid mock database');
    return parsed;
  } catch {
    const seed = buildSeed();
    saveDb(seed);
    return seed;
  }
}

export function saveDb(db) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* Storage can be unavailable in private browsing; data stays in memory. */
  }
}

export function resetDb() {
  const seed = buildSeed();
  saveDb(seed);
  clearSession();
  return seed;
}

export function getSessionUserId() {
  if (!canUseStorage()) return null;
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSession(userId) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(SESSION_KEY, userId);
  } catch {
    /* Ignore storage failures in the demo adapter. */
  }
}

export function clearSession() {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* Ignore storage failures in the demo adapter. */
  }
}

export function findUser(db, id) {
  return db.users.find((user) => user.id === id) || null;
}

export function publicUserById(db, id) {
  return publicUser(findUser(db, id));
}

export function publicUsers(db) {
  return db.users.map(publicUser);
}
