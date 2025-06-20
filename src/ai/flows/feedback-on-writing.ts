'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing feedback on user writing.
 *
 * - getWritingFeedback - A function that takes user writing and returns feedback.
 * - GetWritingFeedbackInput - The input type for the getWritingFeedback function.
 * - GetWritingFeedbackOutput - The return type for the getWritingFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetWritingFeedbackInputSchema = z.object({
  text: z.string().describe('The text to provide feedback on.'),
  language: z.string().describe('The language of the text.'),
});
export type GetWritingFeedbackInput = z.infer<typeof GetWritingFeedbackInputSchema>;

const GetWritingFeedbackOutputSchema = z.object({
  feedback: z.string().describe('The feedback on the text.'),
});
export type GetWritingFeedbackOutput = z.infer<typeof GetWritingFeedbackOutputSchema>;

export async function getWritingFeedback(input: GetWritingFeedbackInput): Promise<GetWritingFeedbackOutput> {
  return getWritingFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getWritingFeedbackPrompt',
  input: {schema: GetWritingFeedbackInputSchema},
  output: {schema: GetWritingFeedbackOutputSchema},
  prompt: `You are an AI writing assistant that provides feedback on writing in a given language.

  Provide feedback on the following text:

  ---\n  Language: {{{language}}}
  Text: {{{text}}}
  ---\n  `,
});

const getWritingFeedbackFlow = ai.defineFlow(
  {
    name: 'getWritingFeedbackFlow',
    inputSchema: GetWritingFeedbackInputSchema,
    outputSchema: GetWritingFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
