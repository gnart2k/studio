
"use client";

import React, { useState, useContext, useTransition } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { LanguageContext } from '@/components/layout/app-shell';
import { generateVocabularyList, GenerateVocabularyListInput, GenerateVocabularyListOutput } from '@/ai/flows/generate-vocabulary-list';
import { Loader2, Sparkles, ListChecks } from 'lucide-react';
import TextWithTranslation from '@/components/shared/text-with-translation';

const proficiencyLevels = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const formSchema = z.object({
  proficiencyLevel: z.string().min(1, "Proficiency level is required"),
  topic: z.string().optional(),
  numberOfWords: z.coerce.number().min(5).max(50).default(10),
});

type VocabularyFormValues = z.infer<typeof formSchema>;

export default function VocabularyPage() {
  const { targetLearningLanguage } = useContext(LanguageContext);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [vocabularyList, setVocabularyList] = useState<GenerateVocabularyListOutput['vocabularyList'] | null>(null);

  const form = useForm<VocabularyFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      proficiencyLevel: 'intermediate',
      topic: '',
      numberOfWords: 10,
    },
  });

  const onSubmit = (data: VocabularyFormValues) => {
    startTransition(async () => {
      try {
        const input: GenerateVocabularyListInput = {
          language: targetLearningLanguage.label,
          proficiencyLevel: data.proficiencyLevel,
          topic: data.topic,
          numberOfWords: data.numberOfWords,
        };
        const result = await generateVocabularyList(input);
        setVocabularyList(result.vocabularyList);
        toast({
          title: "Vocabulary List Generated!",
          description: `Successfully generated ${result.vocabularyList.length} words for ${targetLearningLanguage.label}.`,
        });
      } catch (error) {
        console.error("Failed to generate vocabulary list:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to generate vocabulary list. Please try again.",
        });
        setVocabularyList(null);
      }
    });
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <ListChecks className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl">AI Vocabulary Builder</CardTitle>
          </div>
          <CardDescription>
            Generate tailored vocabulary lists for <span className="font-semibold">{targetLearningLanguage.label}</span> based on proficiency and topic. Highlight text to translate.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="proficiencyLevel">Proficiency Level</Label>
                 <Controller
                  name="proficiencyLevel"
                  control={form.control}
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
                {form.formState.errors.proficiencyLevel && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.proficiencyLevel.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="topic">Topic (Optional)</Label>
                <Input id="topic" placeholder="e.g., Travel, Food, Technology" {...form.register('topic')} />
              </div>
            </div>
            <div>
              <Label htmlFor="numberOfWords">Number of Words (5-50)</Label>
              <Input id="numberOfWords" type="number" min="5" max="50" {...form.register('numberOfWords')} />
               {form.formState.errors.numberOfWords && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.numberOfWords.message}</p>
                )}
            </div>
            <Button type="submit" disabled={isPending} className="w-full md:w-auto">
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Generate Vocabulary
            </Button>
          </form>
        </CardContent>
      </Card>

      {isPending && !vocabularyList && (
        <Card className="shadow-md">
          <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[200px]">
            <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Generating your vocabulary list...</p>
          </CardContent>
        </Card>
      )}

      {vocabularyList && vocabularyList.length > 0 && (
        <Card className="shadow-lg mt-8">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Generated Vocabulary List</CardTitle>
            <CardDescription>Here are your custom vocabulary words for {targetLearningLanguage.label}.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[20%]">Word</TableHead>
                  <TableHead className="w-[40%]">Definition</TableHead>
                  <TableHead className="w-[40%]">Example Sentence</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vocabularyList.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      <TextWithTranslation textContent={item.word} />
                    </TableCell>
                    <TableCell>
                      <TextWithTranslation textContent={item.definition} />
                    </TableCell>
                    <TableCell className="italic">
                      <TextWithTranslation textContent={item.exampleSentence} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
           <CardFooter>
            <p className="text-sm text-muted-foreground">
              {vocabularyList.length} words generated. Add them to flashcards or custom lists!
            </p>
          </CardFooter>
        </Card>
      )}
       {vocabularyList === null && !isPending && (
         <Card className="shadow-md mt-8">
            <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[200px] text-center">
                <ListChecks className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium text-foreground">Ready to build your vocabulary?</p>
                <p className="text-muted-foreground">Fill out the form above to generate a personalized word list.</p>
            </CardContent>
         </Card>
        )}
    </div>
  );
}
