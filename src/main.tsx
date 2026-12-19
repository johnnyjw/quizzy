import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, ChevronLeft, ChevronRight, CircleHelp, Copy, FolderOpen, House, Plus, Search, Star, Volume2, X } from 'lucide-react';
import './styles.css';

type Status = 'untested' | 'progress' | 'mastered';
type LanguageCode = 'de' | 'mi';
type Card = { id: string; first: string; english: string; starred: boolean; status: Status };
type FlashcardSet = { id: string; name: string; firstLanguage: LanguageCode; cards: Card[]; lastUsedAt?: number };
type WordProgress = { status: Status; choiceCorrect: boolean; choiceIncorrect: boolean; typeCorrect: boolean; typeIncorrect: boolean };
type SetProgress = { choiceDone: string[]; typeDone: string[]; completed: boolean };
type Direction = 'de-en' | 'en-de';
type DirectionSettings = Record<Direction, boolean>;
type JQuizUser = { id: string; name: string; lastDirection?: Direction; setDirections?: Record<string, Partial<DirectionSettings>>; wordProgress: Record<string, Record<string, WordProgress>>; setProgress: Record<string, SetProgress> };
type Screen = 'home' | 'library' | 'quiz';

const languageNames: Record<LanguageCode, string> = { de: 'German', mi: 'Te Reo Māori' };
function getSetDirections(user: JQuizUser | undefined, setId: string): DirectionSettings {
  const saved = user?.setDirections?.[setId];
  const directions: DirectionSettings = {
    'de-en': saved?.['de-en'] !== false,
    'en-de': saved?.['en-de'] !== false,
  };
  return directions['de-en'] || directions['en-de']
    ? directions
    : { 'de-en': true, 'en-de': true };
}

function formatLastUsed(lastUsedAt?: number): string {
  if (!lastUsedAt) return 'Not used yet';
  const elapsed = Math.max(0, Date.now() - lastUsedAt);
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? '' : 's'} ago`;
}

function sortSetsByRecentUse(sets: FlashcardSet[]): FlashcardSet[] {
  return [...sets].sort((a, b) => (b.lastUsedAt || 0) - (a.lastUsedAt || 0));
}

const languageCharacters: Record<LanguageCode, string[]> = {
  de: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü', 'ẞ'],
  mi: ['ā', 'ē', 'ī', 'ō', 'ū', 'Ā', 'Ē', 'Ī', 'Ō', 'Ū'],
};

function migrateCard(value: unknown): Card | null {
  if (!value || typeof value !== 'object') return null;
  const stored = value as Record<string, unknown>;
  const first = typeof stored.first === 'string' ? stored.first : stored.german;
  if (typeof first !== 'string' || typeof stored.english !== 'string') return null;
  return {
    id: typeof stored.id === 'string' ? stored.id : `card-${Math.random().toString(36).slice(2)}`,
    first,
    english: stored.english,
    starred: stored.starred === true,
    status: stored.status === 'progress' || stored.status === 'mastered' ? stored.status : 'untested',
  };
}

function restoreSets(): FlashcardSet[] {
  try {
    const savedSets = localStorage.getItem('jquiz-sets');
    if (savedSets) {
      const parsed: unknown = JSON.parse(savedSets);
      if (Array.isArray(parsed)) {
        const restored = parsed.flatMap((value): FlashcardSet[] => {
          if (!value || typeof value !== 'object') return [];
          const stored = value as Record<string, unknown>;
          const cards = Array.isArray(stored.cards) ? stored.cards.flatMap(card => {
            const migrated = migrateCard(card);
            return migrated ? [migrated] : [];
          }) : [];
          if (typeof stored.id !== 'string' || typeof stored.name !== 'string') return [];
          return [{
            id: stored.id,
            name: stored.name,
            firstLanguage: stored.firstLanguage === 'mi' ? 'mi' : 'de',
            cards,
            lastUsedAt: typeof stored.lastUsedAt === 'number' && Number.isFinite(stored.lastUsedAt) ? stored.lastUsedAt : undefined,
          }];
        });
        if (restored.length) return restored;
      }
    }

    const savedCards = localStorage.getItem('jquiz-cards');
    const parsedCards: unknown = savedCards ? JSON.parse(savedCards) : null;
    const cards = Array.isArray(parsedCards) ? parsedCards.flatMap(card => {
      const migrated = migrateCard(card);
      return migrated ? [migrated] : [];
    }) : parseLines(seedText);
    return [{ id: `set-${Date.now()}`, name: 'EF 9 U1L4', firstLanguage: 'de', cards: cards.slice(0, 100) }];
  } catch {
    return [{ id: `set-${Date.now()}`, name: 'EF 9 U1L4', firstLanguage: 'de', cards: parseLines(seedText).slice(0, 100) }];
  }
}

const seedText = `das Plakat_poster
unterbrechen_to interrupt, to interject
der Werbespot_commercial
anregen_to prompt; to stimulate; to encourage
das Konzumverhalten_consumer behaviour
die Werbung_advertising, advertisement
die Werbepause_ad break, commercial break
das Kaufen_buying, purchasing
der Einfluss_influence, impact
die Agentur_agency, bureau
anpassen_to adapt, to adjust, to fit in
anzeigen_to indicate, to display
subtil_subtle, delicate
die Internetwerbung_internet advertisement, online advertisement
das Scrollen_scrolling
der Slogan_slogan
die Datenanalyse_data analysis
wirksam_effective, efficient
individuell_individual, distinct
der Werbespruch_slogan (not Slogan)
sinnvoll_useful, meaningful, sensible
durchaus_quite, certainly
schon_already, yet
kabellose Kopfhörer_wireless headphones
gerade_just, exactly, right now
einprägsam_catchy, memorable
ständig_constantly, constant
die Mundpropaganda_word of mouth
unbewusst_unconscious, unknowingly
die Wiederholungseffekt_repetition effect
umschalten_to change channels
sich unterschieden_to differ, to be different
im Allgemeinen_in general`;

function parseLines(text: string): Card[] {
  return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map((line, index) => {
    const [first, english, ...rest] = line.split('_');
    return { id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`, first: first?.trim() || rest.join('_').trim(), english: english?.trim() || '', starred: false, status: 'untested' as Status };
  }).filter(card => card.first && card.english);
}

