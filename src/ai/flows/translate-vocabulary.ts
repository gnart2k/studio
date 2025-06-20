'use server';

/**
 * @fileOverview Translates highlighted vocabulary from reading comprehension texts to the user's primary and other selected languages.
 *
 * - translateVocabulary - A function that handles the vocabulary translation process.
 * - TranslateVocabularyInput - The input type for the translateVocabulary function.
 * - TranslateVocabularyOutput - The return type for the translateVocabulary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateVocabularyInputSchema = z.object({
  text: z.string().describe('The text containing the vocabulary to translate.'),
  word: z.string().describe('The specific word to translate.'),
  primaryLanguage: z.string().describe('The user\'s primary language to translate to.'),
  otherLanguages: z
    .array(z.string())
    .describe('An array of other languages to translate to.'),
});
export type TranslateVocabularyInput = z.infer<typeof TranslateVocabularyInputSchema>;

const TranslateVocabularyOutputSchema = z.object({
  translations: z.record(z.string(), z.string()).describe(
    'A map of language codes to translated words. Includes the primary language and all other specified languages.'
  ),
});
export type TranslateVocabularyOutput = z.infer<typeof TranslateVocabularyOutputSchema>;

export async function translateVocabulary(input: TranslateVocabularyInput): Promise<TranslateVocabularyOutput> {
  return translateVocabularyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateVocabularyPrompt',
  input: {schema: TranslateVocabularyInputSchema},
  output: {schema: TranslateVocabularyOutputSchema},
  prompt: `You are a multilingual translator. Given a word from a text, translate it into the user's primary language and other selected languages.

Text: {{{text}}}
Word to translate: {{{word}}}
Primary language: {{{primaryLanguage}}}
Other languages: {{#each otherLanguages}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Return a JSON object conforming to the specified output schema. It should have a single top-level key "translations". The value of "translations" should be an object where each key is a language code (e.g., 'en' for English, 'es' for Spanish) and the value is the translated word in that language. Always include the primary language in the output.

Example output:
{
  "translations": {
    "en": "hello",
    "es": "hola",
    "fr": "bonjour"
  }
}
`,
});

const translateVocabularyFlow = ai.defineFlow(
  {
    name: 'translateVocabularyFlow',
    inputSchema: TranslateVocabularyInputSchema,
    outputSchema: TranslateVocabularyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Translation model did not return the expected output format.');
    }
    return output;
  }
);

