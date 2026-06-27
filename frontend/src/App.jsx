import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Phase 21: Performance — lazy-load every route so the initial bundle only
// includes what's needed for the page the user actually lands on. The
// heaviest dependency (recharts, used only by Analytics) is now isolated
// to its own chunk instead of bloating every page load.
const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AppPage = lazy(() => import("./pages/AppPage"));
const Goals = lazy(() => import("./pages/Goals"));
const Habits = lazy(() => import("./pages/Habits"));
const Timeline = lazy(() => import("./pages/Timeline"));
const GoalRoadmap = lazy(() => import("./pages/GoalRoadmap"));
const Mood = lazy(() => import("./pages/Mood"));
const Reflections = lazy(() => import("./pages/Reflections"));
const FutureScorePage = lazy(() => import("./pages/FutureScorePage"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Journal = lazy(() => import("./pages/Journal"));
const VisionBoard = lazy(() => import("./pages/VisionBoard"));
const CareerCoach = lazy(() => import("./pages/CareerCoach"));
const Achievements = lazy(() => import("./pages/Achievements"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Settings = lazy(() => import("./pages/Settings"));

function Protected({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

function PageFallback() {
  return <div className="auth-loading">Loading...</div>;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/app" element={<Protected><Dashboard /></Protected>} />
          <Route path="/app/create" element={<Protected><AppPage /></Protected>} />
          <Route path="/app/goals" element={<Protected><Goals /></Protected>} />
          <Route path="/app/goals/:id/roadmap" element={<Protected><GoalRoadmap /></Protected>} />
          <Route path="/app/habits" element={<Protected><Habits /></Protected>} />
          <Route path="/app/timeline" element={<Protected><Timeline /></Protected>} />
          <Route path="/app/mood" element={<Protected><Mood /></Protected>} />
          <Route path="/app/reflections" element={<Protected><Reflections /></Protected>} />
          <Route path="/app/future-score" element={<Protected><FutureScorePage /></Protected>} />
          <Route path="/app/analytics" element={<Protected><Analytics /></Protected>} />
          <Route path="/app/journal" element={<Protected><Journal /></Protected>} />
          <Route path="/app/vision" element={<Protected><VisionBoard /></Protected>} />
          <Route path="/app/career-coach" element={<Protected><CareerCoach /></Protected>} />
          <Route path="/app/achievements" element={<Protected><Achievements /></Protected>} />
          <Route path="/app/notifications" element={<Protected><Notifications /></Protected>} />
          <Route path="/app/settings" element={<Protected><Settings /></Protected>} />
        </Routes>
      </Suspense>
      <footer className="footer">
        <div className="container">Deepika Reddy Seelam • FutureMe Build</div>
      </footer>
    </>
  );
}
