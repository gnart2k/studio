
"use client";

import React, { useContext } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Milestone, BookOpen, PenSquare, Headphones, CheckSquare, ArrowRight } from 'lucide-react';
import { LanguageContext } from '@/components/layout/app-shell';
import Image from 'next/image';

interface LearningPath {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  skills: string[];
  estimatedTime: string;
  image: string;
  aiHint: string;
}

const samplePaths: LearningPath[] = [
  { 
    id: '1', 
    title: 'Beginner Essentials', 
    description: 'Master the foundational vocabulary and grammar for everyday conversations.', 
    icon: BookOpen, 
    skills: ['Basic Vocabulary', 'Simple Sentences', 'Greetings'], 
    estimatedTime: '4 Weeks',
    image: 'https://placehold.co/600x400.png',
    aiHint: 'beginner learning',
  },
  { 
    id: '2', 
    title: 'Intermediate Fluency', 
    description: 'Develop your ability to discuss various topics and understand more complex texts.', 
    icon: PenSquare, 
    skills: ['Complex Grammar', 'Reading Comprehension', 'Writing Essays'], 
    estimatedTime: '8 Weeks',
    image: 'https://placehold.co/600x400.png',
    aiHint: 'intermediate study',
  },
  { 
    id: '3', 
    title: 'Advanced Communication', 
    description: 'Refine your language skills for professional or academic settings.', 
    icon: Headphones, 
    skills: ['Nuanced Vocabulary', 'Advanced Listening', 'Presentation Skills'], 
    estimatedTime: '12 Weeks',
    image: 'https://placehold.co/600x400.png',
    aiHint: 'advanced education',
  },
  { 
    id: '4', 
    title: 'TOEIC Preparation', 
    description: 'Focused training to excel in the TOEIC exam, covering all sections.', 
    icon: CheckSquare, 
    skills: ['Test Strategies', 'Business English', 'Listening Practice'], 
    estimatedTime: '6 Weeks',
    image: 'https://placehold.co/600x400.png',
    aiHint: 'exam preparation',
  },
];


export default function LearningPathsPage() {
  const { targetLearningLanguage } = useContext(LanguageContext);

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Milestone className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl">Learning Paths</CardTitle>
          </div>
          <CardDescription>
            Follow structured learning paths tailored for <span className="font-semibold">{targetLearningLanguage.label}</span> to achieve your goals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Whether you're aiming for general fluency or preparing for a specific certificate like TOEIC, IELTS, TOPIC, or JLPT, our learning paths guide you step-by-step.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {samplePaths.map(path => (
          <Card key={path.id} className="shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden">
            <Image src={path.image} alt={path.title} width={600} height={200} className="w-full h-40 object-cover" data-ai-hint={path.aiHint} />
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <path.icon className="h-7 w-7 text-primary" />
                <CardTitle className="font-headline text-xl">{path.title}</CardTitle>
              </div>
              <CardDescription>{path.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm mb-1">Skills Covered:</h4>
                <div className="flex flex-wrap gap-2">
                  {path.skills.map(skill => (
                    <span key={skill} className="px-2 py-1 text-xs bg-muted text-muted-foreground rounded-full">{skill}</span>
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Estimated Time: <span className="font-semibold">{path.estimatedTime}</span></p>
            </CardContent>
            <CardFooter>
              <Button className="w-full">
                Start Path <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Card className="shadow-md mt-8">
        <CardHeader>
            <CardTitle className="font-headline text-2xl">More Paths Coming Soon!</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground">We are continuously developing new learning paths for various languages and certifications. Stay tuned!</p>
        </CardContent>
      </Card>
    </div>
  );
}
