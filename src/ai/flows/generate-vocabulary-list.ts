'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a vocabulary list tailored to a specific language and proficiency level.
 *
 * - generateVocabularyList - A function that triggers the vocabulary list generation flow.
 * - GenerateVocabularyListInput - The input type for the generateVocabularyList function.
 * - GenerateVocabularyListOutput - The return type for the generateVocabularyList function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateVocabularyListInputSchema = z.object({
  language: z
    .string()
    .describe('The target language for the vocabulary list (e.g., English, Spanish, French).'),
  proficiencyLevel: z
    .string()
    .describe(
      'The proficiency level of the user (e.g., beginner, intermediate, advanced).'
    ),
  topic: z.string().optional().describe('Optional topic for the vocabulary list (e.g., travel, food, technology).'),
  numberOfWords: z.number().min(5).max(50).default(10).describe('The number of words to generate in the vocabulary list.'),
});
export type GenerateVocabularyListInput = z.infer<typeof GenerateVocabularyListInputSchema>;

const VocabularyWordSchema = z.object({
  word: z.string().describe('The vocabulary word.'),
  definition: z.string().describe('The definition of the word in the target language.'),
  exampleSentence: z.string().describe('An example sentence using the word in context.'),
});

const GenerateVocabularyListOutputSchema = z.object({
  vocabularyList: z.array(VocabularyWordSchema).describe('A list of vocabulary words with definitions and example sentences.'),
});
export type GenerateVocabularyListOutput = z.infer<typeof GenerateVocabularyListOutputSchema>;

export async function generateVocabularyList(
  input: GenerateVocabularyListInput
): Promise<GenerateVocabularyListOutput> {
  return generateVocabularyListFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateVocabularyListPrompt',
  input: {schema: GenerateVocabularyListInputSchema},
  output: {schema: GenerateVocabularyListOutputSchema},
  prompt: `You are an expert language tutor.

    Generate a vocabulary list for a user who is learning {{language}} at a {{proficiencyLevel}} level.

    The user may optionally provide a topic to tailor the vocabulary list to a specific subject, and the number of words to generate.

    {{#if topic}}
    The topic is: {{topic}}
    {{/if}}

    Generate {{numberOfWords}} words.

    Each word in the vocabulary list should include:
    - word: The vocabulary word in {{language}}.
    - definition: The definition of the word in {{language}}.
    - exampleSentence: An example sentence using the word in context.

    Ensure that the generated vocabulary is appropriate for the user's proficiency level and is relevant to the specified topic, if provided.

    Your output MUST be a JSON object conforming to this schema:
    ${GenerateVocabularyListOutputSchema.description}

    Use the following as the primary source of information about the vocabulary to generate.
    `, 
});

const generateVocabularyListFlow = ai.defineFlow(
  {
    name: 'generateVocabularyListFlow',
    inputSchema: GenerateVocabularyListInputSchema,
    outputSchema: GenerateVocabularyListOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
