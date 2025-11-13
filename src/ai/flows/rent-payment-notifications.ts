'use server';

/**
 * @fileOverview A rent payment notification AI agent.
 *
 * - generateRentReminder - A function that generates personalized rent payment reminder messages for tenants.
 * - GenerateRentReminderInput - The input type for the generateRentReminder function.
 * - GenerateRentReminderOutput - The return type for the generateRentReminder function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRentReminderInputSchema = z.object({
  tenantName: z.string().describe('The name of the tenant.'),
  propertyName: z.string().describe('The name of the property.'),
  rentAmount: z.number().describe('The amount of rent due.'),
  dueDate: z.string().describe('The due date for the rent payment (YYYY-MM-DD).'),
  landlordName: z.string().describe('The name of the landlord.'),
  paymentMethods: z
    .string()
    .describe(
      'Acceptable payment methods, such as bank transfer, check, or online payment.
      Make sure you provide the instructions to perform the payment, such as bank account number.
      '
    ),
});
export type GenerateRentReminderInput = z.infer<typeof GenerateRentReminderInputSchema>;

const GenerateRentReminderOutputSchema = z.object({
  reminderMessage: z.string().describe('The personalized rent payment reminder message.'),
});
export type GenerateRentReminderOutput = z.infer<typeof GenerateRentReminderOutputSchema>;

export async function generateRentReminder(input: GenerateRentReminderInput): Promise<GenerateRentReminderOutput> {
  return generateRentReminderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRentReminderPrompt',
  input: {schema: GenerateRentReminderInputSchema},
  output: {schema: GenerateRentReminderOutputSchema},
  prompt: `You are a helpful assistant that crafts personalized rent payment reminder messages for landlords to send to their tenants.

  Your goal is to increase on-time payment rates by creating friendly, clear, and professional reminders.

  Use the following information to create the reminder message:

  Tenant Name: {{{tenantName}}}
  Property Name: {{{propertyName}}}
  Rent Amount: {{{rentAmount}}}
  Due Date: {{{dueDate}}}
  Landlord Name: {{{landlordName}}}
  Payment Methods: {{{paymentMethods}}}

  The reminder message should:
  - Be personalized and address the tenant by name.
  - Clearly state the amount of rent due and the due date.
  - Provide clear instructions on how to make the payment, including accepted payment methods.
  - Maintain a friendly and professional tone.
  - Be concise and easy to understand.
  `,
});

const generateRentReminderFlow = ai.defineFlow(
  {
    name: 'generateRentReminderFlow',
    inputSchema: GenerateRentReminderInputSchema,
    outputSchema: GenerateRentReminderOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
