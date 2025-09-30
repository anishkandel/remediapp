import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header.jsx';
import NotificationSystem from './components/NotificationSystem.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Interactions from './pages/Interactions.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';


export default function App() {
  return (
    <div className="max-w-6xl mx-auto p-5">
      <Header />
      <main className="bg-white/95 backdrop-blur-lg rounded-2xl p-6 md:p-8 shadow-xl">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/interactions" element={<Interactions />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <NotificationSystem />
    </div>
  );
}
