import React from "react";
import { NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import MaterialIcon from "./MaterialIcon";
import LanguageSwitcher from "./LanguageSwitcher";

/**
 * Responsive multilingual navigation bar for FutFemLocalCup.
 */
export default function Navbar({ player, onLogout }) {
  const { t } = useTranslation();

  const navItems = [
    { to: "/dashboard", label: t("nav.matchHub"), icon: "sports_soccer" },
    { to: "/places", label: t("nav.stadiums"), icon: "stadium" },
    { to: "/profile", label: t("nav.profiles"), icon: "emoji_events" },
  ];

  const desktopLinkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
      isActive
        ? "bg-emerald-600 text-white shadow-sm"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex flex-col items-center justify-center flex-1 py-2 text-xs font-semibold transition-colors min-h-[56px] ${
      isActive ? "text-emerald-600" : "text-slate-500 hover:text-slate-800"
    }`;

  return (
    <>
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="bg-emerald-600 text-white p-2 rounded-xl shadow-sm shrink-0">
              <MaterialIcon name="sports_soccer" className="text-xl sm:text-2xl" filled />
            </div>
            <div className="truncate">
              <span className="font-extrabold text-sm sm:text-lg tracking-tight text-slate-900 block truncate">
                {t("app.name")}
              </span>
              <span className="text-[11px] text-slate-500 hidden lg:block">
                {t("app.league")}
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1.5" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={desktopLinkClass}>
                <MaterialIcon name={item.icon} className="text-xl" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageSwitcher />

            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100 border border-slate-200">
              <MaterialIcon
                name="timer"
                className={`text-sm sm:text-base ${
                  player?.time <= 0 ? "text-emerald-600" : "text-amber-600"
                }`}
              />
              <span className="text-xs font-bold text-slate-800">{player?.time ?? 0}m</span>
            </div>

            <button
              onClick={onLogout}
              title={t("nav.signOut")}
              aria-label={t("nav.signOut")}
              className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
            >
              <MaterialIcon name="logout" className="text-xl" />
            </button>
          </div>
        </div>
      </header>

      <nav
        className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-30 flex items-center justify-around px-2 shadow-lg"
        aria-label="Mobile Bottom Navigation"
      >
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={mobileLinkClass}>
            {({ isActive }) => (
              <>
                <MaterialIcon name={item.icon} className="text-2xl mb-0.5" filled={isActive} />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
