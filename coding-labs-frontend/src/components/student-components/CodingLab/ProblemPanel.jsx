import { useState, useEffect } from 'react';
import { getEditorial } from '../../../services/coding-labs/problems';
import { getMySubmissions } from '../../../services/coding-labs/submissions';
import { RefreshCw } from 'lucide-react';

const FRIENDLY_LANGUAGES = {
  PYTHON: 'Python',
  JAVA: 'Java',
  JAVASCRIPT: 'JavaScript',
  C: 'C',
  CPP: 'C++',
  SQL: 'SQL'
};

const FRIENDLY_VERDICTS = {
  ACCEPTED: 'Accepted',
  WRONG_ANSWER: 'Wrong Answer',
  COMPILATION_ERROR: 'Compilation Error',
  RUNTIME_ERROR: 'Runtime Error',
  TIME_LIMIT_EXCEEDED: 'Time Limit Exceeded',
  MEMORY_LIMIT_EXCEEDED: 'Memory Limit Exceeded',
  PENDING: 'Pending',
};

const verdictColors = {
  ACCEPTED: 'text-green-600 font-semibold',
  WRONG_ANSWER: 'text-red-600 font-semibold',
  COMPILATION_ERROR: 'text-orange-600 font-semibold',
  RUNTIME_ERROR: 'text-red-600 font-semibold',
  TIME_LIMIT_EXCEEDED: 'text-amber-600 font-semibold',
  MEMORY_LIMIT_EXCEEDED: 'text-amber-600 font-semibold',
  PENDING: 'text-gray-500 animate-pulse font-medium',
};

