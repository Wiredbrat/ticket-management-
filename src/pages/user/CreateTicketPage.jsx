import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { toast } from 'sonner';

import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { Card, CardBody, CardHeader } from '../../components/common/Card';
import TicketForm from '../../components/tickets/TicketForm';
import { ticketsService } from '../../services/ticketsService';
import { getErrorMessage } from '../../utils/errors';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function CreateTicketPage() {
  useDocumentTitle('Create Ticket');
  const navigate = useNavigate();

  const submit = async (values) => {
    try {
      const ticket = await ticketsService.create(values);
      toast.success('Ticket created successfully');
      navigate(`/user/tickets/${ticket.id}`, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Button
        variant="ghost"
        size="sm"
        icon={ArrowLeft}
        onClick={() => navigate('/user/tickets')}
        className="-ml-3"
      >
        Back to tickets
      </Button>

      <PageHeader
        title="Create a ticket"
        description="Tell us what you need help with. The more detail you provide, the faster we can respond."
      />

      <Card>
        <CardHeader title="Ticket details" description="Fields marked with * are required." />
        <CardBody>
          <TicketForm onSubmit={submit} submitLabel="Submit ticket" />
        </CardBody>
      </Card>

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
        <p className="text-xs leading-relaxed">
          Status, submitter and assignee are set automatically. After submitting, you can follow
          replies and every status change on the ticket details page.
        </p>
      </div>
    </div>
  );
}
