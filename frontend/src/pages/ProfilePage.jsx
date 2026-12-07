import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { apiRequest } from "../api/client";
import MaterialIcon from "../components/MaterialIcon";

/**
 * Responsive Multilingual Profiles Page for Player, Team, and Game entities.
 */
export default function ProfilePage({ player }) {
  const { t } = useTranslation();
  const [teams, setTeams] = useState([]);
  const [games, setGames] = useState([]);

  useEffect(() => {
    const loadProfiles = async () => {
      try {
        const [teamsData, gamesData] = await Promise.all([
          apiRequest("/teams"),
          apiRequest("/games"),
        ]);
        setTeams(teamsData);
        setGames(gamesData);
      } catch (err) {
        console.error("Failed to fetch profiles:", err);
      }
    };
    loadProfiles();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 pt-6 pb-24 md:pb-10 space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
            <MaterialIcon name="person" className="text-2xl" filled />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {t("profile.playerTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">{t("profile.playerSubtitle")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs text-slate-500 uppercase font-bold">
              {t("profile.athleteName")}
            </span>
            <p className="font-bold text-slate-900 mt-1">{player?.profile?.name}</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs text-slate-500 uppercase font-bold">
              {t("profile.position")}
            </span>
            <p className="font-bold text-slate-900 mt-1">
              {t(`auth.positions.${player?.profile?.position}`, {
                defaultValue: player?.profile?.position,
              })}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs text-slate-500 uppercase font-bold">
              {t("profile.cooldownTime")}
            </span>
            <p className="font-bold text-slate-900 mt-1">{player?.time ?? 0} min</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <MaterialIcon name="groups" className="text-xl text-emerald-600" />
            <span>{t("profile.teamProfiles")}</span>
          </h2>
          <div className="space-y-3">
            {teams.map((team) => (
              <div key={team.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                <p className="font-bold text-slate-900">{team.profile?.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{team.profile?.motto}</p>
                <p className="text-xs text-emerald-700 font-semibold mt-2">
                  {t("profile.squadRoster", { count: team.player_ids?.length || 0 })}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <MaterialIcon name="emoji_events" className="text-xl text-emerald-600" />
            <span>{t("profile.gameProfiles")}</span>
          </h2>
          <div className="space-y-3">
            {games.map((game) => (
              <div key={game.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                <p className="font-bold text-slate-900">{game.profile?.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t("profile.slotsFilled", { current: game.times })}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
