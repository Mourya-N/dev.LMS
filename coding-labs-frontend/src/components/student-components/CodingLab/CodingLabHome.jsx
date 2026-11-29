import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import {
  Search, ChevronLeft, ChevronRight, ArrowRight,
  Coffee, Database,
  Star, TrendingUp, Zap,
  Link, Layers, GitBranch, RefreshCcw,
  LayoutGrid, ArrowUpDown, Hash, AlignLeft,
} from 'lucide-react';
import { getProblems } from '../../../services/coding-labs/problems';

// ─── Language SVG Icons (no text) ──────────────────────────────────────────

const PythonIcon = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M16 3C11.6 3 9 5 9 8v2.5h7v1H7.5C5.6 11.5 4 13.2 4 16.5c0 3.3 1.6 5 3.5 5H10v-2.2c0-2.5 1.8-4.3 4-4.3H19c2.5 0 4-1.6 4-4V8c0-3-2.6-5-7-5zm-2.5 3.5a1 1 0 110 2 1 1 0 010-2z"
      fill="currentColor"
    />
    <path
      d="M16 29c4.4 0 7-2 7-5v-2.5h-7v-1h8.5c1.9 0 3.5-1.7 3.5-5s-1.6-5-3.5-5H22v2.2c0 2.5-1.8 4.3-4 4.3H13c-2.5 0-4 1.6-4 4V24c0 3 2.6 5 7 5zm2.5-3.5a1 1 0 110-2 1 1 0 010 2z"
      fill="currentColor"
      opacity="0.65"
    />
  </svg>
);

const CIcon = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22 10.5A9 9 0 1 0 22 21.5"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

const CppIcon = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 40 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18 10.5A9 9 0 1 0 18 21.5"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <line x1="25" y1="13" x2="31" y2="13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="28" y1="10" x2="28" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="33" y1="13" x2="39" y2="13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="36" y1="10" x2="36" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const JSIcon = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="26" height="26" rx="4" fill="currentColor" opacity="0.15" />
    <rect x="3" y="3" width="26" height="26" rx="4" stroke="currentColor" strokeWidth="2" />
    <path
      d="M12 22v-8M12 22c0 2-1.2 3-3 3"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M20 14v5.5C20 21.4 18.9 22.5 17 22.5s-3-1.1-3-3"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

// ─── Data ───────────────────────────────────────────────────────────────────

const difficultyCards = [
  {
    level: 'Beginner',
    gradient: 'linear-gradient(135deg, #C4B5FD 0%, #A78BFA 50%, #8B5CF6 100%)',
    icon: Star,
    total: 24,
    solved: 4,
  },
  {
    level: 'Intermediate',
    gradient: 'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 50%, #7C3AED 100%)',
    icon: TrendingUp,
    total: 18,
    solved: 7,
  },
  {
    level: 'Advanced',
    gradient: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 50%, #4C1D95 100%)',
    icon: Zap,
    total: 15,
    solved: 2,
  },
];

const languageCards = [
  { name: 'Python', IconComponent: PythonIcon, total: 28, solved: 12 },
  { name: 'Java', IconComponent: ({ className }) => <Coffee className={className} />, total: 22, solved: 6 },
  { name: 'C', IconComponent: CIcon, total: 15, solved: 3 },
  { name: 'C++', IconComponent: CppIcon, total: 20, solved: 5 },
  { name: 'JavaScript', IconComponent: JSIcon, total: 25, solved: 8 },
  { name: 'SQL', IconComponent: ({ className }) => <Database className={className} />, total: 12, solved: 4 },
];

