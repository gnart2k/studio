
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

const sampleTextDb = {
  en: "The quick brown fox jumps over the lazy dog. This sentence contains all letters of the English alphabet. Learning new languages can be challenging, but also very rewarding. Practice daily to improve your skills.",
  es: "El veloz murciélago hindú comía feliz cardillo y kiwi. La cigüeña tocaba el saxofón detrás del palenque de paja. Aprender nuevos idiomas puede ser desafiante, pero también muy gratificante. Practica a diario para mejorar tus habilidades.",
  fr: "Le renard brun et rapide saute par-dessus le chien paresseux. Cette phrase contient toutes les lettres de l'alphabet français. Apprendre de nouvelles langues peut être difficile, mais aussi très enrichissant. Entraînez-vous quotidiennement pour améliorer vos compétences.",
  de: "Franz jagt im komplett verwahrlosten Taxi quer durch Bayern. Zwölf Boxkämpfer jagen Viktor quer über den großen Sylter Deich. Neue Sprachen zu lernen kann herausfordernd, aber auch sehr lohnend sein. Übe täglich, um deine Fähigkeiten zu verbessern.",
  ja: "いろはにほへと ちりぬるを わかよたれそ つねならむ うゐのおくやま けふこえて あたきゆめみし ゑひもせすん。新しい言語を学ぶのは難しいかもしれませんが、非常にやりがいのあることでもあります。毎日練習してスキルを向上させましょう。",
  ko: "키스의 고유조건은 입술끼리 만나야 하고 특별한 기술은 필요치 않다. 새로운 언어를 배우는 것은 어려울 수 있지만, 매우 보람 있는 일이기도 합니다. 매일 연습하여 실력을 향상시키세요.",
  it: "Quel piccolo zavaglio scrisse, ahimè, fra le scatole una piccola dedica. Quel fez sghembo copre davanti. Imparare nuove lingue può essere impegnativo, ma anche molto gratificante. Esercitati quotidianamente per migliorare le tue capacità.",
  pt: "Um pequeno jabuti xereta viu dez cegonhas felizes. O rápido propósito de Vanda prendeu Mário na cama. Aprender novas línguas pode ser desafiador, mas também muito recompensador. Pratique diariamente para melhorar suas habilidades.",
} as Record<string, string>;

export default function ReadingPage() {
  const { primaryLanguage, secondaryLanguage, targetLearningLanguage } = useContext(LanguageContext);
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

  const handleWordHover = (wordSegment: string) => {
    const trimmedWord = wordSegment.trim().replace(/[.,;:!?]$/, ''); // Basic punctuation removal
    if (!trimmedWord) return;
    
    if (selectedWord === trimmedWord && popoverOpenState) return;

    setSelectedWord(trimmedWord);
    setPopoverOpenState(true); 
    // handleTranslate will be called by onOpenAutoFocus on PopoverContent
  };

  const handleTranslate = () => {
    if (!selectedWord || !text) return;

    startTransition(async () => {
      try {
        const otherLangsForTranslation = [secondaryLanguage.value, targetLearningLanguage.value];
        // Ensure targetLearningLanguage is included if it's different from primary/secondary
        // and also different from the word's own language (which is targetLearningLanguage)
        // For simplicity, we just pass primary, secondary, and target. The LLM should handle it.
        
        const uniqueOtherLangs = Array.from(new Set(otherLangsForTranslation))
                                      .filter(lang => lang !== primaryLanguage.value);

        const input: TranslateVocabularyInput = {
          text: text, // Context text is in targetLearningLanguage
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
        setPopoverOpenState(false); // Close popover on error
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
            Read texts in <span className="font-semibold">{targetLearningLanguage.label}</span>. Hover over any word to get instant translations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="readingText" className="text-lg font-medium">Enter or Paste Text</Label>
            <Textarea
              id="readingText"
              value={text}
              onChange={(e) => setText(e.target.value)}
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
            <CardDescription>Hover over a word in the text below to translate it to <span className="font-semibold">{primaryLanguage.label}</span> and other selected languages.</CardDescription>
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
                  {text.split(/([^\p{L}\p{N}']+)/u).map((segment, index) => 
                    !/[\p{L}\p{N}']+/u.test(segment) ? segment : ( // If not word-like, render as is
                      <span 
                        key={index} 
                        className={selectedWord && segment.trim().toLowerCase() === selectedWord.toLowerCase() && popoverOpenState ? "bg-accent/30 rounded px-0.5" : "hover:bg-accent/20 rounded px-0.5"}
                        onMouseEnter={() => handleWordHover(segment)}
                      >
                        {segment}
                      </span>
                    )
                  )}
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-80" onOpenAutoFocus={handleTranslate} side="bottom" align="start">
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
                      {Object.keys(translations).length === 0 && <p className="text-sm text-muted-foreground">No translations found for this word.</p>}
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
