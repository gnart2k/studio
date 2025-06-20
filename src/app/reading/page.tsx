
"use client";

import React, { useState, useContext, useTransition, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { LanguageContext } from '@/components/layout/app-shell';
import { generateReadingText, GenerateReadingTextInput } from '@/ai/flows/generate-reading-text';
import { continueReadingText, ContinueReadingTextInput } from '@/ai/flows/continue-reading-text';
import { Loader2, BookOpen, Tags, FileText, Send } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import TextWithTranslation from '@/components/shared/text-with-translation';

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
  const { targetLearningLanguage } = useContext(LanguageContext);
  const { toast } = useToast();
  const [isGeneratingText, startGeneratingTextTransition] = useTransition();
  const [isContinuingText, startContinuingTextTransition] = useTransition();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [generatedText, setGeneratedText] = useState('');
  const [continuationRequest, setContinuationRequest] = useState('');

  useEffect(() => {
    setGeneratedText('');
    setSelectedCategory(null);
    setContinuationRequest('');
  }, [targetLearningLanguage]);

  const handleCategorySelect = (categoryId: string) => {
    const category = predefinedCategories.find(c => c.id === categoryId);
    if (!category) return;

    setSelectedCategory(categoryId);
    setGeneratedText('');
    setContinuationRequest('');

    startGeneratingTextTransition(async () => {
      try {
        const input: GenerateReadingTextInput = {
          category: category.defaultLabel,
          targetLanguage: targetLearningLanguage.value,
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

  const handleContinueGeneration = useCallback(() => {
    if (!continuationRequest.trim() || !generatedText || isGeneratingText || isContinuingText) return;

    startContinuingTextTransition(async () => {
      try {
        const input: ContinueReadingTextInput = {
          currentText: generatedText,
          userRequest: continuationRequest,
          targetLanguage: targetLearningLanguage.value,
        };
        const result = await continueReadingText(input);
        setGeneratedText(prevText => prevText + "\n\n" + result.continuedText);
        setContinuationRequest('');
      } catch (error) {
        console.error("Failed to continue generating text:", error);
        toast({
          variant: "destructive",
          title: "Error Continuing Text",
          description: "Could not continue generating text. Please try again.",
        });
      }
    });
  }, [continuationRequest, generatedText, targetLearningLanguage, toast, isGeneratingText, isContinuingText, startContinuingTextTransition]);

  const handleContinuationInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleContinueGeneration();
    }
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
            Select a category to generate reading material in <span className="font-semibold">{targetLearningLanguage.label}</span>. Highlight any text to get instant translations.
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
                disabled={isGeneratingText || isContinuingText}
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
        <>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Reading Material: {predefinedCategories.find(c=>c.id === selectedCategory)?.defaultLabel}</CardTitle>
            <CardDescription>Text in <span className="font-semibold">{targetLearningLanguage.label}</span>. Highlight to translate.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-auto max-h-[500px] rounded-md border">
                <TextWithTranslation 
                    textContent={generatedText} 
                    textDisplayClassName="p-3 text-lg leading-relaxed bg-background shadow-sm whitespace-pre-line min-h-[150px]"
                />
            </ScrollArea>
             <p className="mt-2 text-sm text-muted-foreground">
                Hint: Highlight any text in the reading material above to translate it.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-md">
            <CardHeader>
                <CardTitle className="font-headline text-xl">Continue the Story / Ask Questions</CardTitle>
                <CardDescription>
                    Want to know more or what happens next? Type your request below (AI will respond in {targetLearningLanguage.label}).
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-2">
                    <Label htmlFor="continuationRequest" className="sr-only">Your request</Label>
                    <Input 
                        id="continuationRequest"
                        value={continuationRequest}
                        onChange={(e) => setContinuationRequest(e.target.value)}
                        onKeyDown={handleContinuationInputKeyDown}
                        placeholder="e.g., Tell me more about the dog. / What did she do after that?"
                        disabled={isContinuingText || isGeneratingText}
                        className="flex-grow"
                    />
                    <Button 
                        onClick={handleContinueGeneration} 
                        disabled={isContinuingText || isGeneratingText || !continuationRequest.trim()}
                    >
                        {isContinuingText ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Send className="mr-2 h-4 w-4" />
                        )}
                        Send
                    </Button>
                </div>
            </CardContent>
            {isContinuingText && (
                <CardFooter>
                    <div className="flex items-center text-muted-foreground text-sm">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        <span>AI is thinking...</span>
                    </div>
                </CardFooter>
            )}
        </Card>
        </>
      )}
    </div>
  );
}
