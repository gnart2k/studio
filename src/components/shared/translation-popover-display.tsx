
"use client";

import React from 'react';
import { Loader2 } from 'lucide-react';
import type { TranslateVocabularyOutput } from '@/ai/flows/translate-vocabulary';
import type { Language } from '@/components/layout/app-shell';

interface TranslationPopoverDisplayProps {
  selectedWord: string;
  translations: TranslateVocabularyOutput['translations'] | null;
  isTranslating: boolean;
  primaryLanguageLabel: string;
  availableLanguages: Language[];
}

export default function TranslationPopoverDisplay({
  selectedWord,
  translations,
  isTranslating,
  primaryLanguageLabel,
  availableLanguages,
}: TranslationPopoverDisplayProps) {
  if (!selectedWord) {
    return <p className="text-sm text-muted-foreground">Highlight text to translate.</p>;
  }

  return (
    <div className="grid gap-4">
      <div className="space-y-2">
        <h4 className="font-medium leading-none text-primary">Translate: "{selectedWord}"</h4>
        <p className="text-xs text-muted-foreground">
          Translations to {primaryLanguageLabel} and other selected languages.
        </p>
      </div>
      {isTranslating ? (
        <div className="flex items-center justify-center p-4">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2">Translating...</span>
        </div>
      ) : translations ? (
        <div className="grid gap-2">
          {Object.entries(translations).map(([langCode, translation]) => {
            const langLabel = availableLanguages.find(l => l.value === langCode)?.label || langCode;
            return (
              <div key={langCode} className="flex justify-between items-center text-sm p-2 bg-muted/50 rounded-md">
                <span className="font-semibold capitalize">{langLabel}:</span>
                <span>{translation}</span>
              </div>
            );
          })}
          {Object.keys(translations).length === 0 && (
            <p className="text-sm text-muted-foreground">No translations found for "{selectedWord}".</p>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Preparing to translate "{selectedWord}"...</p>
      )}
    </div>
  );
}
