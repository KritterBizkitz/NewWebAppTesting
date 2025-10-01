import React, { useState, useCallback, useEffect } from 'react';
import { BIBLE_BOOKS, COMMENTARY_DATA, STUDY_RESOURCES, READING_PLANS } from './constants';
import { useUser } from './hooks/useUser';
import { BibleView } from './components/BibleView';
import { SideView } from './components/SideView';
import { NavBar } from './components/NavBar';
import { LoginModal } from './components/LoginModal';
import { Book, Verse, StudyResource, ReadingPlan, Chapter } from './types';

const StudiesView: React.FC<{ resources: StudyResource[] }> = ({ resources }) => {
    const bibleStudies = resources.filter(r => r.category === 'bible-study');
    // FIX: This comparison was unintentional because of a typo. It should be 'sermon'.
    const sermonNotes = resources.filter(r => r.category === 'sermon');

    const ResourceCard: React.FC<{ resource: StudyResource }> = ({ resource }) => (
        <div className="bg-apostolic-blue-800 rounded-lg shadow-lg aspect-square flex flex-col items-center justify-center p-4 text-center cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-[0_0_15px_rgba(212,175,55,0.7)]">
            <h3 className="text-lg font-bold text-apostolic-gold">{resource.title}</h3>
            <p className="text-sm text-apostolic-blue-200 mt-2">by {resource.author}</p>
        </div>
    );

    return (
        <div className="p-8 text-white max-w-7xl mx-auto w-full overflow-y-auto">
            <h1 className="text-4xl font-bold mb-8 text-center text-apostolic-gold">Study Resources</h1>
            
            <div className="space-y-12">
                <section>
                    <h2 className="text-3xl font-semibold text-white mb-6 border-b-2 border-apostolic-gold pb-2">Bible Study Notes</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                        {bibleStudies.map(res => <ResourceCard key={res.id} resource={res} />)}
                    </div>
                    {bibleStudies.length === 0 && <p className="text-apostolic-blue-200">No Bible studies available at the moment.</p>}
                </section>
                
                <section>
                    <h2 className="text-3xl font-semibold text-white mb-6 border-b-2 border-apostolic-gold pb-2">Sermon Notes</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                        {sermonNotes.map(res => <ResourceCard key={res.id} resource={res} />)}
                    </div>
                    {sermonNotes.length === 0 && <p className="text-apostolic-blue-200">No sermon notes available at the moment.</p>}
                </section>
            </div>
        </div>
    );
};

const ReadingPlanView: React.FC<{ plans: ReadingPlan[] }> = ({ plans }) => (
    <div className="p-8 text-white max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-6 text-apostolic-gold">Reading Plans</h1>
        <div className="space-y-6">
            {plans.map(plan => (
                <div key={plan.id} className="bg-apostolic-blue-800 p-6 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-semibold text-apostolic-gold mb-2">{plan.title}</h2>
                    <p className="text-apostolic-blue-200 mb-4">{plan.duration} days</p>
                    <button className="bg-apostolic-gold text-apostolic-blue-900 font-bold py-2 px-4 rounded hover:opacity-90">
                        Start Plan
                    </button>
                </div>
            ))}
        </div>
    </div>
);


