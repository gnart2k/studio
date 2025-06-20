'use server';
/**
 * @fileOverview A Genkit flow for generating reading text based on a category and target language.
 *
 * - generateReadingText - A function that triggers the reading text generation flow.
 * - GenerateReadingTextInput - The input type for the generateReadingText function.
 * - GenerateReadingTextOutput - The return type for the generateReadingText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateReadingTextInputSchema = z.object({
  category: z.string().describe('The category or topic for the reading material (e.g., "Travel & Cultures", "Technology").'),
  targetLanguage: z.string().describe('The language in which the reading text should be generated (e.g., "Spanish", "French").'),
});
export type GenerateReadingTextInput = z.infer<typeof GenerateReadingTextInputSchema>;

const GenerateReadingTextOutputSchema = z.object({
  generatedText: z.string().describe('The AI-generated reading passage.'),
});
export type GenerateReadingTextOutput = z.infer<typeof GenerateReadingTextOutputSchema>;

export async function generateReadingText(
  input: GenerateReadingTextInput
): Promise<GenerateReadingTextOutput> {
  return generateReadingTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateReadingTextPrompt',
  input: {schema: GenerateReadingTextInputSchema},
  output: {schema: GenerateReadingTextOutputSchema},
  prompt: `You are an AI assistant that generates short reading passages for language learners.
Generate a passage about "{{category}}" in {{targetLanguage}}.
The passage should be suitable for a language learner and be approximately 100-150 words long.
Ensure the text is engaging and uses vocabulary appropriate for someone learning {{targetLanguage}}.
Focus on clear and natural-sounding sentences.
Your output MUST be a JSON object conforming to this schema:
${GenerateReadingTextOutputSchema.description}
Containing only the generated text.
`,
});

const generateReadingTextFlow = ai.defineFlow(
  {
    name: 'generateReadingTextFlow',
    inputSchema: GenerateReadingTextInputSchema,
    outputSchema: GenerateReadingTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI model did not return any output for reading text generation.');
    }
    return output;
  }
);
