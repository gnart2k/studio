
"use client";

import React, { useState, useEffect, useRef, useCallback, useContext, useTransition } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LanguageContext, Language } from '@/components/layout/app-shell';
import { translateVocabulary, TranslateVocabularyInput, TranslateVocabularyOutput } from '@/ai/flows/translate-vocabulary';
import { useToast } from '@/hooks/use-toast';
import TranslationPopoverDisplay from './translation-popover-display';
import { cn } from '@/lib/utils';

interface TextWithTranslationProps {
  textContent: string;
  textDisplayClassName?: string;
  wrapperClassName?: string;
  allowTranslation?: boolean; // To optionally disable translation for some instances
}

export default function TextWithTranslation({
  textContent,
  textDisplayClassName,
  wrapperClassName,
  allowTranslation = true,
}: TextWithTranslationProps) {
  const { primaryLanguage, secondaryLanguage, targetLearningLanguage, availableLanguages } = useContext(LanguageContext);
  const { toast } = useToast();

  const [isTranslating, startTranslationTransition] = useTransition();
  const [selectedWord, setSelectedWord] = useState('');
  const [translations, setTranslations] = useState<TranslateVocabularyOutput['translations'] | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);
  
  const textContainerRef = useRef<HTMLDivElement>(null);

  const handleOpenChange = useCallback((open: boolean) => {
    setPopoverOpen(open);
    if (!open) {
      setSelectedWord('');
      setTranslations(null);
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    if (!allowTranslation || !textContainerRef.current) {
      if (popoverOpen) handleOpenChange(false);
      return;
    }

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      if (popoverOpen) handleOpenChange(false);
      return;
    }

    const range = selection.getRangeAt(0);
    let commonAncestor = range.commonAncestorContainer;
    let isSelectionInContainer = false;

    while (commonAncestor && commonAncestor !== document.body && commonAncestor !== document.documentElement) {
      if (commonAncestor === textContainerRef.current) {
        isSelectionInContainer = true;
        break;
      }
      commonAncestor = commonAncestor.parentNode || null;
    }
    
    if (!isSelectionInContainer) {
        if (popoverOpen) handleOpenChange(false);
        return;
    }

    const highlightedText = selection.toString().trim();

    if (highlightedText.length > 0 && highlightedText.length < 50) { // Avoid translating huge selections
      if (selectedWord !== highlightedText || !popoverOpen) {
        setSelectedWord(highlightedText);
        setTranslations(null); 
        setPopoverOpen(true);
      }
    } else {
      if (popoverOpen) {
        handleOpenChange(false);
      }
    }
  }, [allowTranslation, popoverOpen, selectedWord, handleOpenChange]);


  const performTranslation = useCallback(() => {
    if (!selectedWord || !primaryLanguage || !targetLearningLanguage || !textContent || isTranslating) return;

    startTranslationTransition(async () => {
      try {
        const uniqueOtherLangs = Array.from(new Set([secondaryLanguage?.value, targetLearningLanguage.value].filter(Boolean)))
                                      .filter(langCode => langCode !== primaryLanguage.value) as string[];
        const input: TranslateVocabularyInput = {
          text: textContent, // Use the full textContent as context
          word: selectedWord,
          primaryLanguage: primaryLanguage.value,
          otherLanguages: uniqueOtherLangs,
        };
        const result = await translateVocabulary(input);
        setTranslations(result.translations);
      } catch (error) {
        console.error("Failed to translate vocabulary:", error);
        toast({
          variant: "destructive",
          title: "Translation Error",
          description: (error as Error).message || "Could not translate the selected text.",
        });
        setTranslations(null);
      }
    });
  }, [selectedWord, textContent, primaryLanguage, secondaryLanguage, targetLearningLanguage, toast, isTranslating, startTranslationTransition]);

  useEffect(() => {
    if (allowTranslation && popoverOpen && selectedWord && !translations && !isTranslating) {
      performTranslation();
    }
  }, [allowTranslation, popoverOpen, selectedWord, translations, isTranslating, performTranslation]);
  
  useEffect(() => {
    if (!allowTranslation) return;
    
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseUp, allowTranslation]);


  if (!allowTranslation) {
    return <div className={cn(wrapperClassName)}>{textContent}</div>;
  }

  return (
    <Popover open={popoverOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <div
          ref={textContainerRef}
          className={cn("cursor-text select-text", textDisplayClassName, wrapperClassName)}
          tabIndex={allowTranslation ? 0 : -1}
          role={allowTranslation ? "button" : undefined}
          aria-haspopup={allowTranslation ? "dialog" : undefined}
          aria-expanded={allowTranslation ? popoverOpen : undefined}
        >
          {textContent}
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-80" side="bottom" align="start" collisionPadding={8}>
        <TranslationPopoverDisplay
          selectedWord={selectedWord}
          translations={translations}
          isTranslating={isTranslating}
          primaryLanguageLabel={primaryLanguage.label}
          availableLanguages={availableLanguages}
        />
      </PopoverContent>
    </Popover>
  );
}
