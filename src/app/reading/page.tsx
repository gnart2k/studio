
"use client";

import React, { useState, useContext, useTransition, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { LanguageContext } from '@/components/layout/app-shell';
import { translateVocabulary, TranslateVocabularyInput, TranslateVocabularyOutput } from '@/ai/flows/translate-vocabulary';
import { Loader2, BookOpen, Languages, FileText, UploadCloud } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const sampleText = {
  en: "The quick brown fox jumps over the lazy dog. This sentence contains all letters of the English alphabet. Learning new languages can be challenging, but also very rewarding. Practice daily to improve your skills.",
  es: "El veloz murciélago hindú comía feliz cardillo y kiwi. La cigüeña tocaba el saxofón detrás del palenque de paja. Aprender nuevos idiomas puede ser desafiante, pero también muy gratificante. Practica a diario para mejorar tus habilidades.",
  fr: "Le renard brun et rapide saute par-dessus le chien paresseux. Cette phrase contient toutes les lettres de l'alphabet français. Apprendre de nouvelles langues peut être difficile, mais aussi très enrichissant. Entraînez-vous quotidiennement pour améliorer vos compétences.",
}

export default function ReadingPage() {
  const { selectedLanguage } = useContext(LanguageContext);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [text, setText] = useState('');
  const [selectedWord, setSelectedWord] = useState('');
  const [translations, setTranslations] = useState<TranslateVocabularyOutput['translations'] | null>(null);
  const textDisplayRef = useRef<HTMLDivElement>(null);
  const [popoverOpenState, setPopoverOpenState] = useState(false);

  useEffect(() => {
    // @ts-ignore
    setText(sampleText[selectedLanguage.value] || sampleText.en);
    setSelectedWord('');
    setTranslations(null);
    setPopoverOpenState(false);
  }, [selectedLanguage]);

  const handleLoadSampleText = () => {
    // @ts-ignore
    setText(sampleText[selectedLanguage.value] || sampleText.en);
    setSelectedWord('');
    setTranslations(null);
    setPopoverOpenState(false);
  };

  const handlePopoverOpenChange = useCallback((open: boolean) => {
    setPopoverOpenState(open);
    if (!open) {
      setSelectedWord('');
      setTranslations(null);
    }
  }, []);

  const handleWordHover = (wordSegment: string) => {
    const trimmedWord = wordSegment.trim();
    if (!trimmedWord) return;
    
    // If already hovering the same word and popover is open, do nothing to prevent re-fetch
    if (selectedWord === trimmedWord && popoverOpenState) return;

    setSelectedWord(trimmedWord);
    setPopoverOpenState(true);
    // handleTranslate will be called by onOpenAutoFocus on PopoverContent
  };

  const handleTranslate = () => {
    if (!selectedWord || !text) return;

    startTransition(async () => {
      try {
        const input: TranslateVocabularyInput = {
          text: text,
          word: selectedWord,
          primaryLanguage: 'en', 
          otherLanguages: ['es', 'fr'], 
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
            Read texts in <span className="font-semibold">{selectedLanguage.label}</span>. Hover over any word to get instant translations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="readingText" className="text-lg font-medium">Enter or Paste Text</Label>
            <Textarea
              id="readingText"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Enter text in ${selectedLanguage.label}...`}
              rows={10}
              className="text-base leading-relaxed p-4 rounded-md shadow-inner bg-muted/30"
            />
          </div>
          
          <div className="flex gap-4">
            <Button variant="outline" className="w-full md:w-auto" onClick={handleLoadSampleText}>
                <FileText className="mr-2 h-4 w-4" /> Load Sample Text
            </Button>
             <Button variant="outline" className="w-full md:w-auto" disabled>
                <UploadCloud className="mr-2 h-4 w-4" /> Upload PDF (Coming Soon)
            </Button>
          </div>

        </CardContent>
      </Card>

      {text && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Your Reading Material</CardTitle>
            <CardDescription>Hover over a word in the text below to translate it.</CardDescription>
          </CardHeader>
          <CardContent>
            <Popover open={popoverOpenState} onOpenChange={handlePopoverOpenChange}>
              <PopoverTrigger asChild>
                <div
                  ref={textDisplayRef}
                  className="p-4 border rounded-md text-lg leading-relaxed cursor-default select-text bg-background shadow-sm"
                  role="textbox"
                  aria-multiline="true"
                  tabIndex={0}
                >
                  {text.split(/(\s+)/).map((segment, index) => 
                    /\s+/.test(segment) ? segment : (
                      <span 
                        key={index} 
                        className={selectedWord && segment.trim().toLowerCase() === selectedWord.toLowerCase() && popoverOpenState ? "bg-accent/30 rounded px-0.5" : ""}
                        onMouseEnter={() => handleWordHover(segment)}
                      >
                        {segment}
                      </span>
                    )
                  )}
                </div>
              </PopoverTrigger>
              {/* PopoverContent will only be rendered if popoverOpenState is true,
                  and its content relies on selectedWord. Ensure selectedWord is set before/when popoverOpenState becomes true.
              */}
              <PopoverContent className="w-80" onOpenAutoFocus={handleTranslate}>
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none text-primary">Translate: "{selectedWord}"</h4>
                    <p className="text-sm text-muted-foreground">
                      Translations for the selected word.
                    </p>
                  </div>
                  {isPending ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      <span className="ml-2">Translating...</span>
                    </div>
                  ) : translations ? (
                    <div className="grid gap-2">
                      {Object.entries(translations).map(([lang, translation]) => (
                        <div key={lang} className="flex justify-between items-center text-sm p-2 bg-muted/50 rounded-md">
                          <span className="font-semibold capitalize">{lang}:</span>
                          <span>{translation}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                     <p className="text-sm text-muted-foreground">Hover over a word to see translations.</p>
                  )}
                </div>
              </PopoverContent>
            </Popover>
            {!popoverOpenState && (
                <p className="mt-2 text-sm text-muted-foreground">
                    Hint: Hover over a word in the text above to translate it.
                </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
