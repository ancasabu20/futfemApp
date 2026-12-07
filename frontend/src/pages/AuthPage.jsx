import React, { useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { apiRequest } from "../api/client";
import MaterialIcon from "../components/MaterialIcon";
import LanguageSwitcher from "../components/LanguageSwitcher";

/**
 * Multilingual Authentication Page (EN / ES / PT) for FutFemLocalCup.
 */
export default function AuthPage({ onAuthSuccess }) {
  const { t } = useTranslation();
  const [mode, setMode] = useState("login");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    name: "",
    position: "Midfielder",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        const createdPlayer = await apiRequest("/players/register", {
          method: "POST",
          body: JSON.stringify({
            username: formData.username,
            email: formData.email,
            password: formData.password,
            time: 0,
            profile: {
              name: formData.name || formData.username,
              position: formData.position,
            },
          }),
        });
        onAuthSuccess(createdPlayer);
      } else {
        const authenticatedPlayer = await apiRequest("/players/login", {
          method: "POST",
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        });
        onAuthSuccess(authenticatedPlayer);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-900 via-emerald-800 to-slate-900 flex flex-col justify-center items-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8">
        <div className="flex justify-end mb-4">
          <LanguageSwitcher />
        </div>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 bg-emerald-600 text-white rounded-2xl shadow-md flex items-center justify-center mb-3">
            <MaterialIcon name="sports_soccer" className="text-4xl" filled />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t("app.name")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 flex items-center gap-1">
            <MaterialIcon name="emoji_events" className="text-base text-amber-500" filled />
            <span>{t("app.tagline")}</span>
          </p>
        </div>

        <div className="grid grid-cols-2 bg-slate-100 p-1.5 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-xl transition-all ${
              mode === "login"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MaterialIcon name="login" className="text-lg" />
            <span>{t("auth.signInTab")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-xl transition-all ${
              mode === "register"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <MaterialIcon name="person_add" className="text-lg" />
            <span>{t("auth.registerTab")}</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-rose-700 text-xs sm:text-sm">
            <MaterialIcon name="error" className="text-lg shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  {t("auth.username")}
                </label>
                <input
                  type="text"
                  name="username"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="camila_10"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  {t("auth.fullName")}
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Camila Restrepo"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  {t("auth.position")}
                </label>
                <select
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Goalkeeper">{t("auth.positions.Goalkeeper")}</option>
                  <option value="Defender">{t("auth.positions.Defender")}</option>
                  <option value="Midfielder">{t("auth.positions.Midfielder")}</option>
                  <option value="Forward">{t("auth.positions.Forward")}</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              {t("auth.email")}
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="player@futfemlocalcup.com"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              {t("auth.password")}
            </label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-50 text-white font-bold rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            <MaterialIcon name="sports_soccer" className="text-xl" />
            <span>
              {loading
                ? t("auth.connecting")
                : mode === "register"
                ? t("auth.joinButton")
                : t("auth.enterButton")}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
