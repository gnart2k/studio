
"use client";

import React, { useContext, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart3, Zap, CheckCircle, Target, TrendingUp, Activity } from 'lucide-react';
import { LanguageContext } from '@/components/layout/app-shell';
import { Progress } from "@/components/ui/progress";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Pie, PieChart, Cell } from "recharts"


const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
]

const chartConfig = {
  desktop: {
    label: "Words Learned",
    color: "hsl(var(--primary))",
  },
  mobile: {
    label: "Exercises Completed",
    color: "hsl(var(--accent))",
  },
} satisfies import('@/components/ui/chart').ChartConfig;

const pieChartData = [
    { name: 'Vocabulary', value: 400, fill: 'hsl(var(--chart-1))' },
    { name: 'Reading', value: 300, fill: 'hsl(var(--chart-2))'  },
    { name: 'Writing', value: 300, fill: 'hsl(var(--chart-3))'  },
    { name: 'Listening', value: 200, fill: 'hsl(var(--chart-4))'  },
];


export default function ProgressPage() {
  const { targetLearningLanguage } = useContext(LanguageContext);
  const [overallProgress, setOverallProgress] = useState(0);
  const [activityStreak, setActivityStreak] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
        // Simulate fetching progress data
        const randomProgress = Math.floor(Math.random() * 71) + 30; // Random progress between 30 and 100
        setOverallProgress(randomProgress);
        const randomStreak = Math.floor(Math.random() * 30); // Random streak up to 30 days
        setActivityStreak(randomStreak);
    }
  }, [targetLearningLanguage, isMounted]);

  if (!isMounted) {
    return null; // Or a loading spinner
  }

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-primary" />
            <CardTitle className="font-headline text-3xl">Your Progress</CardTitle>
          </div>
          <CardDescription>
            Track your learning journey in <span className="font-semibold">{targetLearningLanguage.label}</span>. Keep up the great work!
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{overallProgress}%</div>
                    <p className="text-xs text-muted-foreground">
                    Towards fluency
                    </p>
                    <Progress value={overallProgress} className="mt-2 h-3" />
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Words Mastered</CardTitle>
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">1,234</div>
                    <p className="text-xs text-muted-foreground">
                    +50 from last week
                    </p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Activity Streak</CardTitle>
                    <Zap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{activityStreak} days</div>
                    <p className="text-xs text-muted-foreground">
                    Current learning streak
                    </p>
                </CardContent>
            </Card>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-md">
            <CardHeader>
                <CardTitle className="font-headline">Monthly Activity</CardTitle>
                <CardDescription>Words learned vs exercises completed.</CardDescription>
            </CardHeader>
            <CardContent>
                 <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <BarChart accessibilityLayer data={chartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                        dataKey="month"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                        // @ts-ignore
                        tickFormatter={(value) => value.slice(0, 3)}
                        />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <ChartLegend content={<ChartLegendContent />} />
                        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
                        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
        <Card className="shadow-md">
            <CardHeader>
                <CardTitle className="font-headline">Focus Areas</CardTitle>
                <CardDescription>Time spent on different learning activities.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
                 <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <PieChart>
                        <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                        <Pie data={pieChartData} dataKey="value" nameKey="name" cy="50%" outerRadius={100}>
                             {pieChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Pie>
                        <ChartLegend content={<ChartLegendContent nameKey="name" />} className="[&_.recharts-legend-item]:w-max" />
                    </PieChart>
                </ChartContainer>
            </CardContent>
        </Card>
      </div>

      <Card className="shadow-md">
        <CardHeader>
            <div className="flex items-center gap-3">
                <Target className="h-6 w-6 text-primary" />
                <CardTitle className="font-headline text-2xl">Goals & Achievements</CardTitle>
            </div>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground">Set personal learning goals and unlock achievements as you progress.</p>
            <p className="mt-4 text-center text-lg">This section is under construction. Check back soon!</p>
            {/* Placeholder for goals and achievements UI */}
        </CardContent>
      </Card>
    </div>
  );
}
