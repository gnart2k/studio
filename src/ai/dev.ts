
import { config } from 'dotenv';
config();

import '@/ai/flows/feedback-on-writing.ts';
import '@/ai/flows/generate-writing-prompts.ts';
import '@/ai/flows/translate-vocabulary.ts';
import '@/ai/flows/generate-vocabulary-list.ts';
import '@/ai/flows/generate-reading-text.ts';
import '@/ai/flows/continue-reading-text.ts';

