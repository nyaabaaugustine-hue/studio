import { PageHeader } from '@/components/page-header';
import { ReminderForm } from '@/components/notifications/reminder-form';

export default function NotificationsPage() {
  return (
    <>
      <PageHeader
        title="AI Rent Reminders"
        description="Generate personalized rent payment reminders for your tenants."
      />
      <ReminderForm />
    </>
  );
}
