
'use server';
/**
 * @fileOverview A Genkit flow for continuing or expanding on existing reading text based on user request.
 *
 * - continueReadingText - A function that triggers the text continuation flow.
 * - ContinueReadingTextInput - The input type for the continueReadingText function.
 * - ContinueReadingTextOutput - The return type for the continueReadingText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContinueReadingTextInputSchema = z.object({
  currentText: z.string().describe('The existing reading passage that needs to be continued or expanded.'),
  userRequest: z.string().describe('The user\'s specific instruction or question guiding the continuation (e.g., "Tell me more about the main character", "What happens next?", "Explain the historical context.").'),
  targetLanguage: z.string().describe('The language in which the continued text should be generated (e.g., "Spanish", "French").'),
});
export type ContinueReadingTextInput = z.infer<typeof ContinueReadingTextInputSchema>;

const ContinueReadingTextOutputSchema = z.object({
  continuedText: z.string().describe('The AI-generated text that continues or expands upon the original passage, based on the user\'s request.'),
});
export type ContinueReadingTextOutput = z.infer<typeof ContinueReadingTextOutputSchema>;

export async function continueReadingText(
  input: ContinueReadingTextInput
): Promise<ContinueReadingTextOutput> {
  return continueReadingTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'continueReadingTextPrompt',
  input: {schema: ContinueReadingTextInputSchema},
  output: {schema: ContinueReadingTextOutputSchema},
  prompt: `You are an AI assistant that helps language learners by continuing or expanding upon a given reading passage.
The user has provided an existing text and a specific request.
Your task is to generate a continuation or elaboration of the text, in {{targetLanguage}}, that directly addresses the user's request.
The new text should naturally follow from the 'currentText' and be relevant to the 'userRequest'.
Maintain a style and complexity appropriate for a language learner of {{targetLanguage}}.
The generated text should be approximately 50-100 words long.

Current Text (Context):
---
{{{currentText}}}
---

User's Request for Continuation/Expansion:
---
{{{userRequest}}}
---

Generate the continued text in {{targetLanguage}}.
Your output MUST be a JSON object conforming to this schema:
${ContinueReadingTextOutputSchema.description}
Containing only the newly generated text.
`,
});

const continueReadingTextFlow = ai.defineFlow(
  {
    name: 'continueReadingTextFlow',
    inputSchema: ContinueReadingTextInputSchema,
    outputSchema: ContinueReadingTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI model did not return any output for text continuation.');
    }
    return output;
  }
);
