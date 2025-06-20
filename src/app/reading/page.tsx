
"use client";

import React, { useState, useContext, useTransition, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { LanguageContext, Language } from '@/components/layout/app-shell';
import { translateVocabulary, TranslateVocabularyInput, TranslateVocabularyOutput } from '@/ai/flows/translate-vocabulary';
import { generateReadingText, GenerateReadingTextInput, GenerateReadingTextOutput } from '@/ai/flows/generate-reading-text';
import { Loader2, BookOpen, Tags, FileText } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from '@/components/ui/scroll-area';

const predefinedCategories = [
  { id: 'news', defaultLabel: 'News & Current Events' },
  { id: 'hobbies', defaultLabel: 'Hobbies & Leisure Activities' },
  { id: 'travel', defaultLabel: 'Travel & Cultures' },
  { id: 'daily_life', defaultLabel: 'Everyday Life & Routines' },
  { id: 'technology', defaultLabel: 'Technology & Science Fiction' },
  { id: 'story', defaultLabel: 'Short Stories & Narratives' },
  { id: 'food', defaultLabel: 'Food & Cuisine' },
  { id: 'history', defaultLabel: 'Historical Events & Figures' },
];

export default function ReadingPage() {
  const { primaryLanguage, secondaryLanguage, targetLearningLanguage, availableLanguages } = useContext(LanguageContext);
  const { toast } = useToast();
  const [isTranslating, startTranslationTransition] = useTransition();
  const [isGeneratingText, startGeneratingTextTransition] = useTransition();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [generatedText, setGeneratedText] = useState('');
  const [selectedWord, setSelectedWord] = useState('');
  const [translations, setTranslations] = useState<TranslateVocabularyOutput['translations'] | null>(null);
  const textDisplayRef = useRef<HTMLDivElement>(null);
  const [popoverOpenState, setPopoverOpenState] = useState(false);

  useEffect(() => {
    // When target learning language changes, clear the generated text and selected category.
    setGeneratedText('');
    setSelectedCategory(null);
    handlePopoverOpenChange(false); // This will also clear selectedWord and translations
  }, [targetLearningLanguage]);

  const handlePopoverOpenChange = useCallback((open: boolean) => {
    setPopoverOpenState(open);
    if (!open) {
      setSelectedWord('');
      setTranslations(null);
    }
  }, []);

  const handleTranslate = useCallback(() => {
    if (!selectedWord || !generatedText || !primaryLanguage || !targetLearningLanguage) return;

    startTranslationTransition(async () => {
      try {
        const uniqueOtherLangs = Array.from(new Set([secondaryLanguage?.value, targetLearningLanguage.value].filter(Boolean)))
                                      .filter(langCode => langCode !== primaryLanguage.value) as string[];

        const input: TranslateVocabularyInput = {
          text: generatedText,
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
          title: "Error",
          description: "Failed to translate vocabulary. Please try again.",
        });
        setTranslations(null);
      }
    });
  }, [selectedWord, generatedText, primaryLanguage, secondaryLanguage, targetLearningLanguage, toast, startTranslationTransition]);

  const handleMouseUp = useCallback(() => {
    const currentTextDisplay = textDisplayRef.current;
    if (!currentTextDisplay) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      if (popoverOpenState) handlePopoverOpenChange(false);
      return;
    }

    const range = selection.getRangeAt(0);
    let commonAncestor = range.commonAncestorContainer;

    if (commonAncestor.nodeType === Node.TEXT_NODE) {
      commonAncestor = commonAncestor.parentNode;
    }
    if (!(commonAncestor instanceof Element && currentTextDisplay.contains(commonAncestor))) {
      if (popoverOpenState) handlePopoverOpenChange(false);
      return;
    }

    const highlightedText = selection.toString().trim();

    if (highlightedText.length > 0) {
      if (selectedWord !== highlightedText || !popoverOpenState) {
        setSelectedWord(highlightedText);
        setTranslations(null);
        setPopoverOpenState(true);
      }
    } else {
      if (popoverOpenState) {
        handlePopoverOpenChange(false);
      }
    }
  }, [popoverOpenState, selectedWord, textDisplayRef, handlePopoverOpenChange]);

  useEffect(() => {
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseUp]);

  useEffect(() => {
    if (popoverOpenState && selectedWord && selectedWord.length > 0 && !translations && !isTranslating) {
      handleTranslate();
    }
  }, [popoverOpenState, selectedWord, translations, isTranslating, handleTranslate]);

  const handleCategorySelect = (categoryId: string) => {
    const category = predefinedCategories.find(c => c.id === categoryId);
    if (!category) return;

    setSelectedCategory(categoryId);
    setGeneratedText('');
    handlePopoverOpenChange(false);

    startGeneratingTextTransition(async () => {
      try {
        const input: GenerateReadingTextInput = {
          category: category.defaultLabel, // Use the English label for the AI prompt
          targetLanguage: targetLearningLanguage.value, // Use language code for AI
        };
        const result = await generateReadingText(input);
        setGeneratedText(result.generatedText);
      } catch (error) {
        console.error("Failed to generate reading text:", error);
        toast({
          variant: "destructive",
          title: "Error Generating Text",
          description: "Could not generate reading material for this category. Please try again.",
        });
        setGeneratedText('');
      }
    });
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl">Reading Comprehension</CardTitle>
          </div>
          <CardDescription>
            Select a category to generate reading material in <span className="font-semibold">{targetLearningLanguage.label}</span>. Then, highlight any text to get instant translations.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card className="shadow-md">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Tags className="h-6 w-6 text-primary" />
            <CardTitle className="font-headline text-2xl">Choose a Category</CardTitle>
          </div>
           <CardDescription>
            Category labels are currently in English. Generated text will be in {targetLearningLanguage.label}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {predefinedCategories.map(category => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                onClick={() => handleCategorySelect(category.id)}
                className="w-full h-auto py-3 text-center"
                disabled={isGeneratingText}
              >
                {category.defaultLabel}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {isGeneratingText && (
        <Card className="shadow-md">
          <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[200px]">
            <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Generating reading material for "{predefinedCategories.find(c=>c.id === selectedCategory)?.defaultLabel}" in {targetLearningLanguage.label}...</p>
          </CardContent>
        </Card>
      )}

      {!isGeneratingText && !generatedText && selectedCategory && (
         <Card className="shadow-md">
            <CardContent className="pt-6 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium">No text generated.</p>
                <p className="text-muted-foreground">There might have been an issue generating text for "{predefinedCategories.find(c=>c.id === selectedCategory)?.defaultLabel}". Please try again or select a different category.</p>
            </CardContent>
        </Card>
      )}
      
      {!isGeneratingText && !generatedText && !selectedCategory && (
         <Card className="shadow-md">
            <CardContent className="pt-6 text-center min-h-[200px] flex flex-col items-center justify-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium">Select a category above to start reading.</p>
            </CardContent>
        </Card>
      )}


      {generatedText && !isGeneratingText && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Reading Material: {predefinedCategories.find(c=>c.id === selectedCategory)?.defaultLabel}</CardTitle>
            <CardDescription>Text in <span className="font-semibold">{targetLearningLanguage.label}</span>. Highlight to translate to <span className="font-semibold">{primaryLanguage.label}</span> and other selected languages.</CardDescription>
          </CardHeader>
          <CardContent>
            <Popover open={popoverOpenState} onOpenChange={handlePopoverOpenChange}>
              <PopoverTrigger asChild>
                <ScrollArea className="h-auto max-h-[500px] rounded-md border p-1">
                    <div
                    ref={textDisplayRef}
                    className="p-3 text-lg leading-relaxed cursor-default select-text bg-background shadow-sm whitespace-pre-line"
                    role="textbox"
                    aria-multiline="true"
                    tabIndex={0}
                    >
                    {generatedText}
                    </div>
                </ScrollArea>
              </PopoverTrigger>
              <PopoverContent className="w-80" side="bottom" align="start" >
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none text-primary">Translate: "{selectedWord}"</h4>
                  </div>
                  {isTranslating ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      <span className="ml-2">Translating...</span>
                    </div>
                  ) : translations ? (
                    <div className="grid gap-2">
                      {Object.entries(translations).map(([lang, translation]) => (
                        <div key={lang} className="flex justify-between items-center text-sm p-2 bg-muted/50 rounded-md">
                          <span className="font-semibold capitalize">{(availableLanguages.find(l => l.value === lang) || {label: lang}).label}:</span>
                          <span>{translation}</span>
                        </div>
                      ))}
                      {Object.keys(translations).length === 0 && !isTranslating && <p className="text-sm text-muted-foreground">No translations found.</p>}
                    </div>
                  ) : (
                     selectedWord && !isTranslating && <p className="text-sm text-muted-foreground">Preparing to translate...</p>
                  )}
                   {!selectedWord && !isTranslating && !popoverOpenState && ( 
                    <p className="text-sm text-muted-foreground">Highlight text to see translations.</p>
                  )}
                   {popoverOpenState && !selectedWord && !isTranslating && (
                    <p className="text-sm text-muted-foreground">No text selected for translation.</p>
                   )}
                </div>
              </PopoverContent>
            </Popover>
            {!popoverOpenState && (
                <p className="mt-2 text-sm text-muted-foreground">
                    Hint: Highlight any text in the reading material above to translate it.
                </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
