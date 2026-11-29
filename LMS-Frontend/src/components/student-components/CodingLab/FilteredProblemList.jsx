import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, ChevronLeft, CheckCircle2, Circle } from 'lucide-react';
import { getProblems } from '../../../services/CodingLabService';

const difficultyColors = {
  EASY:   'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
  MEDIUM: 'bg-amber-50 text-amber-600 border border-amber-100/50',
  HARD:   'bg-rose-50 text-rose-600 border border-rose-100/50',
};

export function FilteredProblemList({ filter: propFilter, onBackToHome, onProblemSelect }) {
  const location = useLocation();
  const navigate = useNavigate();

  const filter = propFilter || location.state?.filter || { type: 'all', value: '' };

  const handleBackToHome = onBackToHome || (() => navigate('/student/coding-lab'));
  const handleProblemSelect = onProblemSelect || ((id) => navigate(`/student/coding-lab/problems/${id}`));

  const [problems, setProblems] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState(filter.type === 'search' ? filter.value : '');
  const [difficulty, setDiff]   = useState('All');
  const [status, setStatus]     = useState('All');

  useEffect(() => {
    let active = true;
    const fetchProblems = async () => {
      try {
        setLoading(true);
        const res = await getProblems({ size: 1000 });
        if (active) {
          setProblems(res.data?.data?.content || []);
        }
      } catch (err) {
        console.error('Failed to fetch problems:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProblems();
    return () => { active = false; };
  }, []);

  const DIFFICULTY_MAP = {
    Beginner:     'EASY',
    Intermediate: 'MEDIUM',
    Advanced:     'HARD',
  };

  const MAPPED_LANGUAGE = {
    Python: 'PYTHON',
    Java: 'JAVA',
    C: 'C',
    'C++': 'CPP',
    JavaScript: 'JAVASCRIPT',
    SQL: 'SQL',
  };

  const matchConceptTag = (concept, tags) => {
    const lowerTags = (tags || []).map(t => t.toLowerCase());
    if (concept === 'Arrays & Strings') return lowerTags.some(x => x.includes('array') || x.includes('string'));
    if (concept === 'Linked Lists') return lowerTags.some(x => x.includes('link') || x.includes('list'));
    if (concept === 'Stacks & Queues') return lowerTags.some(x => x.includes('stack') || x.includes('queue'));
    if (concept === 'Trees & Graphs') return lowerTags.some(x => x.includes('tree') || x.includes('graph') || x === 'dfs' || x === 'bfs');
    if (concept === 'Recursion & Backtracking') return lowerTags.some(x => x.includes('recur') || x.includes('backtrack'));
    if (concept === 'Dynamic Programming') return lowerTags.some(x => x.includes('dynamic') || x === 'dp');
    if (concept === 'Sorting & Searching') return lowerTags.some(x => x.includes('sort') || x.includes('search'));
    if (concept === 'Hashing') return lowerTags.some(x => x.includes('hash'));
    return false;
  };

  const filtered = problems.filter((p) => {
    if (filter.type === 'difficulty' && filter.value) {
      const mappedDifficulty = DIFFICULTY_MAP[filter.value] || filter.value;
      if (p.difficulty !== mappedDifficulty) return false;
    }
    if (filter.type === 'language' && filter.value) {
      const mappedLang = MAPPED_LANGUAGE[filter.value];
      if (!p.allowedLanguages?.includes(mappedLang)) return false;
    }
    if (filter.type === 'concept' && filter.value) {
      if (!matchConceptTag(filter.value, p.tags)) return false;
    }

    if (difficulty !== 'All' && p.difficulty !== difficulty.toUpperCase()) return false;
    if (status !== 'All') {
      const isSolved = p.userStatus === 'solved';
      if (status === 'Solved' && !isSolved) return false;
      if (status === 'Unsolved' && isSolved) return false;
    }
    if (search && !p.title.toLowerCase().includes(search.toLowerCase()) &&
        !p.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))) return false;

    return true;
  });

  const sectionTitle =
    filter.type === 'difficulty' ? `${filter.value} Problems`
    : filter.type === 'language'  ? `${filter.value} Problems`
    : filter.type === 'concept'   ? filter.value
    : filter.type === 'search'    ? 'Search Results'
    : 'All Problems';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center animate-pulse border border-primary/10 text-primary">
            <Search className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Loading problem list…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        
        {/* ── Top bar Bento widget ── */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

          {/* Back + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0 flex-1 relative z-10">
            <button
              onClick={handleBackToHome}
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-primary hover:text-primary/80 transition-colors flex-shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            <span className="text-slate-200 select-none">|</span>

            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] min-w-0">
              <button
                onClick={handleBackToHome}
                className="text-primary hover:text-primary/80 transition-colors flex-shrink-0"
              >
                Coding Labs
              </button>
              {filter.value && (
                <>
                  <span className="text-slate-350">/</span>
                  <span className="truncate text-slate-500 font-semibold">{filter.value}</span>
                </>
              )}
            </nav>
          </div>

          {/* Right: search widget */}
          <div className="flex items-center gap-3 flex-shrink-0 relative z-10 w-full md:w-auto">
            <div className="relative w-full md:w-56">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search problems…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Section title & filters widget */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight leading-none">{sectionTitle}</h1>
              <p className="text-xs font-semibold text-slate-450 mt-1">{filtered.length} problem{filtered.length !== 1 ? 's' : ''} found</p>
            </div>

            {/* Filter chips row */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Difficulty chips */}
              <div className="flex items-center gap-1.5">
                {['All', 'Easy', 'Medium', 'Hard'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDiff(d)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      difficulty === d
                        ? 'bg-primary border-primary text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-primary/5 hover:text-primary hover:border-primary/20'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              <div className="w-px h-5 bg-slate-200 hidden sm:block" />

              {/* Status chips */}
              <div className="flex items-center gap-1.5">
                {['All', 'Solved', 'Unsolved'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      status === s
                        ? 'bg-primary border-primary text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-primary/5 hover:text-primary hover:border-primary/20'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Table Container Bento card */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-36">Status</th>
                  <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-16">#</th>
                  <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">Title</th>
                  <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-28">Difficulty</th>
                  <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">Tags</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-slate-400 text-sm font-semibold">
                      No problems match your filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((problem, idx) => {
                    const displayDifficulty = problem.difficulty === 'EASY' ? 'Easy' : problem.difficulty === 'MEDIUM' ? 'Medium' : 'Hard';
                    return (
                      <tr
                        key={problem.id}
                        onClick={() => handleProblemSelect(problem.id)}
                        className="cursor-pointer hover:bg-slate-50/50 transition-all duration-300"
                      >
                        {/* Status */}
                        <td className="py-4.5 px-6">
                          {problem.userStatus === 'solved' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-600 bg-emerald-50 border border-emerald-100/50 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              <span>Solved</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full">
                              <Circle className="w-3.5 h-3.5 text-slate-300" />
                              <span>Not Solved</span>
                            </span>
                          )}
                        </td>

                        {/* # */}
                        <td className="py-4.5 px-6 text-slate-400 text-sm font-semibold font-mono">{idx + 1}</td>

                        {/* Title */}
                        <td className="py-4.5 px-6">
                          <span className="text-slate-800 text-sm font-semibold hover:text-primary transition-colors">
                            {problem.title}
                          </span>
                        </td>

                        {/* Difficulty badge */}
                        <td className="py-4.5 px-6">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${difficultyColors[problem.difficulty] || 'bg-slate-100 text-slate-600'}`}>
                            {displayDifficulty}
                          </span>
                        </td>

                        {/* Tags */}
                        <td className="py-4.5 px-6">
                          <div className="flex flex-wrap gap-1.5">
                            {(problem.tags || []).map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-xxs font-semibold uppercase tracking-wider"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
