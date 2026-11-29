import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import CodingLab from './components/student-components/CodingLab/index';
import CodingLabAdmin from './components/orgadmin-components/Codinglab-management/index';

function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Coding Labs</h1>
        <p className="text-gray-500 mb-6">Standalone frontend module distribution package.</p>
        
        <div className="flex flex-col gap-4">
          <Link
            to="/student/coding-lab"
            className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-all shadow-sm shadow-purple-200"
          >
            Enter Student Workspace
          </Link>
          <Link
            to="/orgadmin/coding-lab"
            className="w-full py-3 px-4 border border-gray-200 hover:border-purple-600 hover:text-purple-600 text-gray-700 bg-white rounded-xl font-semibold transition-all"
          >
            Enter Admin Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/student/coding-lab/*" element={<CodingLab />} />
        <Route path="/orgadmin/coding-lab/*" element={<CodingLabAdmin />} />
      </Routes>
    </AuthProvider>
  );
}
