import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import {
  GraduationCap, LayoutDashboard, Gamepad2, BookOpen,
  MessageSquare, Trophy, BarChart3, LogOut, Users, Puzzle,
  Zap, FileText, MessageCircle, Sun, Moon
} from 'lucide-react';

const studentNav = [
  { path: '/',              icon: LayoutDashboard, label: 'Dashboard'     },
  { path: '/tests/normal',  icon: Gamepad2,        label: 'Normal Tests'  },
  { path: '/tests/gamified',icon: Zap,             label: 'Gamified Tests'},
  { path: '/materials',     icon: BookOpen,        label: 'Study Modules' },
  { path: '/games',         icon: Puzzle,          label: 'Fun Games'     },
  { path: '/chat',          icon: MessageSquare,   label: 'Ask a Doubt'   },
  { path: '/badges',        icon: Trophy,          label: 'My Badges'     },
  { path: '/report',        icon: BarChart3,       label: 'Report Card'   },
  { path: '/feedback',      icon: MessageCircle,   label: 'Give Feedback' },
];

const teacherNav = [
  { path: '/teacher',   icon: LayoutDashboard, label: 'Dashboard'       },
  { path: '/chat',      icon: MessageSquare,   label: 'Class Chat'      },
  { path: '/materials', icon: BookOpen,        label: 'Study Modules'   },
  { path: '/games',     icon: Puzzle,          label: 'Games'           },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isDark, setIsDark] = useState(() => document.body.getAttribute('data-theme') !== 'light');

  const handleLogout = () => { logout(); navigate('/login'); };
  const navItems = user?.role === 'teacher' ? teacherNav : studentNav;

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    if (next === 'light') {
      document.body.setAttribute('data-theme', 'light');
    } else {
      document.body.removeAttribute('data-theme');
    }
    localStorage.setItem('theme', next);
    setIsDark(!isDark);
  };

  const isActive = (path) => {
    if (path === '/' || path === '/teacher') return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <GraduationCap size={18} />
        </div>
        <span className="sidebar-logo-text">EduQuest</span>
      </div>

      <div className="sidebar-user">
        <div className="sidebar-user-name">{user?.name}</div>
        <div className="sidebar-user-sub">
          {user?.role === 'student'
            ? `Class ${user?.class} · ${user?.totalPoints || 0} pts`
            : 'Teacher'}
        </div>
      </div>

      {navItems.map(({ path, icon: Icon, label }) => (
        <button
          key={path}
          className={`nav-link ${isActive(path) ? 'active' : ''}`}
          onClick={() => navigate(path)}
        >
          <Icon size={16} className="nav-icon" />
          {label}
        </button>
      ))}

      <div className="sidebar-bottom">
        <button className="nav-link" onClick={toggleTheme}>
          {isDark ? <Sun size={16} className="nav-icon" /> : <Moon size={16} className="nav-icon" />}
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button className="nav-link" onClick={handleLogout}>
          <LogOut size={16} className="nav-icon" />
          Logout
        </button>
      </div>
    </aside>
  );
}
