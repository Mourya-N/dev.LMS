import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, ChevronLeft, CheckCircle2, Circle } from 'lucide-react';
import { getProblems } from '../../../services/coding-labs/problems';

// ─── Constants ───────────────────────────────────────────────────────────────

const difficultyColors = {
  EASY:   'bg-green-50 text-[#16A34A] border border-green-200',
  MEDIUM: 'bg-amber-50 text-[#D97706] border border-amber-200',
  HARD:   'bg-red-50 text-[#DC2626] border border-red-200',
};

// ─── Component ───────────────────────────────────────────────────────────────

export function FilteredProblemList({ filter: propFilter, onBackToHome, onProblemSelect }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Prefer filter passed as prop, then retrieve from location state, fallback to default
  const filter = propFilter || location.state?.filter || { type: 'all', value: '' };

  const handleBackToHome = onBackToHome || (() => navigate('/student/coding-lab'));
  const handleProblemSelect = onProblemSelect || ((id) => navigate(`/student/coding-lab/problems/${id}`));

  const [problems, setProblems] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState(filter.type === 'search' ? filter.value : '');
  const [difficulty, setDiff]   = useState('All');
  const [status, setStatus]     = useState('All');

  // Fetch problems on mount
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

  // Map home-page card labels → problem difficulty values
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
    // Pre-filter based on card clicked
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

    // User-adjustable filters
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
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B5CF6]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">

      {/* ── Top bar ── */}
      <header
        className="bg-white border-b border-gray-100 px-8 h-14 flex items-center gap-4 flex-shrink-0 sticky top-0 z-20"
        style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
      >
        {/* Back + Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            onClick={handleBackToHome}
            className="flex items-center gap-1.5 text-sm font-medium text-[#8B5CF6] hover:text-[#7C3AED] transition-colors flex-shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Coding Labs
          </button>

          <span className="text-gray-300 select-none">|</span>

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs text-gray-400 min-w-0">
            <button
              onClick={handleBackToHome}
              className="text-[#8B5CF6] hover:text-[#7C3AED] font-medium transition-colors flex-shrink-0"
            >
              Coding Labs
            </button>
            {filter.value && (
              <>
                <span className="text-gray-300">/</span>
                <span className="truncate text-gray-500 font-medium">{filter.value}</span>
              </>
            )}
          </nav>
        </div>

        {/* Right: search */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-1.5 text-sm bg-[#F3F4F6] border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/30 focus:border-[#8B5CF6] focus:bg-white w-48 transition-all"
            />
          </div>
        </div>
      </header>

      {/* ── Content ── */}
      <div className="flex-1 max-w-6xl mx-auto w-full px-8 py-8">

        {/* Section title */}
        <h1 className="text-xl font-bold text-gray-900 mb-6">{sectionTitle}</h1>

        {/* Filter chips row */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* Difficulty chips */}
          <div className="flex items-center gap-1.5">
            {['All', 'Easy', 'Medium', 'Hard'].map((d) => (
              <button
                key={d}
                onClick={() => setDiff(d)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  difficulty === d
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-[#8B5CF6]/40 hover:text-[#8B5CF6]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="w-px h-5 bg-gray-200" />

          {/* Status chips */}
          <div className="flex items-center gap-1.5">
            {['All', 'Solved', 'Unsolved'].map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  status === s
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-[#8B5CF6]/40 hover:text-[#8B5CF6]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Problem count */}
        <p className="text-xs text-gray-400 mb-3">{filtered.length} problem{filtered.length !== 1 ? 's' : ''} found</p>

        {/* Table */}
        <div
          className="bg-white rounded-xl overflow-hidden border border-gray-100"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        >
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide w-36">Status</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide w-16">#</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Title</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide w-28">Difficulty</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Tags</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-gray-400 text-sm">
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
                      className={`cursor-pointer transition-colors hover:bg-[#F9F7FF] ${
                        idx !== filtered.length - 1 ? 'border-b border-gray-50' : ''
                      }`}
                    >
                      {/* Status */}
                      <td className="py-4 px-5">
                        {problem.userStatus === 'solved' ? (
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                            <span>Solved</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
                            <Circle className="w-4 h-4 text-gray-300" />
                            <span>Not Solved</span>
                          </div>
                        )}
                      </td>

                      {/* # */}
                      <td className="py-4 px-5 text-gray-400 text-sm font-mono">{idx + 1}</td>

                      {/* Title */}
                      <td className="py-4 px-5">
                        <span className="text-gray-900 text-sm font-medium hover:text-[#8B5CF6] transition-colors">
                          {problem.title}
                        </span>
                      </td>

                      {/* Difficulty badge */}
                      <td className="py-4 px-5">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${difficultyColors[problem.difficulty] || 'bg-gray-100 text-gray-600'}`}>
                          {displayDifficulty}
                        </span>
                      </td>

                      {/* Tags */}
                      <td className="py-4 px-5">
                        <div className="flex flex-wrap gap-1.5">
                          {(problem.tags || []).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs"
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
  );
}
