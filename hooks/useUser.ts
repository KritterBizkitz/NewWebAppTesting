
import { useState, useEffect, useCallback } from 'react';
import { User, Highlight, Note } from '../types';

const USER_STORAGE_KEY = 'apostolic-bible-user';

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to load user from localStorage", error);
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const login = useCallback((username: string) => {
    // In a real app, this would be an API call.
    // Here we check if the user exists, otherwise create a new one.
    let storedUser = localStorage.getItem(USER_STORAGE_KEY);
    let userData: User;
    if (storedUser) {
        userData = JSON.parse(storedUser);
        if (userData.username.toLowerCase() !== username.toLowerCase()) {
            // New user logging in, create new profile
            userData = { username, highlights: [], notes: [] };
        }
    } else {
        userData = { username, highlights: [], notes: [] };
    }
    
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    // We don't remove from storage so they can log back in
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
  }, []);

  const addHighlight = useCallback((highlight: Omit<Highlight, 'id'>) => {
    if (!user) return;
    const newHighlight: Highlight = { ...highlight, id: new Date().toISOString() };
    const updatedUser = { ...user, highlights: [...user.highlights, newHighlight] };
    updateUser(updatedUser);
  }, [user, updateUser]);
  
  const removeHighlight = useCallback((highlightId: string) => {
    if(!user) return;
    const updatedUser = {...user, highlights: user.highlights.filter(h => h.id !== highlightId)};
    updateUser(updatedUser);
  }, [user, updateUser]);

  const addNote = useCallback((content: string) => {
    if (!user) return;
    const newNote: Note = { content, id: new Date().toISOString(), createdAt: new Date().toISOString() };
    const updatedUser = { ...user, notes: [newNote, ...user.notes] };
    updateUser(updatedUser);
  }, [user, updateUser]);

  const updateNote = useCallback((noteId: string, content: string) => {
    if (!user) return;
    const updatedNotes = user.notes.map(n => n.id === noteId ? { ...n, content } : n);
    const updatedUser = { ...user, notes: updatedNotes };
    updateUser(updatedUser);
  }, [user, updateUser]);
  
  const deleteNote = useCallback((noteId: string) => {
    if (!user) return;
    const updatedNotes = user.notes.filter(n => n.id !== noteId);
    const updatedUser = { ...user, notes: updatedNotes };
    updateUser(updatedUser);
  }, [user, updateUser]);

  return { user, login, logout, addHighlight, removeHighlight, addNote, updateNote, deleteNote };
};