const conceptCards = [
  { name: 'Arrays & Strings', icon: AlignLeft, total: 20, solved: 8 },
  { name: 'Linked Lists', icon: Link, total: 15, solved: 3 },
  { name: 'Stacks & Queues', icon: Layers, total: 12, solved: 2 },
  { name: 'Trees & Graphs', icon: GitBranch, total: 18, solved: 5 },
  { name: 'Recursion & Backtracking', icon: RefreshCcw, total: 14, solved: 1 },
  { name: 'Dynamic Programming', icon: LayoutGrid, total: 16, solved: 2 },
  { name: 'Sorting & Searching', icon: ArrowUpDown, total: 18, solved: 6 },
  { name: 'Hashing', icon: Hash, total: 10, solved: 4 },
];

// ─── Sub-components ─────────────────────────────────────────────────────────

function DifficultyCard({ level, gradient, icon: Icon, total, solved, onClick }) {
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl p-6 text-left transition-all duration-200 hover:scale-[1.025] hover:shadow-xl"
      style={{ background: gradient, minHeight: 180, boxShadow: '0 4px 20px rgba(139,92,246,0.25)' }}
    >
      <div>
        <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-2">Difficulty</p>
        <p className="text-white font-bold leading-tight" style={{ fontSize: '22px' }}>{level}</p>
        <p className="text-white/80 text-sm mt-1">{total} Problems</p>
      </div>

      <div className="mt-6 space-y-1.5">
        <div className="flex justify-between text-xs text-white/70">
          <span>{solved}/{total} solved</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Icon bottom right */}
      <div className="absolute top-5 right-5 w-10 h-10 bg-white/15 group-hover:bg-white/25 rounded-xl flex items-center justify-center transition-all duration-200">
        <Icon className="w-5 h-5 text-white" />
      </div>
    </button>
  );
}

function LanguageCard({ name, IconComponent, total, solved, onClick }) {
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 w-44 bg-white rounded-xl p-4 text-center border border-gray-100 transition-all duration-200 hover:scale-[1.03] hover:shadow-md hover:border-[#8B5CF6]/20"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
    >
      <div className="w-14 h-14 rounded-xl bg-[#F3EEFF] flex items-center justify-center mb-3 mx-auto text-[#8B5CF6]">
        <IconComponent className="w-8 h-8" />
      </div>
      <p className="font-semibold text-gray-900 text-sm">{name}</p>
      <p className="text-gray-400 text-xs mt-0.5 mb-3">{total} Problems</p>
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-400">
          <span>{solved} solved</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: '#8B5CF6' }} />
        </div>
      </div>
    </button>
  );
}

function ConceptCard({ name, icon: Icon, total, solved, onClick }) {
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 w-48 bg-white rounded-xl p-4 text-center border border-gray-100 transition-all duration-200 hover:scale-[1.03] hover:shadow-md hover:border-[#8B5CF6]/20"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
    >
      <div className="w-14 h-14 rounded-xl bg-[#F3EEFF] flex items-center justify-center mb-3 mx-auto">
        <Icon className="w-6 h-6 text-[#8B5CF6]" />
      </div>
      <p className="font-semibold text-gray-900 text-sm leading-tight">{name}</p>
      <p className="text-gray-400 text-xs mt-0.5 mb-3">{total} Problems</p>
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-400">
          <span>{solved} solved</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: '#8B5CF6' }} />
        </div>
      </div>
    </button>
  );
}

