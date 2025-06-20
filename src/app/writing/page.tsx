
"use client";

import React, { useState, useContext, useTransition } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { LanguageContext } from '@/components/layout/app-shell';
import { generateWritingPrompts, GenerateWritingPromptsInput } from '@/ai/flows/generate-writing-prompts';
import { getWritingFeedback, GetWritingFeedbackInput } from '@/ai/flows/feedback-on-writing';
import { Loader2, Sparkles, PenSquare, Edit3, MessageSquare } from 'lucide-react';
import { Input } from '@/components/ui/input'; 
import { ScrollArea } from '@/components/ui/scroll-area';
import TextWithTranslation from '@/components/shared/text-with-translation';

const proficiencyLevels = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const promptFormSchema = z.object({
  proficiencyLevel: z.string().min(1, "Proficiency level is required"),
  topic: z.string().optional(),
});

type PromptFormValues = z.infer<typeof promptFormSchema>;

const writingFormSchema = z.object({
  userText: z.string().min(10, "Please write at least 10 characters."),
});

type WritingFormValues = z.infer<typeof writingFormSchema>;

export default function WritingPage() {
  const { targetLearningLanguage } = useContext(LanguageContext);
  const { toast } = useToast();
  const [isPromptPending, startPromptTransition] = useTransition();
  const [isFeedbackPending, startFeedbackTransition] = useTransition();
  const [prompts, setPrompts] = useState<string[] | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const promptForm = useForm<PromptFormValues>({
    resolver: zodResolver(promptFormSchema),
    defaultValues: {
      proficiencyLevel: 'intermediate',
      topic: '',
    },
  });

  const writingForm = useForm<WritingFormValues>({
    resolver: zodResolver(writingFormSchema),
  });

  const onGeneratePrompts = (data: PromptFormValues) => {
    startPromptTransition(async () => {
      setPrompts(null);
      setSelectedPrompt(null);
      setFeedback(null);
      writingForm.reset({ userText: '' });
      try {
        const input: GenerateWritingPromptsInput = {
          language: targetLearningLanguage.label,
          proficiencyLevel: data.proficiencyLevel,
          topic: data.topic,
        };
        const result = await generateWritingPrompts(input);
        setPrompts(result.prompts);
        if (result.prompts && result.prompts.length > 0) {
          setSelectedPrompt(result.prompts[0]); 
        }
        toast({
          title: "Writing Prompts Generated!",
          description: `Successfully generated ${result.prompts.length} prompts.`,
        });
      } catch (error) {
        console.error("Failed to generate prompts:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to generate writing prompts. Please try again.",
        });
      }
    });
  };

  const onGetFeedback = (data: WritingFormValues) => {
    startFeedbackTransition(async () => {
      setFeedback(null);
      try {
        const input: GetWritingFeedbackInput = {
          text: data.userText,
          language: targetLearningLanguage.label,
        };
        const result = await getWritingFeedback(input);
        setFeedback(result.feedback);
        toast({
          title: "Feedback Received!",
          description: "AI has provided feedback on your writing.",
        });
      } catch (error) {
        console.error("Failed to get feedback:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to get feedback. Please try again.",
        });
      }
    });
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <PenSquare className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl">Writing Practice</CardTitle>
          </div>
          <CardDescription>
            Generate writing prompts for <span className="font-semibold">{targetLearningLanguage.label}</span> and get AI-powered feedback. Highlight text in prompts or feedback to translate.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={promptForm.handleSubmit(onGeneratePrompts)} className="space-y-6 border-b pb-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="proficiencyLevel">Proficiency Level</Label>
                <Controller
                  name="proficiencyLevel"
                  control={promptForm.control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger id="proficiencyLevel">
                        <SelectValue placeholder="Select proficiency" />
                      </SelectTrigger>
                      <SelectContent>
                        {proficiencyLevels.map(level => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div>
                <Label htmlFor="topic">Topic (Optional)</Label>
                <Input id="topic" placeholder="e.g., Daily Life, Future Plans" {...promptForm.register('topic')} />
              </div>
            </div>
            <Button type="submit" disabled={isPromptPending} className="w-full md:w-auto">
              {isPromptPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Generate Prompts
            </Button>
          </form>

          {isPromptPending && !prompts && (
             <div className="flex flex-col items-center justify-center min-h-[100px]">
                <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
                <p className="text-muted-foreground">Generating prompts...</p>
            </div>
          )}

          {prompts && prompts.length > 0 && (
            <div className="space-y-4 mb-6">
              <h3 className="font-headline text-xl">Choose a Prompt:</h3>
              <ScrollArea className="h-40 rounded-md border p-2 bg-muted/30">
                <div className="space-y-2">
                {prompts.map((prompt, index) => (
                  <Button
                    key={index}
                    variant={selectedPrompt === prompt ? "default" : "outline"}
                    onClick={() => {
                      setSelectedPrompt(prompt);
                      setFeedback(null); 
                      writingForm.reset({ userText: '' }); 
                    }}
                    className="w-full text-left justify-start h-auto py-2"
                  >
                    <TextWithTranslation textContent={prompt} allowTranslation={selectedPrompt !== prompt} />
                  </Button>
                ))}
                </div>
              </ScrollArea>
            </div>
          )}
          
          {prompts === null && !isPromptPending && (
             <div className="text-center py-6 text-muted-foreground">
                <p>Generate prompts to start your writing practice!</p>
            </div>
          )}

          {selectedPrompt && (
            <Card className="bg-background shadow-md">
              <CardHeader>
                <div className="flex items-center gap-3">
                    <Edit3 className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-2xl">Your Writing Space</CardTitle>
                </div>
                <CardDescription className="text-base">
                  Respond to the prompt:{" "}
                  <TextWithTranslation 
                    textContent={`"${selectedPrompt}"`}
                    textDisplayClassName="font-semibold italic"
                  />
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={writingForm.handleSubmit(onGetFeedback)} className="space-y-4">
                  <Textarea
                    placeholder={`Write your response in ${targetLearningLanguage.label}...`}
                    rows={10}
                    className="text-base leading-relaxed p-3"
                    {...writingForm.register('userText')}
                  />
                  {writingForm.formState.errors.userText && (
                    <p className="text-sm text-destructive">{writingForm.formState.errors.userText.message}</p>
                  )}
                  <Button type="submit" disabled={isFeedbackPending} className="w-full md:w-auto">
                    {isFeedbackPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <MessageSquare className="mr-2 h-4 w-4" />
                    )}
                    Get Feedback
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {isFeedbackPending && !feedback && (
             <div className="mt-6 flex flex-col items-center justify-center min-h-[100px]">
                <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
                <p className="text-muted-foreground">Analyzing your writing...</p>
            </div>
          )}

          {feedback && (
            <Card className="mt-6 shadow-md">
              <CardHeader>
                 <div className="flex items-center gap-3">
                    <Sparkles className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-2xl">AI Feedback</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-60 rounded-md border p-4 bg-muted/30">
                  <TextWithTranslation 
                    textContent={feedback} 
                    textDisplayClassName="whitespace-pre-wrap text-sm leading-relaxed"
                  />
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
