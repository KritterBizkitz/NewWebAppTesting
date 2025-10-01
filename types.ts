
export interface Verse {
  verse: number;
  text: string;
}

export interface Chapter {
  chapter: number;
  verses: Verse[];
}

export interface Book {
  book: string;
  chapters: Chapter[];
}

export interface Highlight {
  id: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface Note {
  id: string;
  content: string;
  createdAt: string;
}

export interface User {
  username: string;
  highlights: Highlight[];
  notes: Note[];
}

export interface Commentary {
  book: string;
  chapter: number;
  comment: string;
}

export interface DictionaryEntry {
  word: string;
  type: 'greek' | 'hebrew';
  definition: string;
  strongs: string;
}

export interface StudyResource {
  id: string;
  title: string;
  author: string;
  description: string;
  content: string; // In a real app, this would be a file path
  category: 'bible-study' | 'sermon';
}

export interface ReadingPlanDay {
  day: number;
  reading: string;
  completed: boolean;
}

export interface ReadingPlan {
  id: string;
  title: string;
  duration: number;
  days: ReadingPlanDay[];
}