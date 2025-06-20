// src/ai/flows/generate-writing-prompts.ts
'use server';
/**
 * @fileOverview AI agent that generates writing prompts for language learners.
 *
 * - generateWritingPrompts - A function that generates writing prompts.
 * - GenerateWritingPromptsInput - The input type for the generateWritingPrompts function.
 * - GenerateWritingPromptsOutput - The return type for the generateWritingPrompts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWritingPromptsInputSchema = z.object({
  language: z
    .string()
    .describe('The language to generate writing prompts for.'),
  proficiencyLevel: z
    .string()
    .describe('The proficiency level of the language learner (e.g., beginner, intermediate, advanced).'),
  topic: z
    .string()
    .optional()
    .describe('Optional topic to generate writing prompts about.'),
});
export type GenerateWritingPromptsInput = z.infer<
  typeof GenerateWritingPromptsInputSchema
>;

const GenerateWritingPromptsOutputSchema = z.object({
  prompts: z
    .array(z.string())
    .describe('An array of writing prompts for the specified language and proficiency level.'),
});
export type GenerateWritingPromptsOutput = z.infer<
  typeof GenerateWritingPromptsOutputSchema
>;

export async function generateWritingPrompts(
  input: GenerateWritingPromptsInput
): Promise<GenerateWritingPromptsOutput> {
  return generateWritingPromptsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWritingPromptsPrompt',
  input: {schema: GenerateWritingPromptsInputSchema},
  output: {schema: GenerateWritingPromptsOutputSchema},
  prompt: `You are an AI writing prompt generator for language learners.

  Generate a list of diverse and engaging writing prompts tailored to the specified language, proficiency level, and optional topic.
  The prompts should encourage creativity, critical thinking, and practical language application.

  Language: {{{language}}}
  Proficiency Level: {{{proficiencyLevel}}}
  Topic (Optional): {{{topic}}}

  Ensure the prompts are appropriate for the given proficiency level and avoid overly complex or ambiguous language.
  The prompts should be specific enough to provide direction but open-ended enough to allow for individual interpretation and exploration.

  Return the prompts as a JSON array of strings.
  `,
});

const generateWritingPromptsFlow = ai.defineFlow(
  {
    name: 'generateWritingPromptsFlow',
    inputSchema: GenerateWritingPromptsInputSchema,
    outputSchema: GenerateWritingPromptsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
