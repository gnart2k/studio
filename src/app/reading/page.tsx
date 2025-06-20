
"use client";

import React, { useState, useContext, useTransition, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { LanguageContext, Language } from '@/components/layout/app-shell';
import { translateVocabulary, TranslateVocabularyInput, TranslateVocabularyOutput } from '@/ai/flows/translate-vocabulary';
import { Loader2, BookOpen, FileText, UploadCloud } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const sampleTextDb = {
  en: "The quick brown fox jumps over the lazy dog. This sentence contains all letters of the English alphabet. Learning new languages can be challenging, but also very rewarding. Practice daily to improve your skills.",
  es: "El veloz murciélago hindú comía feliz cardillo y kiwi. La cigüeña tocaba el saxofón detrás del palenque de paja. Aprender nuevos idiomas puede ser desafiante, pero también muy gratificante. Practica a diario para mejorar tus habilidades.",
  fr: "Le renard brun et rapide saute par-dessus le chien paresseux. Cette phrase contient toutes les lettres de l'alphabet français. Apprendre de nouvelles langues peut être difficile, mais aussi très enrichissant. Entraînez-vous quotidiennement pour améliorer vos compétences.",
  de: "Franz jagt im komplett verwahrlosten Taxi quer durch Bayern. Zwölf Boxkämpfer jagen Viktor quer über den großen Sylter Deich. Neue Sprachen zu lernen kann herausfordernd, aber auch sehr lohnend sein. Übe täglich, um deine Fähigkeiten zu verbessern.",
  ja: "いろはにほへと ちりぬるを わかよたれそ つねならむ うゐのおくやま けふこえて あたきゆめみし ゑひもせすん。新しい言語を学ぶのは難しいかもしれませんが、非常にやりがいのあることでもあります。毎日練習してスキルを向上させましょう。",
  ko: "키스의 고유조건은 입술끼리 만나야 하고 특별한 기술은 필요치 않다. 새로운 언어를 배우는 것은 어려울 수 있지만, 매우 보람 있는 일이기도 합니다. 매일 연습하여 실력을 향상시키세요.",
  it: "Quel piccolo zavaglio scrisse, ahimè, fra le scatole una piccola dedica. Quel fez sghembo copre davanti. Imparare nuove lingue può essere impegnativo, ma anche molto gratificante. Esercitati quotidianamente per migliorare le tue capacità.",
  pt: "Um pequeno jabuti xereta viu dez cegonhas felizes. O rápido propósito de Vanda prendeu Mário na cama. Aprender novas línguas pode ser desafiador, mas também muito recompensador. Pratique diariamente para mejorar suas habilidades.",
} as Record<string, string>;

export default function ReadingPage() {
  const { primaryLanguage, secondaryLanguage, targetLearningLanguage, availableLanguages } = useContext(LanguageContext);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [text, setText] = useState('');
  const [selectedWord, setSelectedWord] = useState('');
  const [translations, setTranslations] = useState<TranslateVocabularyOutput['translations'] | null>(null);
  const textDisplayRef = useRef<HTMLDivElement>(null);
  const [popoverOpenState, setPopoverOpenState] = useState(false);

  useEffect(() => {
    setText(sampleTextDb[targetLearningLanguage.value] || sampleTextDb.en);
    setSelectedWord('');
    setTranslations(null);
    setPopoverOpenState(false);
  }, [targetLearningLanguage]);

  const handleLoadSampleText = () => {
    setText(sampleTextDb[targetLearningLanguage.value] || sampleTextDb.en);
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

  const handleTranslate = useCallback(() => {
    if (!selectedWord || !text || !primaryLanguage || !targetLearningLanguage) return;

    startTransition(async () => {
      try {
        const uniqueOtherLangs = Array.from(new Set([secondaryLanguage?.value, targetLearningLanguage.value].filter(Boolean)))
                                      .filter(lang => lang !== primaryLanguage.value) as string[];

        const input: TranslateVocabularyInput = {
          text: text,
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
  }, [selectedWord, text, primaryLanguage, secondaryLanguage, targetLearningLanguage, toast, startTransition]);

  useEffect(() => {
    const currentTextDisplayRef = textDisplayRef.current;

    const handleMouseUp = () => {
      if (!currentTextDisplayRef) return;

      const selection = window.getSelection();
      let isSelectionInTextDisplay = false;
      if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          let commonAncestor = range.commonAncestorContainer;
          if (commonAncestor.nodeType !== Node.ELEMENT_NODE) {
              commonAncestor = commonAncestor.parentNode!;
          }
          if (commonAncestor && currentTextDisplayRef.contains(commonAncestor)) {
              isSelectionInTextDisplay = true;
          }
      }

      if (isSelectionInTextDisplay) {
          const currentSelectedText = selection!.toString().trim();
          if (currentSelectedText && currentSelectedText.length > 0) {
              // Check if the selection is different from the current or if popover is closed
              if (selectedWord !== currentSelectedText || !popoverOpenState) {
                  setSelectedWord(currentSelectedText);
                  setTranslations(null); // Clear previous translations as new word is selected
                  setPopoverOpenState(true); // Open popover for new selection
              }
          } else {
              // If selection is empty (e.g. a click) and popover is open, close it.
              if (popoverOpenState) {
                  handlePopoverOpenChange(false); // Explicitly call to ensure cleanup
              }
          }
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [selectedWord, popoverOpenState, handlePopoverOpenChange]);

  useEffect(() => {
    if (popoverOpenState && selectedWord && !translations && !isPending) {
      handleTranslate();
    }
  }, [popoverOpenState, selectedWord, translations, isPending, handleTranslate]);


  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl">Reading Comprehension</CardTitle>
          </div>
          <CardDescription>
            Read texts in <span className="font-semibold">{targetLearningLanguage.label}</span>. Select (highlight) any text to get instant translations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="readingText" className="text-lg font-medium">Enter or Paste Text</Label>
            <Textarea
              id="readingText"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                handlePopoverOpenChange(false); // Close popover and clear state if text changes
              }}
              placeholder={`Enter text in ${targetLearningLanguage.label}...`}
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
            <CardDescription>Select text below to translate it to <span className="font-semibold">{primaryLanguage.label}</span> and other selected languages.</CardDescription>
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
                  // No onMouseUp needed here directly, document listener handles it
                >
                  {text}
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-80" side="bottom" align="start">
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
                          <span className="font-semibold capitalize">{(availableLanguages.find(l => l.value === lang) || {label: lang}).label}:</span>
                          <span>{translation}</span>
                        </div>
                      ))}
                      {Object.keys(translations).length === 0 && !isPending && <p className="text-sm text-muted-foreground">No translations found for this word, or an error occurred.</p>}
                    </div>
                  ) : (
                     selectedWord && !isPending && <p className="text-sm text-muted-foreground">Preparing to translate... If this persists, there might be an issue.</p>
                  )}
                   {!selectedWord && !isPending && !popoverOpenState && ( // only show this if popover is not open and no word selected
                    <p className="text-sm text-muted-foreground">Select text to see translations.</p>
                  )}
                </div>
              </PopoverContent>
            </Popover>
            {!popoverOpenState && (
                <p className="mt-2 text-sm text-muted-foreground">
                    Hint: Select any text in the reading material above to translate it.
                </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

    
