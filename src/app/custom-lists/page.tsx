
"use client";

import React, { useState, useContext } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusSquare, Trash2, ListChecks, FilePlus, Search } from 'lucide-react';
import { LanguageContext } from '@/components/layout/app-shell';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { ScrollArea } from '@/components/ui/scroll-area';
import TextWithTranslation from '@/components/shared/text-with-translation';

interface VocabularyItem {
  id: string;
  word: string;
  definition: string;
  example?: string;
}

interface CustomList {
  id: string;
  name: string;
  description?: string;
  words: VocabularyItem[];
}

export default function CustomListsPage() {
  const { targetLearningLanguage } = useContext(LanguageContext);
  const [lists, setLists] = useState<CustomList[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [newListName, setNewListName] = useState('');
  const [newListDescription, setNewListDescription] = useState('');
  const [newWord, setNewWord] = useState('');
  const [newDefinition, setNewDefinition] = useState('');
  const [newExample, setNewExample] = useState('');

  const handleCreateList = () => {
    if (!newListName.trim()) return;
    const newList: CustomList = {
      id: Date.now().toString(),
      name: newListName,
      description: newListDescription,
      words: [],
    };
    setLists([...lists, newList]);
    setNewListName('');
    setNewListDescription('');
  };

  const handleDeleteList = (listId: string) => {
    setLists(lists.filter(list => list.id !== listId));
  };

  const handleAddWordToList = (listId: string) => {
    if(!newWord.trim() || !newDefinition.trim()) return;
    const updatedLists = lists.map(list => {
      if (list.id === listId) {
        return {
          ...list,
          words: [...list.words, { id: Date.now().toString(), word: newWord, definition: newDefinition, example: newExample }]
        };
      }
      return list;
    });
    setLists(updatedLists);
    setNewWord('');
    setNewDefinition('');
    setNewExample('');
  };

  const handleDeleteWord = (listId: string, wordId: string) => {
     const updatedLists = lists.map(list => {
      if (list.id === listId) {
        return {
          ...list,
          words: list.words.filter(word => word.id !== wordId)
        };
      }
      return list;
    });
    setLists(updatedLists);
  }

  const filteredLists = lists.filter(list =>
    list.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <PlusSquare className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl">Custom Vocabulary Lists</CardTitle>
          </div>
          <CardDescription>
            Create and manage your personalized vocabulary lists for <span className="font-semibold">{targetLearningLanguage.label}</span>. Highlight text to translate.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Dialog>
                <DialogTrigger asChild>
                    <Button><FilePlus className="mr-2 h-4 w-4" />Create New List</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                    <DialogTitle className="font-headline">Create New Vocabulary List</DialogTitle>
                    <DialogDescription>
                        Enter a name and optional description for your new list.
                    </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="listName" className="text-right">Name</Label>
                        <Input id="listName" value={newListName} onChange={(e) => setNewListName(e.target.value)} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="listDescription" className="text-right">Description</Label>
                        <Input id="listDescription" value={newListDescription} onChange={(e) => setNewListDescription(e.target.value)} className="col-span-3" />
                    </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="submit" onClick={handleCreateList}>Create List</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div className="mt-6 relative">
                <Input 
                    type="text"
                    placeholder="Search lists..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
        </CardContent>
      </Card>

      {filteredLists.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredLists.map(list => (
            <Card key={list.id} className="shadow-md flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="font-headline text-xl">{list.name}</CardTitle>
                        {list.description && <CardDescription>{list.description}</CardDescription>}
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteList(list.id)} aria-label="Delete list">
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                </div>
                 <p className="text-sm text-muted-foreground">{list.words.length} word(s)</p>
              </CardHeader>
              <CardContent className="flex-grow">
                <ScrollArea className="h-40 pr-3">
                    {list.words.length > 0 ? (
                    <ul className="space-y-2">
                        {list.words.map(word => (
                        <li key={word.id} className="text-sm p-2 bg-muted/30 rounded-md">
                            <div className="flex justify-between items-start">
                                <div className="flex-grow">
                                    <TextWithTranslation textContent={`${word.word}:`} textDisplayClassName="font-semibold mr-1" />
                                    <TextWithTranslation textContent={word.definition} />
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteWord(list.id, word.id)} aria-label="Delete word" className="ml-2 shrink-0">
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </div>
                            {word.example && (
                                <TextWithTranslation 
                                    textContent={word.example} 
                                    textDisplayClassName="block text-xs text-muted-foreground pl-2 italic mt-1"
                                    wrapperClassName="mt-1"
                                />
                            )}
                        </li>
                        ))}
                    </ul>
                    ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">This list is empty. Add some words!</p>
                    )}
                </ScrollArea>
              </CardContent>
              <CardFooter>
                 <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="w-full"><PlusSquare className="mr-2 h-4 w-4" />Add Word</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="font-headline">Add Word to "{list.name}"</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-3 py-4">
                            <div>
                                <Label htmlFor="newWord">Word</Label>
                                <Input id="newWord" value={newWord} onChange={e => setNewWord(e.target.value)} />
                            </div>
                             <div>
                                <Label htmlFor="newDefinition">Definition</Label>
                                <Input id="newDefinition" value={newDefinition} onChange={e => setNewDefinition(e.target.value)} />
                            </div>
                             <div>
                                <Label htmlFor="newExample">Example (Optional)</Label>
                                <Input id="newExample" value={newExample} onChange={e => setNewExample(e.target.value)} />
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button onClick={() => handleAddWordToList(list.id)}>Add Word</Button>
                            </DialogClose>
                        </DialogFooter>
                    </DialogContent>
                 </Dialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="shadow-md">
            <CardContent className="text-center py-10">
            <ListChecks className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium">No custom lists found.</p>
            <p className="text-muted-foreground">
                {searchTerm ? "Try a different search term or " : ""}
                Create your first vocabulary list to get started!
            </p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