function ScrollRow({ scrollRef, onLeft, onRight, children }) {
  return (
    <div className="relative px-5">
      <button
        onClick={onLeft}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50 hover:border-[#8B5CF6]/40 transition-colors"
      >
        <ChevronLeft className="w-4 h-4 text-gray-600" />
      </button>
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {children}
      </div>
      <button
        onClick={onRight}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50 hover:border-[#8B5CF6]/40 transition-colors"
      >
        <ChevronRight className="w-4 h-4 text-gray-600" />
      </button>
    </div>
  );
}

export function CodingLabHome({ onNavigateToList }) {
  const navigate = useNavigate();
  const { studentAuth } = useAuth();
  const studentName = studentAuth?.name || 'Student';
  const langScrollRef = useRef(null);
  const conceptScrollRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyStats, setDifficultyStats] = useState({ Beginner: { total: 0, solved: 0 }, Intermediate: { total: 0, solved: 0 }, Advanced: { total: 0, solved: 0 } });
  const [languageStats, setLanguageStats] = useState({ Python: { total: 0, solved: 0 }, Java: { total: 0, solved: 0 }, C: { total: 0, solved: 0 }, 'C++': { total: 0, solved: 0 }, JavaScript: { total: 0, solved: 0 }, SQL: { total: 0, solved: 0 } });
  const [conceptStats, setConceptStats] = useState({
    'Arrays & Strings': { total: 0, solved: 0 },
    'Linked Lists': { total: 0, solved: 0 },
    'Stacks & Queues': { total: 0, solved: 0 },
    'Trees & Graphs': { total: 0, solved: 0 },
    'Recursion & Backtracking': { total: 0, solved: 0 },
    'Dynamic Programming': { total: 0, solved: 0 },
    'Sorting & Searching': { total: 0, solved: 0 },
    'Hashing': { total: 0, solved: 0 }
  });

  useEffect(() => {
    let active = true;
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await getProblems({ size: 1000 });
        const problems = res.data?.data?.content || [];
        
        if (!active) return;

        // Initialize counters
        const diffs = {
          Beginner: { total: 0, solved: 0 },
          Intermediate: { total: 0, solved: 0 },
          Advanced: { total: 0, solved: 0 }
        };
        const langs = {
          Python: { total: 0, solved: 0 },
          Java: { total: 0, solved: 0 },
          C: { total: 0, solved: 0 },
          'C++': { total: 0, solved: 0 },
          JavaScript: { total: 0, solved: 0 },
          SQL: { total: 0, solved: 0 }
        };
        const concepts = {
          'Arrays & Strings': { total: 0, solved: 0 },
          'Linked Lists': { total: 0, solved: 0 },
          'Stacks & Queues': { total: 0, solved: 0 },
          'Trees & Graphs': { total: 0, solved: 0 },
          'Recursion & Backtracking': { total: 0, solved: 0 },
          'Dynamic Programming': { total: 0, solved: 0 },
          'Sorting & Searching': { total: 0, solved: 0 },
          'Hashing': { total: 0, solved: 0 }
        };

        problems.forEach(p => {
          const isSolved = p.userStatus === 'solved';

          // Difficulty
          let diffKey = 'Beginner';
          if (p.difficulty === 'MEDIUM') diffKey = 'Intermediate';
          else if (p.difficulty === 'HARD') diffKey = 'Advanced';

          diffs[diffKey].total++;
          if (isSolved) diffs[diffKey].solved++;

          // Languages
          const allowed = p.allowedLanguages || [];
          allowed.forEach(langCode => {
            let langKey = null;
            if (langCode === 'PYTHON') langKey = 'Python';
            else if (langCode === 'JAVA') langKey = 'Java';
            else if (langCode === 'C') langKey = 'C';
            else if (langCode === 'CPP') langKey = 'C++';
            else if (langCode === 'JAVASCRIPT') langKey = 'JavaScript';
            else if (langCode === 'SQL') langKey = 'SQL';

            if (langKey && langs[langKey]) {
              langs[langKey].total++;
              if (isSolved) langs[langKey].solved++;
            }
          });

          // Concepts / Tags
          const tags = (p.tags || []).map(t => t.toLowerCase());
          
          const matchConcept = (conceptName, checkFn) => {
            if (checkFn(tags)) {
              concepts[conceptName].total++;
              if (isSolved) concepts[conceptName].solved++;
            }
          };

          matchConcept('Arrays & Strings', (t) => t.some(x => x.includes('array') || x.includes('string')));
          matchConcept('Linked Lists', (t) => t.some(x => x.includes('link') || x.includes('list')));
          matchConcept('Stacks & Queues', (t) => t.some(x => x.includes('stack') || x.includes('queue')));
          matchConcept('Trees & Graphs', (t) => t.some(x => x.includes('tree') || x.includes('graph') || x === 'dfs' || x === 'bfs'));
          matchConcept('Recursion & Backtracking', (t) => t.some(x => x.includes('recur') || x.includes('backtrack')));
          matchConcept('Dynamic Programming', (t) => t.some(x => x.includes('dynamic') || x === 'dp'));
          matchConcept('Sorting & Searching', (t) => t.some(x => x.includes('sort') || x.includes('search')));
          matchConcept('Hashing', (t) => t.some(x => x.includes('hash')));
        });

        setDifficultyStats(diffs);
        setLanguageStats(langs);
        setConceptStats(concepts);
      } catch (err) {
        console.error('Failed to fetch dashboard progress stats:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchStats();
    return () => { active = false; };
  }, []);

  const displayDifficultyCards = [
    {
      level: 'Beginner',
      gradient: 'linear-gradient(135deg, #C4B5FD 0%, #A78BFA 50%, #8B5CF6 100%)',
      icon: Star,
      total: difficultyStats.Beginner.total,
      solved: difficultyStats.Beginner.solved,
    },
    {
      level: 'Intermediate',
      gradient: 'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 50%, #7C3AED 100%)',
      icon: TrendingUp,
      total: difficultyStats.Intermediate.total,
      solved: difficultyStats.Intermediate.solved,
    },
    {
      level: 'Advanced',
      gradient: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 50%, #4C1D95 100%)',
      icon: Zap,
      total: difficultyStats.Advanced.total,
      solved: difficultyStats.Advanced.solved,
    },
  ];

  const displayLanguageCards = [
    { name: 'Python', IconComponent: PythonIcon, total: languageStats.Python.total, solved: languageStats.Python.solved },
    { name: 'Java', IconComponent: ({ className }) => <Coffee className={className} />, total: languageStats.Java.total, solved: languageStats.Java.solved },
    { name: 'C', IconComponent: CIcon, total: languageStats.C.total, solved: languageStats.C.solved },
    { name: 'C++', IconComponent: CppIcon, total: languageStats['C++'].total, solved: languageStats['C++'].solved },
    { name: 'JavaScript', IconComponent: JSIcon, total: languageStats.JavaScript.total, solved: languageStats.JavaScript.solved },
    { name: 'SQL', IconComponent: ({ className }) => <Database className={className} />, total: languageStats.SQL.total, solved: languageStats.SQL.solved },
  ];

  const displayConceptCards = [
    { name: 'Arrays & Strings', icon: AlignLeft, total: conceptStats['Arrays & Strings'].total, solved: conceptStats['Arrays & Strings'].solved },
    { name: 'Linked Lists', icon: Link, total: conceptStats['Linked Lists'].total, solved: conceptStats['Linked Lists'].solved },
    { name: 'Stacks & Queues', icon: Layers, total: conceptStats['Stacks & Queues'].total, solved: conceptStats['Stacks & Queues'].solved },
    { name: 'Trees & Graphs', icon: GitBranch, total: conceptStats['Trees & Graphs'].total, solved: conceptStats['Trees & Graphs'].solved },
    { name: 'Recursion & Backtracking', icon: RefreshCcw, total: conceptStats['Recursion & Backtracking'].total, solved: conceptStats['Recursion & Backtracking'].solved },
    { name: 'Dynamic Programming', icon: LayoutGrid, total: conceptStats['Dynamic Programming'].total, solved: conceptStats['Dynamic Programming'].solved },
    { name: 'Sorting & Searching', icon: ArrowUpDown, total: conceptStats['Sorting & Searching'].total, solved: conceptStats['Sorting & Searching'].solved },
    { name: 'Hashing', icon: Hash, total: conceptStats['Hashing'].total, solved: conceptStats['Hashing'].solved },
  ];

  const scroll = (ref, dir) => {
    ref.current?.scrollBy({ left: dir === 'left' ? -460 : 460, behavior: 'smooth' });
  };

  const goToList = (filter) => {
    if (onNavigateToList) {
      onNavigateToList(filter);
    } else {
      navigate('/student/coding-lab/problems', { state: { filter } });
    }
  };

  const handleSearchSubmit = () => {
    if (!searchQuery.trim()) return;
    goToList({ type: 'search', value: searchQuery.trim(), label: `Search: ${searchQuery.trim()}` });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B5CF6]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">

      {/* ── Page header with integrated search ── */}
      <div className="bg-white border-b border-gray-100" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <div className="max-w-6xl mx-auto px-10 py-10">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-700 text-xl sm:text-2xl font-semibold mb-6">
                Welcome, {studentName}! Sharpen your skills — one problem at a time
              </p>
            </div>
            <button
              onClick={() => navigate('/student/coding-lab/labs')}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#F3EEFF] text-[#8B5CF6] hover:bg-[#8B5CF6] hover:text-white transition-all rounded-xl text-sm font-semibold border border-transparent shadow-sm hover:shadow active:scale-95 cursor-pointer"
            >
              <span>My Lab Assignments</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search problems, languages, concepts…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearchSubmit();
                }
              }}
              className="w-full pl-12 pr-5 py-3 bg-[#F3F4F6] border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/30 focus:border-[#8B5CF6] focus:bg-white transition-all placeholder:text-gray-400"
            />
          </div>
        </div>
      </div>

      {/* ── Scrollable content ── */}
      <div className="max-w-6xl mx-auto px-10 py-10 space-y-12">

        {/* Section 1 — Explore by Difficulty */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Explore by Difficulty</h2>
            <button
              onClick={() => goToList({ type: 'all', value: '', label: 'All Problems' })}
              className="flex items-center gap-1 text-sm font-medium text-[#8B5CF6] hover:text-[#7C3AED] transition-colors"
            >
              See All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-5">
            {displayDifficultyCards.map((card) => (
              <DifficultyCard
                key={card.level}
                {...card}
                onClick={() => goToList({ type: 'difficulty', value: card.level, label: `${card.level} Problems` })}
              />
            ))}
          </div>
        </section>

        {/* Section 2 — Explore by Language */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Explore by Language</h2>
            <button
              onClick={() => goToList({ type: 'all', value: '', label: 'All Problems' })}
              className="flex items-center gap-1 text-sm font-medium text-[#8B5CF6] hover:text-[#7C3AED] transition-colors"
            >
              See All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ScrollRow
            scrollRef={langScrollRef}
            onLeft={() => scroll(langScrollRef, 'left')}
            onRight={() => scroll(langScrollRef, 'right')}
          >
            {displayLanguageCards.map((card) => (
              <LanguageCard
                key={card.name}
                {...card}
                onClick={() => goToList({ type: 'language', value: card.name, label: `${card.name} Problems` })}
              />
            ))}
          </ScrollRow>
        </section>

        {/* Section 3 — Explore by Concept */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-900">Explore by Concept</h2>
            <button
              onClick={() => goToList({ type: 'all', value: '', label: 'All Problems' })}
              className="flex items-center gap-1 text-sm font-medium text-[#8B5CF6] hover:text-[#7C3AED] transition-colors"
            >
              See All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ScrollRow
            scrollRef={conceptScrollRef}
            onLeft={() => scroll(conceptScrollRef, 'left')}
            onRight={() => scroll(conceptScrollRef, 'right')}
          >
            {displayConceptCards.map((card) => (
              <ConceptCard
                key={card.name}
                {...card}
                onClick={() => goToList({ type: 'concept', value: card.name, label: card.name })}
              />
            ))}
          </ScrollRow>
        </section>

      </div>
    </div>
  );
}
