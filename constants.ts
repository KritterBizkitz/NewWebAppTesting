import { Book, Commentary, DictionaryEntry, StudyResource, ReadingPlan } from './types';

export const BIBLE_BOOKS: string[] = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy",
  "Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel", "1 Kings", "2 Kings",
  "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah", "Esther", "Job",
  "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon", "Isaiah",
  "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai",
  "Zechariah", "Malachi", "Matthew", "Mark", "Luke", "John", "Acts",
  "Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians",
  "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians",
  "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James",
  "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation"
];

export const COMMENTARY_DATA: Commentary[] = [
  {
    book: "Genesis",
    chapter: 1,
    comment: "Genesis 1 outlines the majestic, orderly creation of the universe by God's spoken word. It establishes God's absolute sovereignty and the inherent goodness of His creation. The repetition of 'And God said' emphasizes divine authority, while the formula 'the evening and the morning' structures the creative week, culminating in the Sabbath rest."
  },
   {
    book: "John",
    chapter: 1,
    comment: "John 1 introduces Jesus Christ as the eternal Word (Logos), who is fully God and the agent of creation. This chapter establishes His divinity and pre-existence, contrasting Him with John the Baptist, who was merely a witness. The phrase 'the Word was God' is a cornerstone of Christology, affirming Jesus' identity within the Godhead."
  }
];

export const DICTIONARY_DATA: DictionaryEntry[] = [
  { word: "Logos", type: "greek", strongs: "G3056", definition: "A word, uttered by a living voice, embodies a conception or idea. In John's gospel, it refers to the divine expression, the personal Word, Jesus Christ, as the manifestation of God." },
  { word: "Bara", type: "hebrew", strongs: "H1254", definition: "To create, shape, or form. This verb is used exclusively of God's creative activity in the Old Testament, signifying a divine, out-of-nothing creation that is unique to God's power." }
];

export const STUDY_RESOURCES: StudyResource[] = [
  { id: '1', title: 'The Oneness of God', author: 'David K. Bernard', description: 'A foundational study on the Apostolic doctrine of God.', content: 'This study explores the biblical revelation of one God, challenging Trinitarian concepts...', category: 'bible-study' },
  { id: '2', title: 'The New Birth', author: 'Various', description: 'An explanation of Acts 2:38, covering repentance, water baptism in Jesus\' name, and the infilling of the Holy Ghost.', content: 'The plan of salvation as preached by the Apostles on the day of Pentecost...', category: 'bible-study' },
  { id: '5', title: 'Daniel\'s Prophecy', author: 'A. Teacher', description: 'In-depth look at the book of Daniel.', content: '...', category: 'bible-study' },
  { id: '7', title: 'Book of Romans', author: 'A. Scholar', description: 'Verse-by-verse study.', content: '...', category: 'bible-study' },
  { id: '3', title: 'What is Truth?', author: 'A. Preacher', description: 'Sermon on John 18:38.', content: '...', category: 'sermon' },
  { id: '4', title: 'The Power of Praise', author: 'A. Singer', description: 'A sermon on the importance of worship.', content: '...', category: 'sermon' },
  { id: '6', title: 'End-Time Events', author: 'A. Watcher', description: 'Sermon on Matthew 24.', content: '...', category: 'sermon' },
];

export const READING_PLANS: ReadingPlan[] = [
  {
    id: '1',
    title: 'New Testament in 90 Days',
    duration: 90,
    days: Array.from({ length: 90 }, (_, i) => ({
      day: i + 1,
      reading: `Day ${i + 1} Reading Portion`,
      completed: false,
    })),
  }
];