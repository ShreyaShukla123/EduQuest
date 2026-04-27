import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import Levels from './pages/Levels';
import LevelQuiz from './pages/LevelQuiz';
import Materials from './pages/Materials';
import ReportCard from './pages/ReportCard';
import Chat from './pages/Chat';
import Badges from './pages/Badges';
import Games from './pages/Games';
import MemoryGame from './pages/games/MemoryGame';
import WordScramble from './pages/games/WordScramble';
import MathPuzzle from './pages/games/MathPuzzle';
import Hangman from './pages/games/Hangman';
import NumberSort from './pages/games/NumberSort';
import NormalTests from './pages/NormalTests';
import GamifiedTests from './pages/GamifiedTests';
import FeedbackForm from './pages/FeedbackForm';

function PrivateRoute({ children, teacherOnly = false, studentOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">🎮 Loading EduQuest...</div>;
  if (!user) return <Navigate to="/login" />;
  if (teacherOnly && user.role !== 'teacher') return <Navigate to="/" />;
  if (studentOnly && user.role !== 'student') return <Navigate to="/teacher" />;
  return children;
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">🎮 Loading EduQuest...</div>;
  if (!user) return <Navigate to="/login" />;
  return user.role === 'teacher' ? <Navigate to="/teacher" /> : <StudentDashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Root — role-based */}
          <Route path="/" element={<RootRedirect />} />

          {/* Student-only */}
          <Route path="/tests/normal"   element={<PrivateRoute studentOnly><NormalTests /></PrivateRoute>} />
          <Route path="/tests/gamified" element={<PrivateRoute studentOnly><GamifiedTests /></PrivateRoute>} />
          <Route path="/feedback"       element={<PrivateRoute studentOnly><FeedbackForm /></PrivateRoute>} />
          <Route path="/badges"         element={<PrivateRoute studentOnly><Badges /></PrivateRoute>} />

          {/* Teacher-only */}
          <Route path="/teacher" element={<PrivateRoute teacherOnly><TeacherDashboard /></PrivateRoute>} />

          {/* Shared */}
          <Route path="/levels"        element={<PrivateRoute><Levels /></PrivateRoute>} />
          <Route path="/levels/:id"    element={<PrivateRoute><LevelQuiz /></PrivateRoute>} />
          <Route path="/materials"     element={<PrivateRoute><Materials /></PrivateRoute>} />
          <Route path="/report"        element={<PrivateRoute><ReportCard /></PrivateRoute>} />
          <Route path="/chat"          element={<PrivateRoute><Chat /></PrivateRoute>} />
          <Route path="/games"         element={<PrivateRoute><Games /></PrivateRoute>} />
          <Route path="/games/memory"       element={<PrivateRoute><MemoryGame /></PrivateRoute>} />
          <Route path="/games/word-scramble"element={<PrivateRoute><WordScramble /></PrivateRoute>} />
          <Route path="/games/math"         element={<PrivateRoute><MathPuzzle /></PrivateRoute>} />
          <Route path="/games/hangman"      element={<PrivateRoute><Hangman /></PrivateRoute>} />
          <Route path="/games/numbers"      element={<PrivateRoute><NumberSort /></PrivateRoute>} />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