const App: React.FC = () => {
  const { user, login, logout, addHighlight, addNote, updateNote, deleteNote } = useUser();
  
  const [activeBookName, setActiveBookName] = useState<string>(BIBLE_BOOKS[0]);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [isLoadingBook, setIsLoadingBook] = useState(true);

  const [activeChapter, setActiveChapter] = useState(1);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [aiContext, setAiContext] = useState<Verse[] | null>(null);
  const [currentView, setCurrentView] = useState<'bible' | 'studies' | 'plan'>('bible');

  useEffect(() => {
    const fetchBook = async () => {
      setIsLoadingBook(true);
      setActiveBook(null);
      try {
        const fileName = activeBookName.toLowerCase().replace(/\s+/g, '-');
        const response = await fetch(`/data/bible/${fileName}.json`);
        if (!response.ok) {
            throw new Error(`Could not fetch ${fileName}.json`);
        }
        const rawData = await response.json();

        // Transform the user-provided format: { "Book Name": { "1": { "1": "text..." } } }
        // into the app's expected format.
        const bookNameFromFile = Object.keys(rawData)[0];
        const chaptersData = rawData[bookNameFromFile];

        if (!chaptersData) {
            throw new Error(`Invalid JSON structure in ${fileName}.json. Expected a root key with the book name.`);
        }

        const transformedChapters: Chapter[] = Object.entries(chaptersData)
          .map(([chapterNumStr, versesData]) => {
            const chapterNumber = parseInt(chapterNumStr, 10);
            const verses: Verse[] = Object.entries(versesData as object).map(([verseNumStr, verseText]) => ({
              verse: parseInt(verseNumStr, 10),
              text: verseText as string,
            }));
            verses.sort((a, b) => a.verse - b.verse); // Sort verses numerically
            return {
              chapter: chapterNumber,
              verses: verses,
            };
        });

        transformedChapters.sort((a, b) => a.chapter - b.chapter); // Sort chapters numerically

        const transformedBook: Book = {
          book: bookNameFromFile,
          chapters: transformedChapters,
        };
        
        setActiveBook(transformedBook);
        
      } catch (error) {
        console.error("Failed to load or parse book data:", error);
        setActiveBook(null);
      } finally {
        setIsLoadingBook(false);
      }
    };

    fetchBook();
  }, [activeBookName]);

  const handleBookChange = (bookName: string) => {
    setActiveBookName(bookName);
    setActiveChapter(1);
  };

  const handleHighlight = useCallback((verses: Verse[]) => {
    if (!user || !activeBook) {
        alert("Please log in to save highlights.");
        return;
    }
    verses.forEach(v => {
        addHighlight({ book: activeBook.book, chapter: activeChapter, verse: v.verse, text: v.text });
    });
  }, [user, addHighlight, activeBook, activeChapter]);

  const handleCopyToNotes = useCallback((text: string) => {
    if (!user) {
        alert("Please log in to save notes.");
        return;
    }
    const newNoteContent = `> ${text}\n\n`;
    addNote(newNoteContent);
    alert("Copied to your notes!");
  }, [user, addNote]);

  const handleAskAI = useCallback((verses: Verse[]) => {
     if (!user) {
        alert("Please log in to use the AI assistant.");
        return;
    }
    setAiContext(verses);
  },[user]);

  const handleLogin = (username: string) => {
    login(username);
    setLoginModalOpen(false);
  };
  
  const renderMainView = () => {
    switch(currentView) {
        case 'bible':
            return (
                <div className="flex-grow flex overflow-hidden">
                    <div className="flex-grow flex flex-col relative">
                      {isLoadingBook ? (
                         <div className="absolute inset-0 flex items-center justify-center bg-apostolic-blue-900 z-10">
                           <p className="text-white text-xl animate-pulse">Loading {activeBookName}...</p>
                         </div>
                      ) : activeBook ? (
                         <BibleView
                             allBookNames={BIBLE_BOOKS}
                             book={activeBook}
                             activeChapter={activeChapter}
                             setActiveBookName={handleBookChange}
                             setActiveChapter={setActiveChapter}
                             highlights={user?.highlights || []}
                             onHighlight={handleHighlight}
                             onCopyToNotes={handleCopyToNotes}
                             onAskAI={handleAskAI}
                             isUserLoggedIn={!!user}
                         />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-apostolic-blue-900 z-10">
                           <p className="text-red-400 text-xl text-center p-4">Failed to load {activeBookName}.<br/>Please ensure the file exists and is correctly formatted at /public/data/bible/{activeBookName.toLowerCase().replace(/\s+/g, '-')}.json</p>
                         </div>
                      )}
                    </div>
                    <SideView
                        user={user}
                        activeBook={activeBookName}
                        activeChapter={activeChapter}
                        commentaries={COMMENTARY_DATA}
                        notes={user?.notes || []}
                        onAddNote={addNote}
                        onUpdateNote={updateNote}
                        onDeleteNote={deleteNote}
                        aiContext={aiContext}
                        clearAiContext={() => setAiContext(null)}
                    />
                </div>
            );
        case 'studies':
            return <StudiesView resources={STUDY_RESOURCES} />;
        case 'plan':
            return <ReadingPlanView plans={READING_PLANS} />;
        default:
            return null;
    }
  };


  return (
    <div className="h-screen w-screen bg-apostolic-blue-900 font-sans flex flex-col">
      <NavBar 
        user={user} 
        onLoginClick={() => setLoginModalOpen(true)} 
        onLogout={logout} 
        onNavigate={setCurrentView}
        currentView={currentView}
      />
      
      {isLoginModalOpen && <LoginModal onLogin={handleLogin} onClose={() => setLoginModalOpen(false)} />}
      
      <div className="flex-grow overflow-hidden flex">
        {renderMainView()}
      </div>
    </div>
  );
};

export default App;