function App() {
  const [sets, setSets] = useState<FlashcardSet[]>(restoreSets);
  const [activeSetId, setActiveSetId] = useState(() => sortSetsByRecentUse(sets)[0]?.id || '');
  const [screen, setScreen] = useState<Screen>('home');
  const [studyReturnScreen, setStudyReturnScreen] = useState<'home' | 'library'>('home');
  const [subsetOnly, setSubsetOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Status>('all');
  const [modal, setModal] = useState<'manual' | 'import' | 'users' | 'edit' | null>(null);
  const [manualText, setManualText] = useState('');
  const [editingCards, setEditingCards] = useState<Card[]>([]);
  const [editingSetName, setEditingSetName] = useState('');
  const [editingDirections, setEditingDirections] = useState<DirectionSettings>({ 'de-en': true, 'en-de': true });
  const [exportFeedback, setExportFeedback] = useState('');
  const [setName, setSetName] = useState('Untitled set');
  const [newSetLanguage, setNewSetLanguage] = useState<LanguageCode>('de');
  const [pendingImportText, setPendingImportText] = useState('');
  const [importLimitNotice, setImportLimitNotice] = useState('');
  const [users, setUsers] = useState<JQuizUser[]>(() => {
    try {
      const saved = localStorage.getItem('jquiz-users');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [activeUserId, setActiveUserId] = useState(() => localStorage.getItem('jquiz-active-user') || '');
  const [newUserName, setNewUserName] = useState('');

  const activeSet = sets.find(set => set.id === activeSetId) || sets[0];
  const recentSets = sortSetsByRecentUse(sets);
  const activeUser = users.find(user => user.id === activeUserId) || users[0];
  const directionSettings = getSetDirections(activeUser, activeSet?.id || '');
  const preferredDirection = activeUser?.lastDirection || 'en-de';
  const activeDirection: Direction = directionSettings[preferredDirection]
    ? preferredDirection
    : directionSettings['en-de'] ? 'en-de' : 'de-en';
  const cards = (activeSet?.cards || []).map(card => {
    const word = activeUser?.wordProgress[activeSet?.id || '']?.[card.id];
    return word ? { ...card, status: word.status } : { ...card, status: 'untested' as Status };
  });
  const setProgress = activeUser?.setProgress[activeSet?.id || ''] || { choiceDone: [], typeDone: [], completed: false };
  const wordProgress = activeUser?.wordProgress[activeSet?.id || ''] || {};

  useEffect(() => localStorage.setItem('jquiz-sets', JSON.stringify(sets)), [sets]);
  useEffect(() => localStorage.setItem('jquiz-users', JSON.stringify(users)), [users]);
  useEffect(() => { if (activeUserId) localStorage.setItem('jquiz-active-user', activeUserId); }, [activeUserId]);

  useEffect(() => {
    if (!activeSetId && sets.length) setActiveSetId(sets[0].id);
  }, [sets, activeSetId]);

  useEffect(() => {
    if (!users.length) setModal('users');
    else if (!users.some(user => user.id === activeUserId)) setActiveUserId(users[0].id);
  }, [users, activeUserId]);

  function updateActiveCards(updater: (cards: Card[]) => Card[]) {
    setSets(existing => existing.map(set => set.id === activeSet?.id ? { ...set, cards: updater(set.cards) } : set));
  }

  function markSetUsed(setId: string) {
    setSets(existing => existing.map(set => set.id === setId ? { ...set, lastUsedAt: Date.now() } : set));
  }

  function openSetInHome(setId: string) {
    markSetUsed(setId);
    setActiveSetId(setId);
    setSubsetOnly(false);
    setSearch('');
    setStatusFilter('all');
    setScreen('home');
  }

  function startStudyingSet(setId: string, studySubset = false) {
    if (screen !== 'quiz') setStudyReturnScreen(screen);
    markSetUsed(setId);
    setActiveSetId(setId);
    setSubsetOnly(studySubset);
    setScreen('quiz');
  }

  function updateCardStatus(cardId: string, status: Status) {
    if (!activeUser) return;
    setUsers(existing => existing.map(user => {
      if (user.id !== activeUser.id) return user;
      const setWords = user.wordProgress[activeSet.id] || {};
      const previous = setWords[cardId] || { status: 'untested' as Status, choiceCorrect: false, choiceIncorrect: false, typeCorrect: false, typeIncorrect: false };
      const safeStatus: Status = status === 'mastered'
        ? (previous.choiceCorrect && previous.typeCorrect && !previous.choiceIncorrect && !previous.typeIncorrect ? 'mastered' : 'progress')
        : status;
      return { ...user, wordProgress: { ...user.wordProgress, [activeSet.id]: { ...setWords, [cardId]: { ...previous, status: safeStatus } } } };
    }));
  }

  function recordAnswer(cardId: string, mode: 'choice' | 'type', correct: boolean) {
    if (!activeUser || !activeSet) return;
    setUsers(existing => existing.map(user => {
      if (user.id !== activeUser.id) return user;
      const setWords = user.wordProgress[activeSet.id] || {};
      const previous = setWords[cardId] || { status: 'untested' as Status, choiceCorrect: false, choiceIncorrect: false, typeCorrect: false, typeIncorrect: false };
      const updated: WordProgress = {
        ...previous,
        choiceCorrect: previous.choiceCorrect || (mode === 'choice' && correct),
        choiceIncorrect: previous.choiceIncorrect || (mode === 'choice' && !correct),
        typeCorrect: previous.typeCorrect || (mode === 'type' && correct),
        typeIncorrect: previous.typeIncorrect || (mode === 'type' && !correct),
      };
      updated.status = updated.choiceCorrect && updated.typeCorrect && !updated.choiceIncorrect && !updated.typeIncorrect
        ? 'mastered'
        : (updated.choiceCorrect || updated.typeCorrect || updated.choiceIncorrect || updated.typeIncorrect ? 'progress' : 'untested');

      const previousSet = user.setProgress[activeSet.id] || { choiceDone: [], typeDone: [], completed: false };
      const choiceDone = mode === 'choice' && correct ? [...new Set([...previousSet.choiceDone, cardId])] : previousSet.choiceDone;
      const typeDone = mode === 'type' && correct ? [...new Set([...previousSet.typeDone, cardId])] : previousSet.typeDone;
      const completed = activeSet.cards.length > 0 && activeSet.cards.every(card => choiceDone.includes(card.id) && typeDone.includes(card.id));

      return {
        ...user,
        wordProgress: { ...user.wordProgress, [activeSet.id]: { ...setWords, [cardId]: updated } },
        setProgress: { ...user.setProgress, [activeSet.id]: { choiceDone, typeDone, completed } },
      };
    }));
  }

  function createSet(text: string, name: string, firstLanguage: LanguageCode) {
    const parsed = parseLines(text);
    if (!parsed.length) return;
    const trimmed = parsed.slice(0, 100);
    const newSet: FlashcardSet = {
      id: `set-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: name.trim() || 'Untitled set',
      firstLanguage,
      cards: trimmed,
      lastUsedAt: Date.now(),
    };
    setSets(existing => [...existing, newSet]);
    setActiveSetId(newSet.id);
    setSubsetOnly(false);
    setStatusFilter('all');
    setModal(null);
    setScreen('home');
    setManualText('');
    setPendingImportText('');
    setImportLimitNotice(parsed.length > 100 ? `Only the first 100 cards were added. This set has reached the 100-card limit.` : '');
  }

  function openCardEditor() {
    if (!activeSet) return;
    markSetUsed(activeSet.id);
    setEditingCards(activeSet.cards.map(card => ({ ...card })));
    setEditingSetName(activeSet.name);
    setEditingDirections(getSetDirections(activeUser, activeSet.id));
    setExportFeedback('');
    setModal('edit');
  }

  function addEditedCard() {
    if (editingCards.length >= 100) return;
    setEditingCards(existing => [...existing, {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      first: '',
      english: '',
      starred: false,
      status: 'untested',
    }]);
  }

  function updateEditedCard(cardId: string, field: 'first' | 'english', value: string) {
    setEditingCards(existing => existing.map(card => card.id === cardId ? { ...card, [field]: value } : card));
  }

  function removeEditedCard(cardId: string) {
    setEditingCards(existing => existing.filter(card => card.id !== cardId));
  }

  async function copyEditedSet() {
    const text = editingCards.map(card => `${card.first.trim()}_${card.english.trim()}`).join('\n');
    if (!text) {
      setExportFeedback('Add a card before exporting.');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setExportFeedback('Copied the set to the clipboard.');
    } catch {
      setExportFeedback('Clipboard access is unavailable. Select and copy the text below.');
    }
  }

  function saveEditedCards() {
    if (!activeSet || editingCards.some(card => !card.first.trim() || !card.english.trim())) return;

    const setId = activeSet.id;
    const originalCards = activeSet.cards;
    const changedIds = new Set(editingCards.filter(card => {
      const original = originalCards.find(existing => existing.id === card.id);
      return original && (original.first !== card.first.trim() || original.english !== card.english.trim());
    }).map(card => card.id));
    const updatedCards = editingCards.map(card => ({
      ...card,
      first: card.first.trim(),
      english: card.english.trim(),
      status: changedIds.has(card.id) ? 'untested' as Status : card.status,
    }));
    const retainedIds = new Set(updatedCards.map(card => card.id));

    setSets(existing => existing.map(set => set.id === setId ? { ...set, name: editingSetName.trim(), cards: updatedCards } : set));
    setUsers(existing => existing.map(user => {
      const setWords = { ...(user.wordProgress[setId] || {}) };
      Object.keys(setWords).forEach(cardId => {
        if (!retainedIds.has(cardId) || changedIds.has(cardId)) delete setWords[cardId];
      });

      const previousProgress = user.setProgress[setId] || { choiceDone: [], typeDone: [], completed: false };
      const choiceDone = previousProgress.choiceDone.filter(cardId => retainedIds.has(cardId) && !changedIds.has(cardId));
      const typeDone = previousProgress.typeDone.filter(cardId => retainedIds.has(cardId) && !changedIds.has(cardId));
      const completed = updatedCards.length > 0 && updatedCards.every(card =>
        choiceDone.includes(card.id) && typeDone.includes(card.id));

      return {
        ...user,
        wordProgress: { ...user.wordProgress, [setId]: setWords },
        setProgress: { ...user.setProgress, [setId]: { choiceDone, typeDone, completed } },
        ...(user.id === activeUser?.id
          ? { setDirections: { ...user.setDirections, [setId]: editingDirections } }
          : {}),
      };
    }));
    setModal(null);
  }

  function updateStarredCards(cardIds: string[], starred: boolean) {
    if (!activeSet) return;
    const selectedIds = new Set(cardIds);
    setSets(existing => existing.map(set => set.id === activeSet.id
      ? { ...set, cards: set.cards.map(card => selectedIds.has(card.id) ? { ...card, starred } : card) }
      : set));
  }

  function handleFile(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const imported = parseLines(text);
      if (!imported.length) return;
      setPendingImportText(text);
      setSetName(file.name.replace(/\.txt$/i, '') || 'Untitled set');
      setImportLimitNotice(imported.length > 100 ? `This file contains ${imported.length} cards. JQuiz sets can contain up to 100 cards.` : '');
    };
    reader.readAsText(file);
  }

  function deleteActiveSet() {
    if (sets.length <= 1) return;
    const remaining = sets.filter(set => set.id !== activeSet?.id);
    setSets(remaining);
    setActiveSetId(sortSetsByRecentUse(remaining)[0].id);
  }

  function createUser() {
    if (!newUserName.trim()) return;
    const id = `user-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const newUser: JQuizUser = { id, name: newUserName.trim(), wordProgress: {}, setProgress: {} };
    setUsers(existing => [...existing, newUser]);
    setActiveUserId(id);
    setNewUserName('');
    setModal(null);
  }

  function deleteActiveUser() {
    if (!activeUser) return;
    const remaining = users.filter(user => user.id !== activeUser.id);
    setUsers(remaining);
    setActiveUserId(remaining[0]?.id || '');
    if (!remaining.length) setModal('users');
  }

  function resetSetLearningStatus() {
    if (!activeUser || !activeSet) return;
    setUsers(existing => existing.map(user => user.id === activeUser.id
      ? { ...user, setProgress: { ...user.setProgress, [activeSet.id]: { choiceDone: [], typeDone: [], completed: false } } }
      : user));
  }

  function resetWordStatuses() {
    if (!activeUser || !activeSet) return;
    setUsers(existing => existing.map(user => user.id === activeUser.id
      ? {
          ...user,
          wordProgress: { ...user.wordProgress, [activeSet.id]: {} },
          setProgress: { ...user.setProgress, [activeSet.id]: { choiceDone: [], typeDone: [], completed: false } },
        }
      : user));
  }

  const activeUserInitials = activeUser?.name.split(' ').map(n => n.charAt(0).toUpperCase()).join('') || '+';
  const starredCount = cards.filter(c => c.starred).length;

  const filteredCards = useMemo(() => cards.filter(card => {
    const matchesSearch = `${card.first} ${card.english}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || card.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [cards, search, statusFilter]);
  const visibleCards = filteredCards.filter(card => !subsetOnly || card.starred);

  const counts = useMemo(() => ({
    untested: cards.filter(card => card.status === 'untested').length,
    progress: cards.filter(card => card.status === 'progress').length,
    mastered: cards.filter(card => card.status === 'mastered').length,
  }), [cards]);

  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => setScreen('home')} aria-label="JQuiz home">
        <span className="brand-mark">J</span><span>JQuiz</span>
      </button>
      <button className="user-button" onClick={() => setModal('users')}>
        <span className="user-avatar">{activeUser?.name?.charAt(0).toUpperCase() || '+'}</span>
        <span>{activeUser?.name || 'Select user'}</span>
      </button>
      <nav>
        <button className={screen === 'home' ? 'nav-item active' : 'nav-item'} onClick={() => setScreen('home')}><House size={18}/> Home</button>
        <button className={screen === 'library' ? 'nav-item active' : 'nav-item'} onClick={() => setScreen('library')}><BookOpen size={18}/> Library</button>
        <button className={screen === 'quiz' ? 'nav-item active' : 'nav-item'} onClick={() => activeSet && startStudyingSet(activeSet.id, subsetOnly)}><CircleHelp size={18}/> Study</button>
      </nav>
      <div className="sidebar-bottom">
        <div className="progress-ring" style={{ '--progress': `${cards.length ? counts.mastered / cards.length * 360 : 0}deg` } as React.CSSProperties}><strong>{cards.length ? Math.round(counts.mastered / cards.length * 100) : 0}%</strong></div>
        <span>Overall mastery</span>
      </div>
    </aside>

    {screen === 'library' && <main className="main-content">
      <header className="page-header">
        <div><p className="eyebrow">Your collection</p><h1>Library</h1></div>
        <div className="header-actions">
          <button className="btn secondary" onClick={() => { setSetName('Untitled set'); setNewSetLanguage(activeSet?.firstLanguage || 'de'); setModal('import'); setPendingImportText(''); setImportLimitNotice(''); }}><FolderOpen size={17}/> Import file</button>
          <button className="btn primary" onClick={() => { setSetName('Untitled set'); setNewSetLanguage(activeSet?.firstLanguage || 'de'); setModal('manual'); }}><Plus size={18}/> Add set</button>
        </div>
      </header>
      <section className="recent-section">
        <div className="section-heading"><div><p className="eyebrow">Ordered by most recently used</p><h2>All flashcard sets</h2></div></div>
        <div className="recent-sets-grid">
          {recentSets.map((set, index) => <article className="recent-set-card" key={set.id}>
            <div className="recent-set-top"><span className="recent-set-number">{String(index + 1).padStart(2, '0')}</span><span className="recent-set-used">Last used {formatLastUsed(set.lastUsedAt)}</span></div>
            <h2>{set.name}</h2>
            <p>{languageNames[set.firstLanguage]} • {set.cards.length} cards</p>
            <div className="recent-set-actions">
              <button className="btn secondary" onClick={() => openSetInHome(set.id)}>View cards</button>
              <button className="btn primary" onClick={() => startStudyingSet(set.id)}>Study <ChevronRight size={16}/></button>
            </div>
          </article>)}
        </div>
      </section>
    </main>}

    {screen === 'home' && <main className="main-content">
      <header className="page-header">
        <div><p className="eyebrow">{languageNames[activeSet?.firstLanguage || 'de']} • English</p><h1>Home</h1></div>
        <div className="header-actions">
          <button className="btn secondary" onClick={() => { setSetName('Untitled set'); setNewSetLanguage(activeSet?.firstLanguage || 'de'); setModal('import'); setPendingImportText(''); setImportLimitNotice(''); }}><FolderOpen size={17}/> Import file</button>
          <button className="btn primary" onClick={() => { setSetName('Untitled set'); setNewSetLanguage(activeSet?.firstLanguage || 'de'); setModal('manual'); }}><Plus size={18}/> Add set</button>
        </div>
      </header>

      <section className="set-selector">
        <div className="set-tabs" role="list" aria-label="Flashcard sets">
          {recentSets.slice(0, 4).map(set => <button key={set.id} className={set.id === activeSet?.id ? 'set-tab active' : 'set-tab'} onClick={() => { markSetUsed(set.id); setActiveSetId(set.id); setSubsetOnly(false); setSearch(''); setStatusFilter('all'); }}>
            <strong>{set.name}</strong><span>{languageNames[set.firstLanguage]} • {set.cards.length} / 100 cards</span><span className="set-tab-last-used">Last used: {formatLastUsed(set.lastUsedAt)}</span>
          </button>)}
        </div>
        <button className="edit-set-button" onClick={openCardEditor}>Edit set</button>
        {sets.length > 1 && <button className="delete-set-button" onClick={deleteActiveSet}>Delete set</button>}
      </section>

      <section className="set-progress-panel">
        <div>
          <strong>{setProgress.completed ? 'Set complete!' : 'Set in progress'}</strong>
          <span>{setProgress.choiceDone.length} / {cards.length} choice • {setProgress.typeDone.length} / {cards.length} text</span>
        </div>
        {setProgress.completed && <span className="complete-badge">Complete</span>}
        <div className="reset-actions">
          <button onClick={resetSetLearningStatus}>Reset set learning</button>
          <button onClick={resetWordStatuses}>Reset word statuses</button>
        </div>
      </section>

      <section className="stats-grid">
        <button className="stat-card untested" onClick={() => setStatusFilter(statusFilter === 'untested' ? 'all' : 'untested')}><span>Untested</span><strong>{counts.untested}</strong></button>
        <button className="stat-card progress" onClick={() => setStatusFilter(statusFilter === 'progress' ? 'all' : 'progress')}><span>In progress</span><strong>{counts.progress}</strong></button>
        <button className="stat-card mastered" onClick={() => setStatusFilter(statusFilter === 'mastered' ? 'all' : 'mastered')}><span>Mastered</span><strong>{counts.mastered}</strong></button>
        <button className="stat-card starred" onClick={() => setSubsetOnly(!subsetOnly)}><span><Star size={14} fill="currentColor"/> Starred subset</span><strong>{starredCount}</strong></button>
      </section>

      <section className="library-panel">
        <div className="toolbar">
          <label className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search cards..."/></label>
          <div className="bulk-star-actions">
            <button className="btn secondary" onClick={() => updateStarredCards(cards.filter(card => card.status === 'progress').map(card => card.id), true)} disabled={!counts.progress}>Star in progress ({counts.progress})</button>
            <button className="btn secondary" onClick={() => updateStarredCards(cards.filter(card => card.starred).map(card => card.id), false)} disabled={!starredCount}>Unstar all ({starredCount})</button>
          </div>
          <div className="study-toggle">
            <button className={!subsetOnly ? 'selected' : ''} onClick={() => setSubsetOnly(false)}>Whole list</button>
            <button className={subsetOnly ? 'selected' : ''} onClick={() => setSubsetOnly(true)} disabled={!starredCount}>Starred <span>{starredCount}</span></button>
          </div>
          <button className="btn study-button" disabled={subsetOnly ? !starredCount : !cards.length} onClick={() => activeSet && startStudyingSet(activeSet.id, subsetOnly)}>Start study <ChevronRight size={17}/></button>
        </div>

        <div className="table-head"><span>{languageNames[activeSet?.firstLanguage || 'de']}</span><span>English</span><span>Status</span><span></span></div>
        <div className="card-list">
          {visibleCards.map(card => <div className="card-row" key={card.id}>
            <button className={card.starred ? 'star-button starred' : 'star-button'} onClick={() => setSets(sets.map(s => s.id === activeSetId ? { ...s, cards: s.cards.map(c => c.id === card.id ? {...c, starred: !c.starred} : c) } : s))} aria-label="Toggle starred"><Star size={18} fill={card.starred ? 'currentColor' : 'none'}/></button>
            <strong>{card.first}</strong><span>{card.english}</span>
            <select value={card.status} onChange={e => updateCardStatus(card.id, e.target.value as Status)} className={`status-select ${card.status}`}>
              <option value="untested">Untested</option><option value="progress">In progress</option><option value="mastered">Mastered</option>
            </select>
          </div>)}
          {!visibleCards.length && <div className="empty-state">No flashcards match this view.</div>}
        </div>
      </section>
    </main>}

    {screen === 'quiz' && activeSet && <Quiz cards={subsetOnly ? cards.filter(c => c.starred) : cards} firstLanguage={activeSet.firstLanguage} setProgress={setProgress} wordProgress={wordProgress} direction={activeDirection} enabledDirections={directionSettings} onDirectionChange={direction => {
      if (!activeUser) return;
      setUsers(existing => existing.map(user => user.id === activeUser.id ? { ...user, lastDirection: direction } : user));
    }} backLabel={studyReturnScreen === 'home' ? 'Home' : 'Library'} onBack={() => setScreen(studyReturnScreen)} onUpdate={recordAnswer}/>}

    {modal && (
      <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null); }}>
        <div className={modal === 'edit' ? 'modal card-editor-modal' : 'modal'}>
          <button className="close-button" onClick={() => setModal(null)}><X size={20}/></button>
          {modal === 'users' ? (
            <>
              <p className="eyebrow">Your profile</p>
              <h2>Choose a user</h2>
              <div className="user-list">
                {users.map(user => <button key={user.id} className={user.id === activeUser?.id ? 'user-row active' : 'user-row'} onClick={() => { setActiveUserId(user.id); setModal(null); }}>
                  <span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span><strong>{user.name}</strong>
                </button>)}
              </div>
              <label className="field-label" htmlFor="new-user">Create a new user</label>
              <div className="new-user-row"><input id="new-user" className="name-input" value={newUserName} onChange={e => setNewUserName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') createUser(); }} placeholder="Username" maxLength={40}/><button className="btn primary" disabled={!newUserName.trim()} onClick={createUser}>Create</button></div>
              {activeUser && users.length > 0 && <button className="delete-user-button" onClick={deleteActiveUser}>Delete {activeUser.name}</button>}
            </>
          ) : modal === 'edit' ? (
            <>
              <p className="eyebrow">Manage flashcards</p>
              <h2>Edit cards</h2>
              <p className="modal-help">Edit terms, add new cards, or remove cards. Changing a term resets its learning progress.</p>
              <label className="field-label" htmlFor="edit-set-name">Set name</label>
              <input id="edit-set-name" className="name-input" value={editingSetName} onChange={e => setEditingSetName(e.target.value)} placeholder="Flashcard set name" maxLength={80}/>
              <fieldset className="direction-settings">
                <legend>Study directions for {activeUser?.name || 'this user'}</legend>
                <label><input type="checkbox" checked={editingDirections['en-de']} disabled={!editingDirections['de-en']} onChange={e => {
                  const enabled = e.currentTarget.checked;
                  setEditingDirections(existing => ({ ...existing, 'en-de': enabled }));
                }}/> English → {languageNames[activeSet?.firstLanguage || 'de']}</label>
                <label><input type="checkbox" checked={editingDirections['de-en']} disabled={!editingDirections['en-de']} onChange={e => {
                  const enabled = e.currentTarget.checked;
                  setEditingDirections(existing => ({ ...existing, 'de-en': enabled }));
                }}/> {languageNames[activeSet?.firstLanguage || 'de']} → English</label>
                <span>At least one direction must remain enabled.</span>
              </fieldset>
              <div className="set-export">
                <label className="field-label" htmlFor="set-export-text">Copy set as text</label>
                <div className="export-actions">
                  <button className="btn secondary" onClick={() => { void copyEditedSet(); }} disabled={!editingCards.length}><Copy size={16}/> Copy export</button>
                  {exportFeedback && <span role="status">{exportFeedback}</span>}
                </div>
                <textarea id="set-export-text" className="export-textarea" value={editingCards.map(card => `${card.first.trim()}_${card.english.trim()}`).join('\n')} readOnly onFocus={e => e.currentTarget.select()} aria-label="Set export text"/>
              </div>
              <div className="card-editor-toolbar">
                <button className="btn secondary" onClick={addEditedCard} disabled={editingCards.length >= 100}><Plus size={16}/> Add card</button>
                <span>{editingCards.length} / 100 cards</span>
              </div>
              <div className="card-editor-columns"><span>{languageNames[activeSet?.firstLanguage || 'de']}</span><span>English</span><span></span></div>
              <div className="card-editor-list">
                {editingCards.map((card, index) => <div className="card-editor-row" key={card.id}>
                  <input aria-label={`${languageNames[activeSet?.firstLanguage || 'de']} word for card ${index + 1}`} value={card.first} onChange={e => updateEditedCard(card.id, 'first', e.target.value)} placeholder={languageNames[activeSet?.firstLanguage || 'de']}/>
                  <input aria-label={`English translation for card ${index + 1}`} value={card.english} onChange={e => updateEditedCard(card.id, 'english', e.target.value)} placeholder="English"/>
                  <button className="remove-card-button" onClick={() => removeEditedCard(card.id)} aria-label={`Remove card ${index + 1}`}><X size={17}/></button>
                </div>)}
                {!editingCards.length && <p className="card-editor-empty">No cards in this set. Add a card or save to leave the set empty.</p>}
              </div>
              <div className="card-editor-footer">
                <button className="btn secondary" onClick={() => setModal(null)}>Cancel</button>
                <button className="btn primary" onClick={saveEditedCards} disabled={!editingSetName.trim() || editingCards.some(card => !card.first.trim() || !card.english.trim())}>Save changes</button>
              </div>
            </>
          ) : modal === 'manual' ? (
            <>
              <p className="eyebrow">Create flashcards</p>
              <h2>Add a flashcard set</h2>
              <label className="field-label" htmlFor="set-name">Set name</label>
              <input id="set-name" className="name-input" value={setName} onChange={e => setSetName(e.target.value)} placeholder="Untitled set" maxLength={80}/>
              <label className="field-label" htmlFor="set-language">Language pair</label>
              <select id="set-language" className="name-input" value={newSetLanguage} onChange={e => setNewSetLanguage(e.target.value as LanguageCode)}>
                <option value="de">German • English</option><option value="mi">Te Reo Māori • English</option>
              </select>
              <p className="modal-help">Enter one card per line: <b>{newSetLanguage === 'de' ? 'German' : 'Māori'}_English</b>. Maximum 100 cards.</p>
              <textarea value={manualText} onChange={e => setManualText(e.target.value)} placeholder={newSetLanguage === 'de' ? 'das Haus_house\ngehen_to go; to walk' : 'āhua_appearance; form\naroha_love; compassion'} maxLength={12000}/>
              {parseLines(manualText).length > 100 && <p className="import-notice">Only the first 100 valid cards will be added.</p>}
              <button className="btn primary full" disabled={!manualText.trim() || !parseLines(manualText).length} onClick={() => createSet(manualText, setName, newSetLanguage)}>Add to library</button>
            </>
          ) : (
            <>
              <p className="eyebrow">Load a list</p>
              <h2>Import a text file</h2>
              <label className="field-label" htmlFor="import-language">Language pair</label>
              <select id="import-language" className="name-input" value={newSetLanguage} onChange={e => setNewSetLanguage(e.target.value as LanguageCode)}>
                <option value="de">German • English</option><option value="mi">Te Reo Māori • English</option>
              </select>
              <label className="drop-zone"><FolderOpen size={28}/><strong>Choose a .txt file</strong><span>Cards should use {newSetLanguage === 'de' ? 'German' : 'Māori'}_English format</span><input type="file" accept=".txt,text/plain" onChange={e => handleFile(e.target.files?.[0])}/></label>
              {pendingImportText && (
                <div className="import-preview">
                  <label className="field-label" htmlFor="import-name">Set name</label>
                  <input id="import-name" className="name-input" value={setName} onChange={e => setSetName(e.target.value)} placeholder="Flashcard set name" maxLength={80}/>
                  <p>Ready to import <strong>{Math.min(parseLines(pendingImportText).length, 100)}</strong> cards.</p>
                  <button className="btn primary full" onClick={() => createSet(pendingImportText, setName, newSetLanguage)}>Confirm import</button>
                </div>
              )}
              {importLimitNotice && <p className="import-notice">{importLimitNotice}</p>}
            </>
          )}
        </div>
      </div>
    )}
  </div>;
}

function Quiz({ cards, firstLanguage, setProgress, wordProgress, direction, enabledDirections, onDirectionChange, backLabel, onBack, onUpdate }: { cards: Card[]; firstLanguage: LanguageCode; setProgress: SetProgress; wordProgress: Record<string, WordProgress>; direction: Direction; enabledDirections: DirectionSettings; onDirectionChange: (direction: Direction) => void; backLabel: 'Home' | 'Library'; onBack: () => void; onUpdate: (cardId: string, mode: 'choice' | 'type', correct: boolean) => void }) {
  const [task, setTask] = useState<{ cardId: string; mode: 'choice' | 'type' } | null>(null);
  const [answer, setAnswer] = useState('');
  const [selectedChoice, setSelectedChoice] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [batchCompleted, setBatchCompleted] = useState(0);
  const [paused, setPaused] = useState(false);
  const [completedSet, setCompletedSet] = useState(false);
  const retryQueueRef = useRef<{ cardId: string; mode: 'choice' | 'type'; delay: number }[]>([]);
  const choiceAskedThisBatchRef = useRef(new Set<string>());
  const inputRef = useRef<HTMLInputElement>(null);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextCardRef = useRef<() => void>(() => {});

  function answerAlternatives(text: string) {
    const withoutOptionalText = text
      .replace(/\s*(?:\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\})\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return withoutOptionalText.split(/[,;]/).map(value => value.trim()).filter(Boolean);
  }
  function normalize(text: string) {
    return text.trim().replace(/\s+/g, ' ');
  }
  function isCorrect(input: string, target: string) {
    const normalizedInput = normalize(input);
    return answerAlternatives(target).some(value => normalize(value) === normalizedInput);
  }
  function speak(text: string, lang: string) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    const voices = window.speechSynthesis.getVoices();
    utterance.voice = voices.find(v => v.lang.startsWith(lang.slice(0, 2))) || null;
    window.speechSynthesis.speak(utterance);
  }

  const card = cards.find(candidate => candidate.id === task?.cardId) || cards[0];

  function chooseRandomTask(excludeCardId?: string): boolean {
    retryQueueRef.current.forEach(item => { item.delay = Math.max(0, item.delay - 1); });

    const dueRetry = retryQueueRef.current.find(item => item.delay <= 0);
    if (dueRetry) {
      const stillUnfinished = dueRetry.mode === 'choice'
        ? !setProgress.choiceDone.includes(dueRetry.cardId)
        : setProgress.choiceDone.includes(dueRetry.cardId) &&
          !setProgress.typeDone.includes(dueRetry.cardId) &&
          !choiceAskedThisBatchRef.current.has(dueRetry.cardId);
      retryQueueRef.current = retryQueueRef.current.filter(item => item !== dueRetry);
      if (stillUnfinished) { setTask({ cardId: dueRetry.cardId, mode: dueRetry.mode }); return true; }
    }

    const unfinished: { cardId: string; mode: 'choice' | 'type' }[] = [];
    cards.forEach(candidate => {
      if (candidate.id !== excludeCardId) {
        const choiceDone = setProgress.choiceDone.includes(candidate.id);
        if (!choiceDone) unfinished.push({ cardId: candidate.id, mode: 'choice' });
        else if (!setProgress.typeDone.includes(candidate.id) && !choiceAskedThisBatchRef.current.has(candidate.id)) {
          unfinished.push({ cardId: candidate.id, mode: 'type' });
        }
      }
    });

    if (!unfinished.length) {
      const anyUnfinished = cards.some(candidate =>
        !setProgress.choiceDone.includes(candidate.id) || !setProgress.typeDone.includes(candidate.id));
      if (!anyUnfinished) setCompletedSet(true);
      return false;
    }
    setTask(unfinished[Math.floor(Math.random() * unfinished.length)]);
    return true;
  }

  useEffect(() => { if (!task && cards.length) chooseRandomTask(); }, []);

  function clearAnswerState() {
    setAnswer('');
    setSelectedChoice('');
    setRevealed(false);
    setFeedback(null);
  }

  useEffect(() => {
    clearAnswerState();
  }, [task?.cardId, task?.mode, direction]);

  useLayoutEffect(() => {
    if (task?.mode === 'type' && !revealed) inputRef.current?.focus();
  }, [task?.cardId, task?.mode, direction, revealed]);

  useEffect(() => {
    if (!card) return;
    const question = direction === 'de-en' ? card.first : card.english;
    speak(question, direction === 'de-en'
      ? (firstLanguage === 'mi' ? 'mi-NZ' : 'de-DE')
      : (firstLanguage === 'mi' ? 'en-NZ' : 'en-US'));
  }, [card?.id, direction, firstLanguage]);

  useEffect(() => { if (setProgress.completed) setCompletedSet(true); }, [setProgress.completed]);

  if (!cards.length) return <main className="main-content quiz-content"><button className="back-button" onClick={onBack}><ChevronLeft size={18}/> Back to {backLabel}</button><div className="empty-state large">No cards in this study set. Star some cards or switch to the whole list.</div></main>;

  const question = direction === 'de-en' ? card.first : card.english;
  const answerText = direction === 'de-en' ? card.english : card.first;
  const questionLang = direction === 'de-en'
    ? (firstLanguage === 'mi' ? 'mi-NZ' : 'de-DE')
    : (firstLanguage === 'mi' ? 'en-NZ' : 'en-US');
  const answerLang = direction === 'de-en'
    ? (firstLanguage === 'mi' ? 'en-NZ' : 'en-US')
    : (firstLanguage === 'mi' ? 'mi-NZ' : 'de-DE');
  const targetForChoices = direction === 'de-en' ? card.english : card.first;
  const correctChoices = answerAlternatives(targetForChoices);
  const history = wordProgress[card.id];
  const wasWrong = task?.mode === 'choice' ? history?.choiceIncorrect : history?.typeIncorrect;
  const choicesSource = cards.map(candidate => `${candidate.id}\u0000${candidate.first}\u0000${candidate.english}`).join('\u0001');

  const choices = useMemo(() => {
    const pool = cards.filter(candidate => candidate.id !== card.id).flatMap(candidate => answerAlternatives(direction === 'de-en' ? candidate.english : candidate.first));
    const uniquePool = [...new Set(pool)].filter(choice => !correctChoices.some(correct => normalize(correct) === normalize(choice)));
    const distractors = uniquePool.sort(() => Math.random() - 0.5).slice(0, 3);
    const correct = correctChoices[Math.floor(Math.random() * correctChoices.length)] || targetForChoices;
    return [...distractors, correct].sort(() => Math.random() - 0.5).slice(0, 4);
  }, [card.id, task?.mode, direction, choicesSource]);

  function reveal(choice?: string) {
    if (!card || !task) return;
    const submitted = choice ?? answer;
    const target = direction === 'de-en' ? card.english : card.first;
    const correct = isCorrect(submitted, target);
    if (task.mode === 'choice') choiceAskedThisBatchRef.current.add(card.id);
    setAnswer(choice ?? answer);
    setSelectedChoice(choice ?? submitted);
    setRevealed(true);
    setFeedback(correct ? 'correct' : 'incorrect');
    onUpdate(card.id, task.mode, correct);
    if (!correct) {
      const alreadyQueued = retryQueueRef.current.some(item => item.cardId === card.id && item.mode === task.mode);
      if (!alreadyQueued) retryQueueRef.current.push({ cardId: card.id, mode: task.mode, delay: 3 });
    }
    speak(target, answerLang);
    autoAdvanceTimerRef.current = setTimeout(() => {
      autoAdvanceTimerRef.current = null;
      nextCardRef.current();
    }, 3000);
  }

  function nextCard() {
    if (!card || !task) return;
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    const completed = batchCompleted + 1;
    setBatchCompleted(completed);
    if (completed >= Math.min(7, cards.length)) { setPaused(true); return; }
    clearAnswerState();
    if (!chooseRandomTask(card.id)) setPaused(true);
  }
  nextCardRef.current = nextCard;

  function continueLearning() {
    setBatchCompleted(0);
    setPaused(false);
    clearAnswerState();
    choiceAskedThisBatchRef.current.clear();
    chooseRandomTask();
  }

  function changeDirection(nextDirection: Direction) {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    onDirectionChange(nextDirection);
  }

  useEffect(() => () => {
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
  }, []);

  function insertLanguageCharacter(character: string) {
    const start = inputRef.current?.selectionStart ?? answer.length;
    const end = inputRef.current?.selectionEnd ?? start;
    const updated = `${answer.slice(0, start)}${character}${answer.slice(end)}`;
    setAnswer(updated);
    requestAnimationFrame(() => { inputRef.current?.focus(); inputRef.current?.setSelectionRange(start + 1, start + 1); });
  }

  const batchSize = Math.min(7, cards.length);
  const progress = (batchCompleted / batchSize) * 100;

  useEffect(() => {
    function handleLearnKey(event: KeyboardEvent) {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (paused) { continueLearning(); return; }
        if (revealed) nextCard();
        else if (task?.mode === 'type') reveal();
        return;
      }
      if (!revealed && task?.mode === 'choice' && /^[1-4]$/.test(event.key)) {
        const choice = choices[Number(event.key) - 1];
        if (choice) reveal(choice);
      }
    }
    window.addEventListener('keydown', handleLearnKey);
    return () => window.removeEventListener('keydown', handleLearnKey);
  }, [paused, revealed, task?.mode, answer, choices]);

  if (completedSet || setProgress.completed) return <main className="main-content quiz-content">
    <header className="quiz-header"><button className="back-button" onClick={onBack}><ChevronLeft size={18}/> {backLabel}</button></header>
    <section className="pause-card"><p className="eyebrow">Set complete</p><h1>Well done!</h1><p>You have correctly completed both multichoice and text entry for every card in this set.</p><button className="btn primary" onClick={onBack}>Return to {backLabel}</button></section>
  </main>;

  if (paused) return <main className="main-content quiz-content">
    <header className="quiz-header"><button className="back-button" onClick={onBack}><ChevronLeft size={18}/> {backLabel}</button></header>
    <section className="pause-card"><p className="eyebrow">Learning break</p><h1>{batchSize}-card sequence complete</h1><p>Would you like to continue learning or stop for now?</p><div className="pause-actions"><button className="btn secondary" onClick={onBack}>Stop</button><button className="btn primary" onClick={continueLearning}>Continue <ChevronRight size={18}/></button></div></section>
  </main>;

  return <main className="main-content quiz-content">
    <header className="quiz-header"><button className="back-button" onClick={onBack}><X size={18}/> Stop</button>
      <div className="direction-toggle">
        {enabledDirections['en-de'] && <button className={direction === 'en-de' ? 'selected' : ''} onClick={() => changeDirection('en-de')}>English → {languageNames[firstLanguage]}</button>}
        {enabledDirections['de-en'] && <button className={direction === 'de-en' ? 'selected' : ''} onClick={() => changeDirection('de-en')}>{languageNames[firstLanguage]} → English</button>}
      </div>
      <span className="card-counter">{batchCompleted + 1} / {batchSize}</span>
    </header>
    <div className="quiz-progress"><span style={{ width: `${progress}%` }} className="progress-bar"/><span className="progress-text">{batchCompleted} of {batchSize} cards completed</span></div>
    <section className="quiz-card">
      <div className="question-label">Translate this word {wasWrong && <span className="retest-badge">Retest</span>}</div>
      <div className="question-row"><h1>{question}</h1><button className="sound-button" onClick={() => speak(question, questionLang)}><Volume2 size={22}/></button></div>

      {task?.mode === 'choice' ? <div className="choice-grid">
        {choices.map((choice, choiceIndex) => {
          const choiceCorrect = isCorrect(choice, targetForChoices);
          const choiceClass = revealed ? (choiceCorrect ? 'correct-choice' : selectedChoice === choice ? 'incorrect-choice' : '') : '';
          return <button key={`${choice}-${choiceIndex}`} className={`answer-choice ${choiceClass}`} disabled={revealed} onClick={() => reveal(choice)}><span>{choiceIndex + 1}</span>{choice}</button>;
        })}
      </div> : <>
        <label className="answer-label" htmlFor="answer">Your answer</label>
        <input key={`${task?.cardId}-${task?.mode}-${direction}`} autoFocus ref={inputRef} id="answer" className={revealed ? `answer-input ${feedback}` : 'answer-input'} value={answer} disabled={revealed} onChange={e => setAnswer(e.target.value)} placeholder="Type the translation..."/>
        {direction === 'en-de' && <div className="language-keyboard" aria-label={`${languageNames[firstLanguage]} character keyboard`}>{languageCharacters[firstLanguage].map(character => <button key={character} type="button" onClick={() => insertLanguageCharacter(character)}>{character}</button>)}</div>}
        {!revealed && <button className="btn primary type-check" onClick={() => reveal()}>Check answer</button>}
      </>}

      {revealed && <div className={`answer-feedback ${feedback}`}><div><span>{feedback === 'correct' ? '✓ Correct' : 'Not quite — this word will return later'}</span><strong>{answerText}</strong></div><button className="sound-button" onClick={() => speak(answerText, answerLang)}><Volume2 size={22}/></button></div>}
      {revealed && <div className="quiz-actions single"><button className="btn primary check-button" onClick={nextCard}>Continue <ChevronRight size={18}/></button></div>}
    </section>
  </main>;
}

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<App />);
}
