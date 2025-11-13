
'use server';

import { z } from 'zod';
import { generateRentReminder } from '@/ai/flows/rent-payment-notifications';
import { tenants } from '@/lib/data';

const reminderSchema = z.object({
  tenantName: z.string(), // This will be the tenant ID from the form
  propertyName: z.string(),
  rentAmount: z.coerce.number(),
  dueDate: z.string(),
  landlordName: z.string(),
  paymentMethods: z.string(),
});

export type FormState = {
  message: string;
  reminder?: string;
  fields?: Record<string, string>;
  issues?: string[];
};

export async function generateReminderAction(
  prevState: FormState,
  data: FormData
): Promise<FormState> {
  const formData = Object.fromEntries(data);
  const parsed = reminderSchema.safeParse(formData);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    const issues: string[] = [];
    for (const issue of parsed.error.issues) {
      const path = issue.path.join('.');
      fieldErrors[path] = issue.message;
      issues.push(`${path}: ${issue.message}`);
    }

    return {
      message: 'Invalid form data. Please check the fields.',
      fields: Object.fromEntries(
        Object.entries(formData).map(([key, value]) => [key, value.toString()])
      ),
      issues: issues,
    };
  }

  const tenant = tenants.find(t => t.id === parsed.data.tenantName);

  if (!tenant) {
     return {
      message: 'Invalid tenant selected.',
      fields: parsed.data,
      issues: ['Could not find the selected tenant.'],
    };
  }


  try {
    const { reminderMessage } = await generateRentReminder({
        ...parsed.data,
        tenantName: tenant.name, // Use the tenant's actual name for the AI
    });
    return { message: 'Reminder generated successfully.', reminder: reminderMessage };
  } catch (error: any) {
    return {
      message: 'Failed to generate reminder. Please try again.',
      fields: parsed.data,
      issues: [error.message || 'An unexpected error occurred.'],
    };
  }
}
