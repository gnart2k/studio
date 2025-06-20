
"use client";

import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Language } from '@/components/layout/app-shell'; // Import the Language type

interface LanguageSelectorProps {
  selectedLanguage: Language;
  onLanguageChange: (language: Language) => void;
  availableLanguages: Language[];
}

export default function LanguageSelector({
  selectedLanguage,
  onLanguageChange,
  availableLanguages,
}: LanguageSelectorProps) {
  const handleValueChange = (value: string) => {
    const language = availableLanguages.find(lang => lang.value === value);
    if (language) {
      onLanguageChange(language);
    }
  };

  return (
    <Select value={selectedLanguage.value} onValueChange={handleValueChange}>
      <SelectTrigger className="w-[180px] bg-background hover:bg-muted transition-colors">
        <div className="flex items-center gap-2">
          {selectedLanguage.Icon && <selectedLanguage.Icon className="h-4 w-4" />}
          <SelectValue placeholder="Select language" />
        </div>
      </SelectTrigger>
      <SelectContent>
        {availableLanguages.map((lang) => (
          <SelectItem key={lang.value} value={lang.value}>
            <div className="flex items-center gap-2">
              {lang.Icon && <lang.Icon className="h-4 w-4" />}
              <span>{lang.label}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
