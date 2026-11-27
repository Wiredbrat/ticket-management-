import {
  createTicket,
  loginUser,
  makeAdmin,
  registerUser,
} from './helpers.js';

async function setupAdminAndUser() {
  await registerUser({ name: 'Sarah Chen', email: 'admin@test.com' });
  await makeAdmin('admin@test.com');
  const admin = await loginUser('admin@test.com', 'Password@123');
  const user = await registerUser({ name: 'Atul Verma', email: 'user@test.com' });
  return { admin, user };
}

describe('Admin ticket management', () => {
  it('lists, searches, filters, sorts and paginates all tickets', async () => {
    const { admin, user } = await setupAdminAndUser();
    await createTicket(user.agent, {
      title: 'Refund for duplicate charge',
      category: 'Payment Issue',
      priority: 'URGENT',
    });
    await createTicket(user.agent, {
      title: 'Cannot reset password',
      category: 'Account Issue',
    });
    await createTicket(user.agent, {
      title: 'Another account problem',
      category: 'Account Issue',
    });

    const all = await admin.agent.get('/api/v1/admin/tickets?page=1&limit=2');
    expect(all.status).toBe(200);
    expect(all.body.data.tickets).toHaveLength(2);
    expect(all.body.data.pagination).toMatchObject({ page: 1, limit: 2, total: 3, pages: 2 });

    const search = await admin.agent.get('/api/v1/admin/tickets?search=refund');
    expect(search.body.data.tickets).toHaveLength(1);
    expect(search.body.data.tickets[0].title).toMatch(/Refund/);

    const filtered = await admin.agent.get(
      '/api/v1/admin/tickets?category=Account%20Issue&priority=MEDIUM',
    );
    expect(filtered.body.data.pagination.total).toBe(2);

    const sorted = await admin.agent.get(
      '/api/v1/admin/tickets?sortBy=title&sortOrder=asc&limit=100',
    );
    const titles = sorted.body.data.tickets.map((ticket) => ticket.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
  });

  it('accepts empty filter values from form-style query strings', async () => {
    const { admin, user } = await setupAdminAndUser();
    await createTicket(user.agent);

    const response = await admin.agent.get(
      '/api/v1/admin/tickets?search=&status=&priority=&category=&dateFrom=&dateTo=&sortBy=createdAt&sortOrder=desc&page=1&limit=10',
    );
    expect(response.status).toBe(200);
    expect(response.body.data.pagination.total).toBe(1);
  });

  it('updates status, priority and assignment with reliable audit records', async () => {
    const { admin, user } = await setupAdminAndUser();
    const { ticket } = await createTicket(user.agent);

    const status = await admin.agent
      .patch(`/api/v1/admin/tickets/${ticket.id}/status`)
      .send({ status: 'IN_PROGRESS' });
    expect(status.status).toBe(200);
    expect(status.body.data.ticket.status).toBe('IN_PROGRESS');

    const priority = await admin.agent
      .patch(`/api/v1/admin/tickets/${ticket.id}/priority`)
      .send({ priority: 'HIGH' });
    expect(priority.status).toBe(200);
    expect(priority.body.data.ticket.priority).toBe('HIGH');

    const assigned = await admin.agent
      .patch(`/api/v1/admin/tickets/${ticket.id}/assign`)
      .send({ assigneeId: admin.user.id });
    expect(assigned.status).toBe(200);
    expect(assigned.body.data.ticket.assignedTo.id).toBe(admin.user.id);

    const assignedList = await admin.agent.get(
      `/api/v1/admin/tickets?assignedTo=${admin.user.id}`,
    );
    expect(assignedList.body.data.pagination.total).toBe(1);

    const activity = await user.agent.get(`/api/v1/tickets/${ticket.id}/activity`);
    expect(activity.status).toBe(200);
    expect(activity.body.data.activities.map((item) => item.action)).toEqual(
      expect.arrayContaining([
        'STATUS_CHANGED',
        'PRIORITY_CHANGED',
        'TICKET_ASSIGNED',
      ]),
    );

    const statusActivity = activity.body.data.activities.find(
      (item) => item.action === 'STATUS_CHANGED',
    );
    expect(statusActivity.description).toMatch(/OPEN to IN_PROGRESS/);
  });

  it('rejects invalid assignment targets and privileged user updates', async () => {
    const { admin, user } = await setupAdminAndUser();
    const { ticket } = await createTicket(user.agent);

    const invalidAssignee = await admin.agent
      .patch(`/api/v1/admin/tickets/${ticket.id}/assign`)
      .send({ assigneeId: user.user.id });
    expect(invalidAssignee.status).toBe(400);

    const statusFromUser = await user.agent
      .patch(`/api/v1/admin/tickets/${ticket.id}/status`)
      .send({ status: 'CLOSED' });
    expect(statusFromUser.status).toBe(403);
  });

  it('returns dashboard statistics and admin comments', async () => {
    const { admin, user } = await setupAdminAndUser();
    const first = await createTicket(user.agent, { priority: 'HIGH' });
    await createTicket(user.agent, { priority: 'LOW' });

    const comment = await admin.agent
      .post(`/api/v1/tickets/${first.ticket.id}/comments`)
      .send({ message: 'We are looking into this now.' });
    expect(comment.status).toBe(201);
    expect(comment.body.data.comment.author.id).toBe(admin.user.id);

    const dashboard = await admin.agent.get('/api/v1/admin/dashboard');
    expect(dashboard.status).toBe(200);
    expect(dashboard.body.data.stats.total).toBe(2);
    expect(dashboard.body.data.stats.open).toBe(2);
    expect(dashboard.body.data.stats.highPriority).toBe(1);
    expect(dashboard.body.data.charts.byStatus).toHaveLength(4);
    expect(dashboard.body.data.trends).toHaveLength(14);

    const userDashboard = await user.agent.get('/api/v1/dashboard/user');
    expect(userDashboard.status).toBe(200);
    expect(userDashboard.body.data.stats.total).toBe(2);
  });

  it('lists administrators for the assignment dropdown', async () => {
    const { admin } = await setupAdminAndUser();
    const response = await admin.agent.get('/api/v1/admin/admins');
    expect(response.status).toBe(200);
    expect(response.body.data.admins).toHaveLength(1);
    expect(response.body.data.admins[0].email).toBe('admin@test.com');
  });
});