export function ProblemPanel({ problem }) {
  const [activeTab, setActiveTab] = useState('description');

  // Solutions state
  const [solutions, setSolutions] = useState(null);
  const [selectedSolutionLang, setSelectedSolutionLang] = useState('');
  const [loadingSolutions, setLoadingSolutions] = useState(false);
  const [solutionsError, setSolutionsError] = useState(null);

  // Submissions state
  const [submissions, setSubmissions] = useState(null);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [submissionsError, setSubmissionsError] = useState(null);

  const difficultyColors = {
    EASY: "bg-green-100 text-[#16A34A]",
    MEDIUM: "bg-amber-100 text-[#D97706]",
    HARD: "bg-red-100 text-[#DC2626]"
  };

  const displayDifficulty = problem?.difficulty === 'EASY' ? 'Easy' : problem?.difficulty === 'MEDIUM' ? 'Medium' : 'Hard';

  // Load solutions if tab clicked
  useEffect(() => {
    if (activeTab === 'solutions' && !solutions && problem?.id) {
      fetchEditorialSolutions();
    }
  }, [activeTab, problem?.id]);

  // Load submissions if tab clicked
  useEffect(() => {
    if (activeTab === 'submissions' && !submissions && problem?.id) {
      fetchUserSubmissions();
    }
  }, [activeTab, problem?.id]);

  const fetchEditorialSolutions = async () => {
    try {
      setLoadingSolutions(true);
      setSolutionsError(null);
      const res = await getEditorial(problem.id);
      const data = res.data?.data || {};
      setSolutions(data);
      const keys = Object.keys(data);
      if (keys.length > 0) {
        setSelectedSolutionLang(keys[0]);
      }
    } catch (err) {
      console.error('Failed to fetch editorial:', err);
      setSolutionsError(err.response?.data?.message || 'You must submit code first before viewing editorial solutions.');
    } finally {
      setLoadingSolutions(false);
    }
  };

  const fetchUserSubmissions = async () => {
    try {
      setLoadingSubmissions(true);
      setSubmissionsError(null);
      const res = await getMySubmissions(problem.id);
      setSubmissions(res.data || []);
    } catch (err) {
      console.error('Failed to fetch user submissions:', err);
      setSubmissionsError('Failed to load submission history.');
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Tabs */}
      <div className="border-b border-gray-200 px-4 flex-shrink-0">
        <div className="flex gap-6">
          {['description', 'solutions', 'submissions'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 text-sm capitalize relative font-medium transition-colors ${
                activeTab === tab ? 'text-[#8B5CF6]' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8B5CF6]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'description' && problem && (
          <div className="space-y-6">
            {/* Title and badges */}
            <div>
              <h1 className="font-bold text-gray-900 mb-3" style={{ fontSize: '20px' }}>{problem.title}</h1>
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${difficultyColors[problem.difficulty] || 'bg-gray-100 text-gray-600'}`}>
                  {displayDifficulty}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(problem.tags || []).map((tag) => (
                  <span key={tag} className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="text-gray-700 whitespace-pre-wrap" style={{ lineHeight: '1.7' }}>
              {problem.description}
            </div>

            {/* Examples */}
            <div className="space-y-4">
              {(problem.examples || []).map((example, idx) => (
                <div key={idx} className="space-y-2">
                  <h3 className="font-semibold text-gray-900">Example {idx + 1}:</h3>
                  <div className="bg-[#F3F4F6] rounded-lg p-4 font-mono text-sm space-y-2 border border-gray-200">
                    <div><strong>Input:</strong> {example.input}</div>
                    <div><strong>Output:</strong> {example.output}</div>
                    {example.explanation && (
                      <div><strong>Explanation:</strong> {example.explanation}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Constraints */}
            {problem.constraints && problem.constraints.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Constraints:</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  {problem.constraints.map((constraint, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span>•</span>
                      <span>{constraint}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'solutions' && (
          <div className="space-y-4">
            {loadingSolutions ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B5CF6]"></div>
              </div>
            ) : solutionsError ? (
              <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-xs">
                {solutionsError}
              </div>
            ) : solutions && Object.keys(solutions).length > 0 ? (
              <>
                {/* Language dropdown */}
                <div className="flex items-center gap-4 pb-4 border-b border-gray-200">
                  <label className="text-sm text-gray-600">Language:</label>
                  <select
                    value={selectedSolutionLang}
                    onChange={(e) => setSelectedSolutionLang(e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
                  >
                    {Object.keys(solutions).map((lang) => (
                      <option key={lang} value={lang}>
                        {FRIENDLY_LANGUAGES[lang] || lang}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Solution code block */}
                <div className="bg-[#F3F4F6] rounded-lg p-4 border border-gray-200">
                  <div className="text-xs text-gray-500 mb-2">{FRIENDLY_LANGUAGES[selectedSolutionLang] || selectedSolutionLang}</div>
                  <pre className="text-sm text-gray-800 font-mono whitespace-pre-wrap">
                    {solutions[selectedSolutionLang]}
                  </pre>
                </div>
              </>
            ) : (
              <div className="text-gray-400 text-center py-12 text-sm">
                No solutions uploaded for this problem yet.
              </div>
            )}
          </div>
        )}

        {activeTab === 'submissions' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900 text-sm">Your Submissions</h3>
              <button
                onClick={fetchUserSubmissions}
                disabled={loadingSubmissions}
                className="text-xs text-[#8B5CF6] hover:text-[#7C3AED] disabled:text-gray-400 transition-colors font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingSubmissions ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {loadingSubmissions ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B5CF6]"></div>
              </div>
            ) : submissionsError ? (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 text-xs">
                {submissionsError}
              </div>
            ) : submissions && submissions.length > 0 ? (
              <table className="w-full text-sm">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 text-gray-600 font-medium">Timestamp</th>
                    <th className="text-left py-3 text-gray-600 font-medium">Language</th>
                    <th className="text-left py-3 text-gray-600 font-medium">Verdict</th>
                    <th className="text-left py-3 text-gray-600 font-medium">Runtime</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub) => (
                    <tr key={sub.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-3 text-gray-700">{formatDate(sub.createdAt)}</td>
                      <td className="py-3 text-gray-700">{FRIENDLY_LANGUAGES[sub.language] || sub.language}</td>
                      <td className="py-3">
                        <span className={verdictColors[sub.verdict] || 'text-gray-600'}>
                          {FRIENDLY_VERDICTS[sub.verdict] || sub.verdict}
                        </span>
                      </td>
                      <td className="py-3 text-gray-700">
                        {sub.runtimeMs !== null && sub.runtimeMs !== undefined ? `${sub.runtimeMs}ms` : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-gray-400 text-center py-12 text-sm">
                No submissions yet. Write code and submit!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
