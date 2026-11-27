import {
  createTicket,
  loginUser,
  makeAdmin,
  registerUser,
} from './helpers.js';

describe('User tickets', () => {
  it('creates a ticket and strips privileged fields from the payload', async () => {
    const { agent, user } = await registerUser({ email: 'owner@example.com' });
    const foreignId = '000000000000000000000000';

    const { response, ticket } = await createTicket(agent, {
      title: 'Duplicate invoice charge',
      description: 'The same charge appears twice on my latest invoice.',
      category: 'Payment Issue',
      priority: 'URGENT',
      status: 'CLOSED',
      createdBy: foreignId,
      assignedTo: foreignId,
    });

    expect(response.status).toBe(201);
    expect(ticket.status).toBe('OPEN');
    expect(ticket.createdBy.id).toBe(user.id);
    expect(ticket.assignedTo).toBeNull();
    expect(ticket.code).toMatch(/^TKT-/);
  });

  it('prevents one user from viewing or deleting another user ticket', async () => {
    const owner = await registerUser({ email: 'owner2@example.com' });
    const other = await registerUser({ email: 'other2@example.com' });
    const { ticket } = await createTicket(owner.agent);

    const view = await other.agent.get(`/api/v1/tickets/${ticket.id}`);
    expect(view.status).toBe(403);

    const remove = await other.agent.delete(`/api/v1/tickets/${ticket.id}`);
    expect(remove.status).toBe(403);

    const mine = await other.agent.get('/api/v1/tickets/my-tickets');
    expect(mine.status).toBe(200);
    expect(mine.body.data.tickets).toHaveLength(0);
    expect(mine.body.data.pagination.total).toBe(0);
  });

  it('allows editing an OPEN ticket but never status or assignment changes', async () => {
    const owner = await registerUser({ email: 'editor@example.com' });
    const { ticket } = await createTicket(owner.agent);

    const update = await owner.agent.patch(`/api/v1/tickets/${ticket.id}`).send({
      title: 'Updated login issue title',
      status: 'CLOSED',
      priority: 'URGENT',
      assignedTo: '000000000000000000000000',
    });

    expect(update.status).toBe(200);
    expect(update.body.data.ticket.title).toBe('Updated login issue title');
    expect(update.body.data.ticket.status).toBe('OPEN');
    expect(update.body.data.ticket.priority).toBe('MEDIUM');
    expect(update.body.data.ticket.assignedTo).toBeNull();
  });

  it('locks user edits once an admin moves the ticket to IN_PROGRESS', async () => {
    const owner = await registerUser({ email: 'locked@example.com' });
    await makeAdmin('locked@example.com');
    const admin = await loginUser('locked@example.com', 'Password@123');
    const { ticket } = await createTicket(admin.agent);

    const status = await admin.agent
      .patch(`/api/v1/admin/tickets/${ticket.id}/status`)
      .send({ status: 'IN_PROGRESS' });
    expect(status.status).toBe(200);
    expect(status.body.data.ticket.status).toBe('IN_PROGRESS');

    const edit = await admin.agent
      .patch(`/api/v1/tickets/${ticket.id}`)
      .send({ title: 'Should be rejected' });
    expect(edit.status).toBe(403);
  });

  it('lets the owner delete an OPEN ticket', async () => {
    const owner = await registerUser({ email: 'deleter@example.com' });
    const { ticket } = await createTicket(owner.agent);

    const response = await owner.agent.delete(`/api/v1/tickets/${ticket.id}`);
    expect(response.status).toBe(200);

    const lookup = await owner.agent.get(`/api/v1/tickets/${ticket.id}`);
    expect(lookup.status).toBe(404);
  });

  it('scopes comments and activity to the owner', async () => {
    const owner = await registerUser({ email: 'commentowner@example.com' });
    const other = await registerUser({ email: 'commentother@example.com' });
    const { ticket } = await createTicket(owner.agent);

    const added = await owner.agent
      .post(`/api/v1/tickets/${ticket.id}/comments`)
      .send({ message: 'I can reproduce this on every login attempt.' });
    expect(added.status).toBe(201);
    expect(added.body.data.comment.message).toMatch(/reproduce/);

    const comments = await owner.agent.get(`/api/v1/tickets/${ticket.id}/comments`);
    expect(comments.status).toBe(200);
    expect(comments.body.data.comments).toHaveLength(1);

    const activity = await owner.agent.get(`/api/v1/tickets/${ticket.id}/activity`);
    expect(activity.status).toBe(200);
    expect(activity.body.data.activities.map((item) => item.action)).toEqual(
      expect.arrayContaining(['TICKET_CREATED', 'COMMENT_ADDED']),
    );
    expect(activity.body.data.activities[0].actor.id).toBe(owner.user.id);

    const forbiddenComments = await other.agent.get(
      `/api/v1/tickets/${ticket.id}/comments`,
    );
    expect(forbiddenComments.status).toBe(403);

    const forbiddenActivity = await other.agent.get(
      `/api/v1/tickets/${ticket.id}/activity`,
    );
    expect(forbiddenActivity.status).toBe(403);
  });
});
