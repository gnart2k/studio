
"use client";

import React, { useContext, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings as SettingsIcon, User, Bell, Shield, Palette, Globe, BookUser, BookMarked } from 'lucide-react';
import { LanguageContext } from '@/components/layout/app-shell';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { 
    primaryLanguage, setPrimaryLanguage,
    secondaryLanguage, setSecondaryLanguage,
    targetLearningLanguage, setTargetLearningLanguage,
    availableLanguages 
  } = useContext(LanguageContext);
  const { toast } = useToast();

  const [userName, setUserName] = useState("User Name");
  const [userEmail, setUserEmail] = useState("user@example.com");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleSaveChanges = () => {
    // Placeholder for saving changes
    console.log("Settings saved:", { userName, userEmail, primaryLanguage, secondaryLanguage, targetLearningLanguage, notificationsEnabled, darkMode });
    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated.",
    });
  };

  const handleLanguageChange = (setter: Function) => (value: string) => {
    const language = availableLanguages.find(lang => lang.value === value);
    if (language) {
      setter(language);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <SettingsIcon className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl">Settings</CardTitle>
          </div>
          <CardDescription>
            Manage your account, preferences, and learning settings for LinguaLeap.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <User className="h-6 w-6 text-primary" />
            <CardTitle className="font-headline text-xl">Profile Settings</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="userName">Name</Label>
            <Input id="userName" value={userName} onChange={(e) => setUserName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="userEmail">Email</Label>
            <Input id="userEmail" type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {/* Language Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Globe className="h-6 w-6 text-primary" />
            <CardTitle className="font-headline text-xl">Language Settings</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="primaryLanguage">Primary Language (Native/Fluent)</Label>
            <Select value={primaryLanguage.value} onValueChange={handleLanguageChange(setPrimaryLanguage)}>
                <SelectTrigger id="primaryLanguage">
                    <SelectValue placeholder="Select primary language" />
                </SelectTrigger>
                <SelectContent>
                    {availableLanguages.map(lang => (
                    <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                    </SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
           <div>
            <Label htmlFor="secondaryLanguage">Secondary Language (Optional)</Label>
            <Select value={secondaryLanguage.value} onValueChange={handleLanguageChange(setSecondaryLanguage)}>
                <SelectTrigger id="secondaryLanguage">
                    <SelectValue placeholder="Select secondary language" />
                </SelectTrigger>
                <SelectContent>
                    {availableLanguages.map(lang => (
                    <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                    </SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
           <div>
            <Label htmlFor="targetLearningLanguage">Target Learning Language</Label>
            <Select value={targetLearningLanguage.value} onValueChange={handleLanguageChange(setTargetLearningLanguage)}>
                <SelectTrigger id="targetLearningLanguage">
                    <SelectValue placeholder="Select learning language" />
                </SelectTrigger>
                <SelectContent>
                    {availableLanguages.map(lang => (
                    <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                    </SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>


      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Bell className="h-6 w-6 text-primary" />
            <CardTitle className="font-headline text-xl">Notification Settings</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="notificationsEnabled" className="text-base">Enable Email Notifications</Label>
            <Switch
              id="notificationsEnabled"
              checked={notificationsEnabled}
              onCheckedChange={setNotificationsEnabled}
            />
          </div>
           <p className="text-sm text-muted-foreground">Receive updates, reminders, and learning tips.</p>
        </CardContent>
      </Card>
      
      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Palette className="h-6 w-6 text-primary" />
            <CardTitle className="font-headline text-xl">Appearance</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="darkMode" className="text-base">Dark Mode</Label>
            <Switch
              id="darkMode"
              checked={darkMode}
              onCheckedChange={(checked) => {
                  setDarkMode(checked);
                  if (checked) document.documentElement.classList.add('dark');
                  else document.documentElement.classList.remove('dark');
              }}
            />
          </div>
           <p className="text-sm text-muted-foreground">Toggle dark mode for a different visual experience (theme variables are set up).</p>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-primary" />
            <CardTitle className="font-headline text-xl">Security</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
            <Button variant="outline">Change Password</Button>
            <p className="text-sm text-muted-foreground">Manage your account security settings.</p>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSaveChanges} size="lg">Save Changes</Button>
      </div>
    </div>
  );
}
