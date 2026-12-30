// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import { Loading } from './components/ui';

// Public pages
import Landing      from './pages/Landing';
import LoginPage    from './pages/LoginPage';
import PrivacyPage  from './pages/Privacy';
// Signed-in pages
import Onboarding       from './pages/Onboarding';
import Home             from './pages/Home';
import ProjectsPage     from './pages/Projects';
import ProjectDetail    from './pages/ProjectDetail';
import ProjectEdit      from './pages/ProjectEdit';
import PeoplePage       from './pages/People';
import PersonPage       from './pages/Person';
import MentorsPage      from './pages/Mentors';
import ApplicationsPage from './pages/Applications';
import MessagesPage     from './pages/Messages';
import EventsPage       from './pages/Events';
import ProfilePage      from './pages/Profile';

// Signed in + finished onboarding → app shell
const Protected = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" />;
  if (!user.onboarded) return <Navigate to="/onboarding" />;
  return <Layout>{children}</Layout>;
};

// Signed in but not onboarded yet
const OnboardingRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" />;
  if (user.onboarded) return <Navigate to="/home" />;
  return <Onboarding />;
};

// Public pages send signed-in users into the app
const PublicOnly = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (user) return <Navigate to={user.onboarded ? '/home' : '/onboarding'} />;
  return children;
};

const App = () => (
  <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID || ''}>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"           element={<PublicOnly><Landing /></PublicOnly>} />
          <Route path="/login"      element={<PublicOnly><LoginPage /></PublicOnly>} />
          <Route path="/privacy"    element={<PrivacyPage />} />
          <Route path="/onboarding" element={<OnboardingRoute />} />

          <Route path="/home"              element={<Protected><Home /></Protected>} />
          <Route path="/projects"          element={<Protected><ProjectsPage /></Protected>} />
          <Route path="/projects/new"      element={<Protected><ProjectEdit /></Protected>} />
          <Route path="/projects/:id"      element={<Protected><ProjectDetail /></Protected>} />
          <Route path="/projects/:id/edit" element={<Protected><ProjectEdit /></Protected>} />
          <Route path="/people"            element={<Protected><PeoplePage /></Protected>} />
          <Route path="/people/:id"        element={<Protected><PersonPage /></Protected>} />
          <Route path="/mentors"           element={<Protected><MentorsPage /></Protected>} />
          <Route path="/applications"      element={<Protected><ApplicationsPage /></Protected>} />
          <Route path="/messages"          element={<Protected><MessagesPage /></Protected>} />
          <Route path="/events"            element={<Protected><EventsPage /></Protected>} />
          <Route path="/profile"           element={<Protected><ProfilePage /></Protected>} />

          {/* old URLs from the previous version */}
          <Route path="/register" element={<Navigate to="/login" />} />
          <Route path="/student/*" element={<Navigate to="/home" />} />
          <Route path="/senior/*"  element={<Navigate to="/home" />} />
          <Route path="/admin/*"   element={<Navigate to="/home" />} />
          <Route path="*"          element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </GoogleOAuthProvider>
);

export default App;
