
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
  translations: z.object({
    // Add some example language codes as optional properties to ensure "properties" is non-empty for the schema.
    // The LLM will still be guided by the input languages.
    en: z.string().optional().describe("Translation in English, if requested and applicable."),
    es: z.string().optional().describe("Translation in Spanish, if requested and applicable."),
    fr: z.string().optional().describe("Translation in French, if requested and applicable."),
    de: z.string().optional().describe("Translation in German, if requested and applicable."),
    ja: z.string().optional().describe("Translation in Japanese, if requested and applicable."),
  })
  .catchall(z.string()) // Allows any other language code as a key with a string value
  .describe(
    'A map of language codes to translated words. Keys are language codes (e.g., "en", "es", "fr"), and values are the translated words. Includes the primary language and all other specified languages requested in the input.'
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

Context Text: {{{text}}}
Word to translate: {{{word}}}
Translate "{{word}}" into the following languages:
- Primary language: {{{primaryLanguage}}}
{{#if otherLanguages.length}}
- Other languages: {{#each otherLanguages}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}

Your output MUST be a JSON object conforming to the schema provided.
The JSON object should have a single top-level key "translations".
The value of "translations" should be an object where each key is a language code (e.g., 'en' for English, 'es' for Spanish, 'fr' for French) corresponding to the requested languages, and the value is the translated word in that language.
Always include the translation for the primary language. If other languages are specified, include them as well.

Example output (if primary is English and other is Spanish):
{
  "translations": {
    "en": "hello",
    "es": "hola"
  }
}

Example output (if primary is French and other languages are English and German):
{
  "translations": {
    "fr": "bonjour",
    "en": "hello",
    "de": "hallo"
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
      throw new Error('Translation model did not return any output.');
    }
    if (!output.translations || Object.keys(output.translations).length === 0) {
        // Check if any of the explicitly defined keys (en, es, etc.) in the schema have values.
        // This handles the case where .catchall might result in an object that appears empty to a simple check
        // but actually contains translations under the dynamic keys.
        // A more robust check would be difficult without knowing all possible language codes.
        // For now, we assume if `translations` is an empty object (considering only schema keys), it might be an issue.
        // However, the model should populate based on inputLanguages.
        // This path suggests the model might have failed to populate any requested language.
        const hasDynamicKeys = Object.keys(output.translations).some(key => !['en', 'es', 'fr', 'de', 'ja'].includes(key) && output.translations[key]);
        if (!hasDynamicKeys && !output.translations.en && !output.translations.es && !output.translations.fr && !output.translations.de && !output.translations.ja) {
             console.warn('Translation output.translations is empty or only contains undefined optional keys.', output.translations);
             // Potentially throw error or return a default, depending on desired behavior
        }
    }
    return output;
  }
);

