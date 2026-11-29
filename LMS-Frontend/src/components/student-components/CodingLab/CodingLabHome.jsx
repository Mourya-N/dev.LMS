import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import {
  Search, ChevronLeft, ChevronRight, ArrowRight,
  Coffee, Database,
  Star, TrendingUp, Zap,
  Link, Layers, GitBranch, RefreshCcw,
  LayoutGrid, ArrowUpDown, Hash, AlignLeft, Code2,
} from 'lucide-react';
import { getProblems } from '../../../services/CodingLabService';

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
    gradient: 'linear-gradient(135deg, #818CF8 0%, #6366F1 50%, #4F46E5 100%)',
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
    gradient: 'linear-gradient(135deg, #F472B6 0%, #EC4899 50%, #BE185D 100%)',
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
  
  // Custom bento gradient class based on level name
  let levelGrad = "from-emerald-500 to-teal-600";
  let levelGlow = "rgba(16,185,129,0.05)";
  if (level === "Intermediate") {
    levelGrad = "from-violet-500 to-indigo-600";
    levelGlow = "rgba(139,92,246,0.05)";
  } else if (level === "Advanced") {
    levelGrad = "from-amber-500 to-rose-600";
    levelGlow = "rgba(245,158,11,0.05)";
  }

  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col justify-between overflow-hidden rounded-[32px] p-6 text-left transition-all duration-300 hover:-translate-y-1 cursor-pointer border border-white/10"
      style={{ 
        background: gradient || 'var(--primary)',
        minHeight: 190, 
        boxShadow: `0 8px 30px ${levelGlow}` 
      }}
    >
      {/* Decorative background overlay */}
      <div className={`absolute -bottom-8 -left-8 w-24 h-24 rounded-full bg-gradient-to-br ${levelGrad} opacity-30 blur-xl group-hover:scale-150 transition-transform duration-500`} />

      <div>
        <p className="text-white/70 text-[10px] font-bold uppercase tracking-[0.2em] mb-1.5">Difficulty</p>
        <p className="text-white font-bold leading-tight text-xl sm:text-2xl">{level}</p>
        <p className="text-white/80 text-xs font-semibold mt-1">{total} Problems Available</p>
      </div>

      <div className="mt-6 space-y-2 relative z-10">
        <div className="flex justify-between text-[10px] font-bold text-white/95 uppercase tracking-wider">
          <span>{solved} / {total} Solved</span>
          <span>{pct}% Done</span>
        </div>
        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Icon top right widget */}
      <div className="absolute top-5 right-5 w-11 h-11 bg-white/10 backdrop-blur-md group-hover:bg-white/25 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-inner">
        <Icon className="w-5.5 h-5.5 text-white" />
      </div>
    </button>
  );
}

function LanguageCard({ name, IconComponent, total, solved, onClick }) {
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 w-44 rounded-[28px] border border-slate-200 bg-white p-5 text-left flex flex-col justify-between hover:-translate-y-1 hover:shadow-md transition-all duration-300 cursor-pointer"
      style={{ minHeight: 185 }}
    >
      <div>
        <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center mb-4 text-primary group-hover:scale-110 transition-transform duration-350">
          <IconComponent className="w-6 h-6" />
        </div>
        <p className="font-bold text-slate-800 text-sm leading-snug">{name}</p>
        <p className="text-slate-400 text-[11px] font-semibold mt-0.5">{total} Problems</p>
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          <span>{solved} Solved</span>
          <span className="text-primary">{pct}%</span>
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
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
      className="flex-shrink-0 w-48 rounded-[28px] border border-slate-200 bg-white p-5 text-left flex flex-col justify-between hover:-translate-y-1 hover:shadow-md transition-all duration-300 cursor-pointer"
      style={{ minHeight: 185 }}
    >
      <div>
        <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center mb-4 text-primary">
          <Icon className="w-5.5 h-5.5" />
        </div>
        <p className="font-bold text-slate-800 text-sm leading-snug truncate">{name}</p>
        <p className="text-slate-400 text-[11px] font-semibold mt-0.5">{total} Problems</p>
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          <span>{solved} Solved</span>
          <span className="text-primary">{pct}%</span>
        </div>
        <div className="h-1.5 bg-gray-100/80 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-violet-500 to-indigo-600 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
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
      gradient: 'linear-gradient(135deg, #818CF8 0%, #6366F1 50%, #4F46E5 100%)',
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
      gradient: 'linear-gradient(135deg, #F472B6 0%, #EC4899 50%, #BE185D 100%)',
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center animate-pulse shadow-lg shadow-violet-500/30">
            <Search className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm font-medium text-gray-500">Loading your lab…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        {/* ── Page Header Bento Widget ── */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-8 sm:p-10 shadow-sm relative overflow-hidden">
          {/* Subtle glowing orb */}
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/70 bg-primary/5 border border-primary/20 px-3 py-1 rounded-full w-max">
                Coding Lab
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight leading-tight">
                Welcome back, {studentName}!
              </h1>
              <p className="text-sm font-medium text-slate-500 max-w-xl">
                Sharpen your logic, conquer complex algorithms, and track your progress across multiple languages.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
              {/* Practice — free-form IDE */}
              <button
                onClick={() => navigate('/student/coding-lab/practice')}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer active:scale-95 transition-all"
                style={{
                  background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                  color: '#ffffff',
                  boxShadow: '0 4px 14px rgba(139,92,246,0.35)',
                }}
              >
                <Code2 className="w-4 h-4" />
                Practice
              </button>

              {/* My Lab Assignments */}
              <button
                onClick={() => navigate('/student/coding-lab/labs')}
                className="shrink-0 flex items-center justify-center gap-2.5 px-6 py-3.5 bg-primary hover:bg-primary/95 text-white active:scale-95 transition-all rounded-xl text-sm font-bold shadow-sm cursor-pointer"
              >
                <span>My Lab Assignments</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative max-w-2xl mt-8 z-10">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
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
              className="w-full pl-12 pr-5 py-3.5 bg-white border border-slate-200 rounded-xl text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-slate-400 font-medium text-slate-800"
            />
          </div>
        </div>

        {/* ── Grid content ── */}
        <div className="space-y-10">

          {/* Section 1 — Explore by Difficulty */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">Explore by Difficulty</h2>
              </div>
              <button
                onClick={() => goToList({ type: 'all', value: '', label: 'All Problems' })}
                className="flex items-center gap-1 text-[10px] font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-[0.2em]"
              >
                See All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">Explore by Language</h2>
              </div>
              <button
                onClick={() => goToList({ type: 'all', value: '', label: 'All Problems' })}
                className="flex items-center gap-1 text-[10px] font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-[0.2em]"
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
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">Explore by Concept</h2>
              </div>
              <button
                onClick={() => goToList({ type: 'all', value: '', label: 'All Problems' })}
                className="flex items-center gap-1 text-[10px] font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-[0.2em]"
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
    </div>
  );
}
