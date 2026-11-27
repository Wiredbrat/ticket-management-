import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, UserRound } from 'lucide-react';

import Button from '../common/Button';
import ConfirmationModal from '../common/ConfirmationModal';
import { FormField, Select, Input } from '../common/FormFields';
import Avatar from '../common/Avatar';
import { Card, CardBody, CardHeader } from '../common/Card';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../constants/tickets';
import { getEntityId } from '../../utils/normalizers';

export default function AdminTicketControls({
  ticket,
  assigneeOptions = [],
  onUpdateStatus,
  onUpdatePriority,
  onAssign,
  updating = false,
}) {
  const [status, setStatus] = useState(ticket?.status || 'OPEN');
  const [priority, setPriority] = useState(ticket?.priority || 'MEDIUM');
  const [assignee, setAssignee] = useState(getEntityId(ticket?.assignedTo) || '__none__');
  const [manualAssignee, setManualAssignee] = useState('');
  const [pending, setPending] = useState(null);

  useEffect(() => {
    setStatus(ticket?.status || 'OPEN');
    setPriority(ticket?.priority || 'MEDIUM');
    setAssignee(getEntityId(ticket?.assignedTo) || '__none__');
    setManualAssignee('');
  }, [ticket]);

  const options = useMemo(() => {
    const base = assigneeOptions.filter(
      (option, index, list) =>
        getEntityId(option) &&
        list.findIndex((item) => getEntityId(item) === getEntityId(option)) === index,
    );
    const currentId = getEntityId(ticket?.assignedTo);
    if (
      currentId &&
      ticket?.assignedTo &&
      !base.some((option) => getEntityId(option) === currentId)
    ) {
      base.unshift(ticket.assignedTo);
    }
    return base;
  }, [assigneeOptions, ticket]);

  const resetControls = () => {
    setStatus(ticket?.status || 'OPEN');
    setPriority(ticket?.priority || 'MEDIUM');
    setAssignee(getEntityId(ticket?.assignedTo) || '__none__');
    setManualAssignee('');
  };

  const confirm = async () => {
    if (!pending) return;
    try {
      if (pending.type === 'status') await onUpdateStatus(pending.value);
      if (pending.type === 'priority') await onUpdatePriority(pending.value);
      if (pending.type === 'assign') {
        await onAssign(pending.value === '__manual__' ? manualAssignee.trim() : pending.value);
      }
    } catch {
      resetControls();
    } finally {
      setPending(null);
    }
  };

  return (
    <Card>
      <CardHeader title="Manage ticket" description="Admin actions are recorded in the activity log." />
      <CardBody className="space-y-4">
        <FormField label="Status" htmlFor="admin-status">
          <Select
            id="admin-status"
            value={status}
            onChange={(event) => {
              const value = event.target.value;
              if (value !== ticket.status) {
                setStatus(value);
                setPending({
                  type: 'status',
                  value,
                  title: 'Change ticket status?',
                  description: `This will change the status to ${STATUS_OPTIONS.find((item) => item.value === value)?.label}. The user will see this update immediately.`,
                });
              }
            }}
            disabled={updating}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Priority" htmlFor="admin-priority">
          <Select
            id="admin-priority"
            value={priority}
            onChange={(event) => {
              const value = event.target.value;
              if (value !== ticket.priority) {
                setPriority(value);
                setPending({
                  type: 'priority',
                  value,
                  title: 'Change ticket priority?',
                  description: `This will set the priority to ${PRIORITY_OPTIONS.find((item) => item.value === value)?.label}.`,
                });
              }
            }}
            disabled={updating}
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Assigned to" htmlFor="admin-assignee">
          <Select
            id="admin-assignee"
            value={assignee}
            onChange={(event) => {
              const value = event.target.value;
              const current = getEntityId(ticket?.assignedTo) || '__none__';
              if (value !== current) {
                setAssignee(value);
                setPending({
                  type: 'assign',
                  value,
                  title: value === '__none__' ? 'Unassign this ticket?' : 'Reassign this ticket?',
                  description:
                    value === '__none__'
                      ? 'The ticket will no longer have an assigned administrator.'
                      : value === '__manual__'
                        ? 'Enter the administrator ID returned by your backend.'
                        : 'The selected administrator will become responsible for this ticket.',
                });
              }
            }}
            disabled={updating}
          >
            <option value="__none__">Unassigned</option>
            {options.map((option) => {
              const id = getEntityId(option);
              return (
                <option key={id} value={id}>
                  {option.name || option.email || id}
                </option>
              );
            })}
            <option value="__manual__">Enter administrator ID…</option>
          </Select>
        </FormField>

        {assignee === '__manual__' && (
          <div className="flex gap-2">
            <Input
              aria-label="Administrator ID"
              placeholder="Paste administrator ID or email"
              value={manualAssignee}
              onChange={(event) => setManualAssignee(event.target.value)}
              disabled={updating}
            />
            <Button
              size="sm"
              variant="secondary"
              disabled={!manualAssignee.trim()}
              onClick={() =>
                setPending({
                  type: 'assign',
                  value: '__manual__',
                  title: 'Assign this ticket?',
                  description: `Assign to “${manualAssignee.trim()}”?`,
                })
              }
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {ticket?.assignedTo && (
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60">
            <Avatar user={ticket.assignedTo} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-100">
                {ticket.assignedTo.name}
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {ticket.assignedTo.email || <UserRound className="inline h-3 w-3" />}
              </p>
            </div>
          </div>
        )}
      </CardBody>

      <ConfirmationModal
        open={Boolean(pending)}
        onClose={() => {
          setPending(null);
          resetControls();
        }}
        onConfirm={confirm}
        title={pending?.title}
        description={pending?.description}
        confirmLabel="Update ticket"
        loading={updating}
        details={
          pending?.value?.startsWith?.('__')
            ? null
            : pending
              ? `New value: ${pending.value}`
              : null
        }
      />
    </Card>
  );
}
