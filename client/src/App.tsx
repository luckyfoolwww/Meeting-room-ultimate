import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import MeetingRooms from './pages/MeetingRooms';
import Reservations from './pages/Reservations';
import Calendar from './pages/Calendar';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import AnalysisReport from './pages/AnalysisReport';
import Users from './pages/Users';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="meeting-rooms" element={<MeetingRooms />} />
            <Route path="reservations" element={<Reservations />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="analysis-report" element={<AnalysisReport />} />
            <Route path="users" element={<Users />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;

