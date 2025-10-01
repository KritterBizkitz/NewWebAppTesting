import React, { useState, useRef, useEffect } from 'react';
import { Book, Verse, Highlight } from '../types';
import { Icon } from './Icon';

interface BibleViewProps {
  allBookNames: string[];
  book: Book;
  activeChapter: number;
  setActiveBookName: (bookName: string) => void;
  setActiveChapter: (chapter: number) => void;
  highlights: Highlight[];
  onHighlight: (verses: Verse[]) => void;
  onCopyToNotes: (text: string) => void;
  onAskAI: (verses: Verse[]) => void;
  isUserLoggedIn: boolean;
}

const SelectionToolbar: React.FC<{
    position: { top: number, left: number };
    onHighlight: () => void;
    onCopyToNotes: () => void;
    onAskAI: () => void;
}> = ({ position, onHighlight, onCopyToNotes, onAskAI }) => {
    return (
        <div
            className="absolute z-30 bg-apostolic-blue-900 border border-apostolic-gold rounded-lg shadow-xl flex items-center space-x-1 p-1"
            style={{ top: position.top, left: position.left }}
        >
            <button onClick={onHighlight} className="p-2 rounded-md hover:bg-apostolic-blue-700" title="Highlight">
                <Icon path="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" className="w-5 h-5 text-apostolic-gold" />
            </button>
            <button onClick={onCopyToNotes} className="p-2 rounded-md hover:bg-apostolic-blue-700" title="Copy to Notes">
                <Icon path="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" className="w-5 h-5 text-apostolic-gold" />
            </button>
            <button onClick={onAskAI} className="p-2 rounded-md hover:bg-apostolic-blue-700" title="Ask AI Assistant">
                <Icon path="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM18 13.5l.51-1.833a5.25 5.25 0 00-4.042-4.044L12.633 7.5l-1.833.51a5.25 5.25 0 00-4.044 4.042L6 13.5l.833 1.833a5.25 5.25 0 004.044 4.044L13.5 20.25l1.833-.833a5.25 5.25 0 004.042-4.044L20.25 13.5H18z" className="w-5 h-5 text-apostolic-gold" />
            </button>
        </div>
    );
};

export const BibleView: React.FC<BibleViewProps> = ({ allBookNames, book, activeChapter, setActiveBookName, setActiveChapter, highlights, onHighlight, onCopyToNotes, onAskAI, isUserLoggedIn }) => {
    const [selection, setSelection] = useState<{ verses: Verse[], text: string } | null>(null);
    const [toolbarPos, setToolbarPos] = useState<{ top: number, left: number } | null>(null);
    const bibleViewRef = useRef<HTMLDivElement>(null);

    const chapterData = book.chapters.find(c => c.chapter === activeChapter);

    const isVerseHighlighted = (verse: number) => {
        return highlights.some(h => h.book === book.book && h.chapter === activeChapter && h.verse === verse);
    };

    const handleMouseUp = () => {
        if (!isUserLoggedIn) return;
        const currentSelection = window.getSelection();
        if (!currentSelection || currentSelection.isCollapsed || !bibleViewRef.current) {
            setSelection(null);
            setToolbarPos(null);
            return;
        }

        const selectedText = currentSelection.toString().trim();
        if (!selectedText) {
             setSelection(null);
             setToolbarPos(null);
            return;
        }

        const selectedVerses: Verse[] = [];
        chapterData?.verses.forEach(v => {
            const verseElement = document.getElementById(`verse-${book.book}-${activeChapter}-${v.verse}`);
            if (verseElement && currentSelection.containsNode(verseElement, true)) {
                selectedVerses.push(v);
            }
        });

        if (selectedVerses.length > 0) {
            setSelection({ verses: selectedVerses, text: selectedText });
            const range = currentSelection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            const containerRect = bibleViewRef.current.getBoundingClientRect();

            setToolbarPos({
                top: rect.top - containerRect.top - 45,
                left: rect.left - containerRect.left + rect.width / 2 - 60
            });
        } else {
             setSelection(null);
             setToolbarPos(null);
        }
    };
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (bibleViewRef.current && !bibleViewRef.current.contains(event.target as Node)) {
                setSelection(null);
                setToolbarPos(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleToolbarAction = (action: () => void) => {
        action();
        setSelection(null);
        setToolbarPos(null);
        window.getSelection()?.removeAllRanges();
    };


  return (
    <div className="flex-grow p-6 overflow-y-auto bg-apostolic-blue-900 font-serif" onMouseUp={handleMouseUp} ref={bibleViewRef}>
       <div className="max-w-4xl mx-auto relative">
         {toolbarPos && selection && (
            <SelectionToolbar
                position={toolbarPos}
                onHighlight={() => handleToolbarAction(() => onHighlight(selection.verses))}
                onCopyToNotes={() => handleToolbarAction(() => onCopyToNotes(`${book.book} ${activeChapter}:${selection.verses.map(v => v.verse).join(', ')}\n${selection.text}`))}
                onAskAI={() => handleToolbarAction(() => onAskAI(selection.verses))}
            />
         )}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <h2 className="text-4xl font-bold text-white">{book.book} {activeChapter}</h2>
             <div className="flex items-center space-x-2">
                <select 
                    value={book.book} 
                    onChange={e => setActiveBookName(e.target.value)}
                    className="bg-apostolic-blue-800 border border-apostolic-blue-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-apostolic-gold"
                >
                    {allBookNames.map(name => (
                        <option key={name} value={name}>{name}</option>
                    ))}
                </select>
                <button 
                    onClick={() => setActiveChapter(Math.max(1, activeChapter-1))}
                    disabled={activeChapter === 1}
                    className="p-2 rounded-full bg-apostolic-blue-800 hover:bg-apostolic-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Icon path="M15.75 19.5L8.25 12l7.5-7.5" className="w-5 h-5 text-white" />
                </button>
                <select 
                    value={activeChapter} 
                    onChange={e => setActiveChapter(parseInt(e.target.value))}
                    className="bg-apostolic-blue-800 border border-apostolic-blue-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-apostolic-gold"
                >
                    {book.chapters.map(c => (
                        <option key={c.chapter} value={c.chapter}>Chapter {c.chapter}</option>
                    ))}
                </select>
                <button 
                    onClick={() => setActiveChapter(Math.min(book.chapters.length, activeChapter+1))}
                    disabled={activeChapter === book.chapters.length}
                    className="p-2 rounded-full bg-apostolic-blue-800 hover:bg-apostolic-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Icon path="M8.25 4.5l7.5 7.5-7.5 7.5" className="w-5 h-5 text-white" />
                </button>
            </div>
        </div>
        
        <div className="text-lg leading-loose text-apostolic-blue-200 space-y-2">
            {chapterData ? chapterData.verses.map(v => (
                <p key={v.verse} id={`verse-${book.book}-${activeChapter}-${v.verse}`} className={` ${isVerseHighlighted(v.verse) ? 'bg-apostolic-gold/20' : ''}`}>
                    <sup className="font-sans font-bold text-apostolic-gold mr-2">{v.verse}</sup>
                    <span>{v.text}</span>
                </p>
            )) : <p>Chapter not found.</p>}
        </div>
      </div>
    </div>
  );
};