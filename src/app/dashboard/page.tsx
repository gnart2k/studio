
"use client";

import React, { useContext } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ListChecks, Copy, BookOpen, PenSquare, BarChart3, PlusSquare, Milestone, Settings } from 'lucide-react';
import { LanguageContext } from '@/components/layout/app-shell';
import Image from 'next/image';

const featureCards = [
  { title: 'Vocabulary Builder', description: 'Expand your lexicon with AI-powered lists and examples.', icon: ListChecks, href: '/vocabulary', cta: 'Explore Vocabulary', img: 'https://placehold.co/600x400.png', aiHint: 'books study' },
  { title: 'Interactive Flashcards', description: 'Master words with engaging flashcards and pronunciation.', icon: Copy, href: '/flashcards', cta: 'Practice Flashcards', img: 'https://placehold.co/600x400.png', aiHint: 'cards learning' },
  { title: 'Reading Comprehension', description: 'Improve understanding with texts and instant translations.', icon: BookOpen, href: '/reading', cta: 'Start Reading', img: 'https://placehold.co/600x400.png', aiHint: 'reading library' },
  { title: 'Writing Practice', description: 'Hone your writing skills with AI prompts and feedback.', icon: PenSquare, href: '/writing', cta: 'Practice Writing', img: 'https://placehold.co/600x400.png', aiHint: 'writing desk' },
];

const secondaryFeatures = [
  { title: 'Progress Tracking', description: 'Monitor your learning journey and identify areas for improvement.', icon: BarChart3, href: '/progress' },
  { title: 'Custom Vocabulary Lists', description: 'Create and manage your personalized word lists.', icon: PlusSquare, href: '/custom-lists' },
  { title: 'Learning Paths', description: 'Follow structured paths for specific skills or certificates.', icon: Milestone, href: '/learning-paths' },
  { title: 'Settings', description: 'Customize your learning experience and preferences.', icon: Settings, href: '/settings' },
]

export default function DashboardPage() {
  const { targetLearningLanguage } = useContext(LanguageContext);

  return (
    <div className="space-y-8">
      <Card className="shadow-lg border-none bg-gradient-to-br from-primary to-blue-600 text-primary-foreground">
        <CardHeader>
          <CardTitle className="font-headline text-4xl">Welcome to LinguaLeap!</CardTitle>
          <CardDescription className="text-blue-100 text-lg">
            You are currently learning <span className="font-semibold">{targetLearningLanguage.label}</span>.
            Embark on your language journey with our tailored tools and resources.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-6">
            Explore various modules to enhance your vocabulary, reading, and writing skills. Let's leap into language learning!
          </p>
          <Link href="/vocabulary">
            <Button variant="secondary" size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
              Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      <section>
        <h2 className="font-headline text-3xl mb-6 text-foreground">Core Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featureCards.map((feature) => (
            <Card key={feature.title} className="overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
              <Image src={feature.img} alt={feature.title} width={600} height={300} className="w-full h-48 object-cover" data-ai-hint={feature.aiHint}/>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <feature.icon className="h-8 w-8 text-primary" />
                  <CardTitle className="font-headline text-2xl">{feature.title}</CardTitle>
                </div>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={feature.href}>
                  <Button className="w-full">
                    {feature.cta} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      
      <section>
        <h2 className="font-headline text-3xl mb-6 text-foreground">More Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {secondaryFeatures.map((feature) => (
                 <Card key={feature.title} className="shadow-md hover:shadow-lg transition-shadow duration-300">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-base font-medium font-headline">{feature.title}</CardTitle>
                        <feature.icon className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground mb-4">{feature.description}</p>
                        <Link href={feature.href} passHref>
                           <Button variant="outline" size="sm" className="w-full">
                                Go to {feature.title.split(' ')[0]}
                           </Button>
                        </Link>
                    </CardContent>
                 </Card>
            ))}
        </div>
      </section>

    </div>
  );
}
