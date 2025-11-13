'use server';

import { z } from 'zod';
import { generateRentReminder } from '@/ai/flows/rent-payment-notifications';

const reminderSchema = z.object({
  tenantName: z.string(),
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
    return {
      message: 'Invalid form data',
      fields: Object.fromEntries(
        Object.entries(formData).map(([key, value]) => [key, value.toString()])
      ),
      issues: parsed.error.issues.map((issue) => issue.message),
    };
  }

  try {
    const { reminderMessage } = await generateRentReminder(parsed.data);
    return { message: 'Reminder generated successfully.', reminder: reminderMessage };
  } catch (error) {
    return {
      message: 'Failed to generate reminder. Please try again.',
      fields: parsed.data,
    };
  }
}
