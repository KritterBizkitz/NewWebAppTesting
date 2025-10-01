
import React, { useState, useEffect } from 'react';
import { Note, Commentary, DictionaryEntry, User, Verse } from '../types';
import { DICTIONARY_DATA } from '../constants';
import { askBibleQuestion, getWordDefinition } from '../services/geminiService';

type SideViewTab = 'notes' | 'commentary' | 'dictionary' | 'ai';

interface SideViewProps {
  user: User | null;
  activeBook: string;
  activeChapter: number;
  commentaries: Commentary[];
  notes: Note[];
  aiContext: Verse[] | null;
  clearAiContext: () => void;
  onAddNote: (content: string) => void;
  onUpdateNote: (id: string, content: string) => void;
  onDeleteNote: (id: string) => void;
}

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button onClick={onClick} className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${active ? 'border-apostolic-gold text-apostolic-gold' : 'border-transparent text-apostolic-blue-200 hover:text-white'}`}>
        {children}
    </button>
);

const NotesPanel: React.FC<{
    notes: Note[];
    onAddNote: (content: string) => void;
    onUpdateNote: (id: string, content: string) => void;
    onDeleteNote: (id: string) => void;
}> = ({ notes, onAddNote, onUpdateNote, onDeleteNote }) => {
    const [newNote, setNewNote] = useState('');

    const handleAddNote = () => {
        if(newNote.trim()) {
            onAddNote(newNote);
            setNewNote('');
        }
    }
    
    return (
        <div className="p-4 space-y-4">
            <h3 className="text-xl font-bold text-white mb-2">My Notes</h3>
            <textarea
                value={newNote}
                onChange={e => setNewNote(e.target.value)}
                placeholder="Start writing a new note..."
                className="w-full h-32 p-2 bg-apostolic-blue-900 border border-apostolic-blue-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-apostolic-gold"
            ></textarea>
            <button onClick={handleAddNote} className="w-full bg-apostolic-gold text-apostolic-blue-900 font-bold py-2 px-4 rounded hover:opacity-90">
                Add Note
            </button>
            <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto">
                {notes.map(note => (
                    <div key={note.id} className="bg-apostolic-blue-900 p-3 rounded-md">
                        <textarea 
                            value={note.content} 
                            onChange={(e) => onUpdateNote(note.id, e.target.value)}
                            className="w-full bg-transparent text-white focus:outline-none resize-none"
                        />
                         <div className="flex justify-end mt-2">
                             <button onClick={() => onDeleteNote(note.id)} className="text-red-500 hover:text-red-400 text-xs">Delete</button>
                         </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const CommentaryPanel: React.FC<{ commentary?: Commentary }> = ({ commentary }) => (
    <div className="p-4">
        <h3 className="text-xl font-bold text-white mb-2">Commentary</h3>
        {commentary ? (
            <p className="text-apostolic-blue-200 whitespace-pre-wrap">{commentary.comment}</p>
        ) : (
            <p className="text-apostolic-blue-200">No commentary available for this chapter.</p>
        )}
    </div>
);

const DictionaryPanel: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [result, setResult] = useState<DictionaryEntry | null>(null);
    const [aiResult, setAiResult] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        const localResult = DICTIONARY_DATA.find(entry => entry.word.toLowerCase() === searchTerm.toLowerCase());
        setResult(localResult || null);
        
        if (!localResult && searchTerm.trim()) {
            setIsLoading(true);
            setAiResult('');
            const definition = await getWordDefinition(searchTerm.trim());
            setAiResult(definition);
            setIsLoading(false);
        } else {
            setAiResult('');
        }
    };

    return (
        <div className="p-4">
            <h3 className="text-xl font-bold text-white mb-2">Greek/Hebrew Dictionary</h3>
            <form onSubmit={handleSearch} className="flex space-x-2 mb-4">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="e.g., Logos, Bara"
                    className="flex-grow p-2 bg-apostolic-blue-900 border border-apostolic-blue-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-apostolic-gold"
                />
                <button type="submit" className="bg-apostolic-gold text-apostolic-blue-900 font-bold py-2 px-4 rounded hover:opacity-90">Search</button>
            </form>
            {result && (
                <div className="bg-apostolic-blue-900 p-3 rounded-md">
                    <h4 className="font-bold text-lg text-apostolic-gold">{result.word} ({result.type})</h4>
                    <p className="font-mono text-sm text-gray-400">{result.strongs}</p>
                    <p className="mt-2 text-white">{result.definition}</p>
                </div>
            )}
            {isLoading && <p className="text-center p-4">Searching with AI...</p>}
            {aiResult && (
                 <div className="bg-apostolic-blue-900 p-3 rounded-md mt-2">
                    <p className="text-white whitespace-pre-wrap">{aiResult}</p>
                 </div>
            )}
        </div>
    );
};

const AIAssistantPanel: React.FC<{ context: Verse[] | null; clearAiContext: () => void; }> = ({ context, clearAiContext }) => {
    const [conversation, setConversation] = useState<{ role: 'user' | 'model', text: string }[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    useEffect(() => {
        if (context) {
            setInput(`Tell me more about ${context.map(v => v.verse).join(', ')}...`);
        }
    }, [context]);

    const handleAsk = async () => {
        if (!input.trim() || isLoading) return;
        
        const userMessage = { role: 'user' as const, text: input };
        setConversation(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const response = await askBibleQuestion(input, context || undefined);
        clearAiContext();

        const modelMessage = { role: 'model' as const, text: response };
        setConversation(prev => [...prev, modelMessage]);
        setIsLoading(false);
    };

    return (
        <div className="p-4 flex flex-col h-full">
            <h3 className="text-xl font-bold text-white mb-2">AI Study Assistant</h3>
            <div className="flex-grow overflow-y-auto mb-4 space-y-4 pr-2">
                {conversation.map((msg, i) => (
                    <div key={i} className={`p-3 rounded-lg ${msg.role === 'user' ? 'bg-apostolic-blue-700 ml-auto' : 'bg-apostolic-blue-900'} max-w-[90%]`}>
                        <p className="text-white whitespace-pre-wrap">{msg.text}</p>
                    </div>
                ))}
                {isLoading && <div className="p-3 rounded-lg bg-apostolic-blue-900"><p className="text-white animate-pulse">Assistant is thinking...</p></div>}
            </div>
            {context && (
                 <div className="bg-apostolic-gold/10 border border-apostolic-gold/50 text-apostolic-gold p-2 rounded-md mb-2 text-sm">
                    Context: Verses {context.map(v=>v.verse).join(', ')} selected. <button onClick={clearAiContext} className="font-bold underline ml-2">Clear</button>
                </div>
            )}
            <div className="flex space-x-2">
                <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && handleAsk()}
                    placeholder="Ask a question..."
                    className="flex-grow p-2 bg-apostolic-blue-900 border border-apostolic-blue-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-apostolic-gold"
                />
                <button onClick={handleAsk} disabled={isLoading} className="bg-apostolic-gold text-apostolic-blue-900 font-bold py-2 px-4 rounded hover:opacity-90 disabled:opacity-50">
                    Ask
                </button>
            </div>
        </div>
    );
};


export const SideView: React.FC<SideViewProps> = (props) => {
  const [activeTab, setActiveTab] = useState<SideViewTab>('notes');
  
  const commentary = props.commentaries.find(c => c.book === props.activeBook && c.chapter === props.activeChapter);
  
  useEffect(() => {
    if (props.aiContext) {
        setActiveTab('ai');
    }
  }, [props.aiContext]);

  const renderContent = () => {
    if (!props.user) {
        return <div className="p-8 text-center text-apostolic-blue-200">Please log in to use the study tools.</div>
    }

    switch (activeTab) {
      case 'notes':
        return <NotesPanel notes={props.notes} onAddNote={props.onAddNote} onUpdateNote={props.onUpdateNote} onDeleteNote={props.onDeleteNote} />;
      case 'commentary':
        return <CommentaryPanel commentary={commentary} />;
      case 'dictionary':
        return <DictionaryPanel />;
      case 'ai':
          return <AIAssistantPanel context={props.aiContext} clearAiContext={props.clearAiContext}/>;
      default:
        return null;
    }
  };

  return (
    <div className="w-full lg:w-96 xl:w-[450px] bg-apostolic-blue-800 flex-shrink-0 flex flex-col border-l-2 border-apostolic-blue-900">
      <div className="flex border-b border-apostolic-blue-700">
        <TabButton active={activeTab === 'notes'} onClick={() => setActiveTab('notes')}>Notes</TabButton>
        <TabButton active={activeTab === 'commentary'} onClick={() => setActiveTab('commentary')}>Commentary</TabButton>
        <TabButton active={activeTab === 'dictionary'} onClick={() => setActiveTab('dictionary')}>Dictionary</TabButton>
        <TabButton active={activeTab === 'ai'} onClick={() => setActiveTab('ai')}>AI Assistant</TabButton>
      </div>
      <div className="flex-grow overflow-y-auto">
        {renderContent()}
      </div>
    </div>
  );
};
