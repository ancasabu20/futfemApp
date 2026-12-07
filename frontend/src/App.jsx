import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Navbar from "./components/Navbar";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import PlacesPage from "./pages/PlacesPage";

/**
 * Root application component for FutFemLocalCup.
 */
export default function App() {
  const [player, setPlayer] = useState(null);

  const handleLogout = () => {
    setPlayer(null);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        {player && <Navbar player={player} onLogout={handleLogout} />}

        <Routes>
          <Route
            path="/login"
            element={
              player ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <AuthPage onAuthSuccess={setPlayer} />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              player ? (
                <DashboardPage player={player} onPlayerUpdate={setPlayer} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/profile"
            element={
              player ? (
                <ProfilePage player={player} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/places"
            element={
              player ? <PlacesPage /> : <Navigate to="/login" replace />
            }
          />
          <Route
            path="*"
            element={<Navigate to={player ? "/dashboard" : "/login"} replace />}
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
