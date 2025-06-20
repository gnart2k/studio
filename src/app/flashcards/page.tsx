
"use client";

import React, { useState, useContext, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LanguageContext } from '@/components/layout/app-shell';
import { ArrowLeft, ArrowRight, Copy, Volume2, Eye, EyeOff } from 'lucide-react';
import Image from 'next/image';
import TextWithTranslation from '@/components/shared/text-with-translation';

interface Flashcard {
  id: string;
  word: string;
  definition: string;
  exampleSentence: string;
  pronunciation?: string; 
  image?: string; 
  language: string; 
}

const sampleFlashcards: Flashcard[] = [
  { id: '1', word: 'Hello', definition: 'A greeting.', exampleSentence: 'Hello, how are you?', language: 'English', image: 'https://placehold.co/300x200.png', pronunciation: 'həˈloʊ' },
  { id: '2', word: 'Goodbye', definition: 'An expression of leave-taking.', exampleSentence: 'Goodbye, see you later!', language: 'English', image: 'https://placehold.co/300x200.png', pronunciation: 'ɡʊdˈbaɪ' },
  { id: '3', word: 'Thank you', definition: 'An expression of gratitude.', exampleSentence: 'Thank you for your help.', language: 'English', image: 'https://placehold.co/300x200.png', pronunciation: 'θæŋk juː' },
  { id: '4', word: 'Hola', definition: 'Un saludo.', exampleSentence: 'Hola, ¿cómo estás?', language: 'Spanish', image: 'https://placehold.co/300x200.png', pronunciation: 'ˈola' },
  { id: '5', word: 'Adiós', definition: 'Una expresión de despedida.', exampleSentence: 'Adiós, hasta luego.', language: 'Spanish', image: 'https://placehold.co/300x200.png', pronunciation: 'aˈðjos' },
];

export default function FlashcardsPage() {
  const { targetLearningLanguage } = useContext(LanguageContext);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [currentDeck, setCurrentDeck] = useState<Flashcard[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  useEffect(() => {
    if(isMounted) {
        const filteredDeck = sampleFlashcards.filter(fc => fc.language === targetLearningLanguage.label);
        setCurrentDeck(filteredDeck.length > 0 ? filteredDeck : sampleFlashcards.filter(fc => fc.language === 'English')); 
        setCurrentIndex(0);
        setIsFlipped(false);
    }
  }, [targetLearningLanguage, isMounted]);


  if (!isMounted) {
    return null; 
  }

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prevIndex) => (prevIndex + 1) % currentDeck.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prevIndex) => (prevIndex - 1 + currentDeck.length) % currentDeck.length);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };
  
  const handlePlayPronunciation = (textToSpeak: string) => {
    if ('speechSynthesis' in window && textToSpeak) {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = currentDeck[currentIndex]?.language ? targetLearningLanguage.value : 'en';
      speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in your browser or no pronunciation available.");
    }
  };

  const currentCard = currentDeck[currentIndex];

  if (currentDeck.length === 0) {
    return (
      <Card className="w-full max-w-lg mx-auto shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Copy className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl">Interactive Flashcards</CardTitle>
          </div>
          <CardDescription>No flashcards available for {targetLearningLanguage.label}. Try generating some vocabulary first or select another language.</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-10">
          <p>Please add some vocabulary to your custom lists or generate new ones!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8 flex flex-col items-center">
       <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <Copy className="h-8 w-8 text-primary" />
                <CardTitle className="font-headline text-3xl">Interactive Flashcards</CardTitle>
            </div>
            <div className="text-sm text-muted-foreground">
                Card {currentIndex + 1} of {currentDeck.length} ({targetLearningLanguage.label})
            </div>
          </div>
          <CardDescription>
            Click the card to flip it. Use arrows to navigate. Highlight text to translate.
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div 
        className="perspective w-full max-w-md h-80 cursor-pointer"
        onClick={handleFlip}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' || e.key === ' ' ? handleFlip() : null}
        aria-pressed={isFlipped}
        aria-label={isFlipped ? `Showing back of card: ${currentCard.definition}` : `Showing front of card: ${currentCard.word}`}
      >
        <Card className={`relative w-full h-full transform-style-preserve-3d transition-transform duration-700 rounded-xl shadow-2xl ${isFlipped ? 'rotate-y-180' : ''}`}>
          {/* Front of the card */}
          <div className="absolute w-full h-full backface-hidden bg-card rounded-xl p-6 flex flex-col items-center justify-center text-center border">
            {currentCard.image && (
                 <Image src={currentCard.image} alt={currentCard.word} width={150} height={100} className="mb-4 rounded-md object-cover" data-ai-hint="object illustration"/>
            )}
            <TextWithTranslation 
              textContent={currentCard.word} 
              textDisplayClassName="font-headline text-5xl mb-4 text-primary" 
            />
            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handlePlayPronunciation(currentCard.word); }} aria-label="Play pronunciation">
                <Volume2 className="h-6 w-6" />
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">Click to see definition</p>
          </div>

          {/* Back of the card */}
          <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-card rounded-xl p-6 flex flex-col items-center justify-center text-center border">
            <TextWithTranslation 
              textContent={currentCard.definition}
              textDisplayClassName="text-2xl font-semibold mb-2 text-primary"
            />
            <TextWithTranslation
              textContent={currentCard.exampleSentence}
              textDisplayClassName="text-muted-foreground italic mb-4"
            />
             <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handlePlayPronunciation(currentCard.exampleSentence); }} aria-label="Play example sentence pronunciation">
                <Volume2 className="h-6 w-6" />
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">Click to see word</p>
          </div>
        </Card>
      </div>

      <div className="flex items-center justify-center gap-4 mt-6 w-full max-w-md">
        <Button onClick={handlePrev} variant="outline" size="lg" aria-label="Previous card">
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <Button onClick={handleFlip} variant="default" size="lg" className="px-6" aria-label={isFlipped ? "Show front of card" : "Show back of card"}>
          {isFlipped ? <EyeOff className="mr-2 h-5 w-5" /> : <Eye className="mr-2 h-5 w-5" />}
          Flip Card
        </Button>
        <Button onClick={handleNext} variant="outline" size="lg" aria-label="Next card">
          <ArrowRight className="h-6 w-6" />
        </Button>
      </div>
      <style jsx global>{`
        .perspective {
          perspective: 1000px;
        }
        .transform-style-preserve-3d {
          transform-style: preserve-3d;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
        .backface-hidden {
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
      `}</style>
    </div>
  );
}
