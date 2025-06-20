
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import LanguageSelector from '@/components/language-selector';
import MainNav from './main-nav';
import { Button } from '@/components/ui/button';
import { Languages, LogOut, UserCircle, BookUser, BookMarked, Globe } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from '@/components/ui/label';


// Define available languages for the selector
const availableLanguages = [
  { value: 'en', label: 'English', Icon: () => <span className="fi fi-gb fis"></span> },
  { value: 'es', label: 'Spanish', Icon: () => <span className="fi fi-es fis"></span> },
  { value: 'fr', label: 'French', Icon: () => <span className="fi fi-fr fis"></span> },
  { value: 'de', label: 'German', Icon: () => <span className="fi fi-de fis"></span> },
  { value: 'ja', label: 'Japanese', Icon: () => <span className="fi fi-jp fis"></span> },
  { value: 'ko', label: 'Korean', Icon: () => <span className="fi fi-kr fis"></span> },
  { value: 'it', label: 'Italian', Icon: () => <span className="fi fi-it fis"></span> },
  { value: 'pt', label: 'Portuguese', Icon: () => <span className="fi fi-pt fis"></span> },
];


export type Language = {
  value: string;
  label: string;
  Icon?: React.ElementType;
};

export const LanguageContext = React.createContext<{
  primaryLanguage: Language;
  setPrimaryLanguage: React.Dispatch<React.SetStateAction<Language>>;
  secondaryLanguage: Language;
  setSecondaryLanguage: React.Dispatch<React.SetStateAction<Language>>;
  targetLearningLanguage: Language;
  setTargetLearningLanguage: React.Dispatch<React.SetStateAction<Language>>;
  availableLanguages: Language[];
}>({
  primaryLanguage: availableLanguages[0],
  setPrimaryLanguage: () => {},
  secondaryLanguage: availableLanguages[0],
  setSecondaryLanguage: () => {},
  targetLearningLanguage: availableLanguages[0],
  setTargetLearningLanguage: () => {},
  availableLanguages,
});


export default function AppShell({ children }: { children: React.ReactNode }) {
  const [primaryLanguage, setPrimaryLanguage] = useState<Language>(availableLanguages[0]);
  const [secondaryLanguage, setSecondaryLanguage] = useState<Language>(availableLanguages.length > 1 ? availableLanguages[1] : availableLanguages[0]);
  const [targetLearningLanguage, setTargetLearningLanguage] = useState<Language>(availableLanguages[0]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Load flag icons CSS dynamically
    const link = document.createElement('link');
    link.href = 'https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.0.0/css/flag-icons.min.css';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  if (!isMounted) {
    // Prevent hydration mismatch by rendering nothing or a loader on the server
    return null;
  }

  return (
    <LanguageContext.Provider value={{
        primaryLanguage, setPrimaryLanguage,
        secondaryLanguage, setSecondaryLanguage,
        targetLearningLanguage, setTargetLearningLanguage,
        availableLanguages
      }}>
      <SidebarProvider defaultOpen={true}>
        <Sidebar variant="sidebar" collapsible="icon" className="border-r">
          <SidebarHeader className="p-4">
            <Link href="/" className="flex items-center gap-2 text-sidebar-foreground hover:text-sidebar-accent-foreground transition-colors">
              <Languages className="h-8 w-8 text-primary" />
              <h1 className="font-headline text-2xl font-semibold">LinguaLeap</h1>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <MainNav />
          </SidebarContent>
          <SidebarFooter className="p-4">
            <Button variant="ghost" className="w-full justify-start gap-2">
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </Button>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="sticky top-0 z-30 flex h-auto min-h-16 items-center justify-between border-b bg-background/80 px-4 py-2 backdrop-blur-md sm:px-6 flex-wrap">
            <SidebarTrigger className="md:hidden mr-3" />
            <div className="flex items-center gap-4 ml-auto flex-wrap justify-end">
              <div className="flex items-center gap-1">
                <Label htmlFor="primary-lang-selector" className="text-xs text-muted-foreground whitespace-nowrap">Primary:</Label>
                <LanguageSelector
                  selectedLanguage={primaryLanguage}
                  onLanguageChange={setPrimaryLanguage}
                  availableLanguages={availableLanguages}
                />
              </div>
              <div className="flex items-center gap-1">
                <Label htmlFor="secondary-lang-selector" className="text-xs text-muted-foreground whitespace-nowrap">Secondary:</Label>
                <LanguageSelector
                  selectedLanguage={secondaryLanguage}
                  onLanguageChange={setSecondaryLanguage}
                  availableLanguages={availableLanguages}
                />
              </div>
              <div className="flex items-center gap-1">
                <Label htmlFor="target-lang-selector" className="text-xs text-muted-foreground whitespace-nowrap">Learning:</Label>
                <LanguageSelector
                  selectedLanguage={targetLearningLanguage}
                  onLanguageChange={setTargetLearningLanguage}
                  availableLanguages={availableLanguages}
                />
              </div>
              <UserMenu />
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6 md:p-8 bg-background">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </LanguageContext.Provider>
  );
}

function UserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src="https://placehold.co/100x100.png" alt="User Avatar" data-ai-hint="person avatar" />
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">User Name</p>
            <p className="text-xs leading-none text-muted-foreground">
              user@example.com
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <UserCircle className="mr-2 h-4 w-4" />
          <span>Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
