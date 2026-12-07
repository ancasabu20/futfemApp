import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { apiRequest } from "../api/client";
import MaterialIcon from "../components/MaterialIcon";

/**
 * Responsive Multilingual Main Player Hub for FutFemLocalCup.
 */
export default function DashboardPage({ player, onPlayerUpdate }) {
  const { t } = useTranslation();
  const [teams, setTeams] = useState([]);
  const [games, setGames] = useState([]);
  const [places, setPlaces] = useState([]);
  const [teamName, setTeamName] = useState("");
  const [teamMotto, setTeamMotto] = useState("");
  const [gameForm, setGameForm] = useState({ title: "", place_id: "", team_id: "" });
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [teamsData, gamesData, placesData] = await Promise.all([
        apiRequest("/teams"),
        apiRequest("/games"),
        apiRequest("/places"),
      ]);
      setTeams(teamsData);
      setGames(gamesData);
      setPlaces(placesData);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const canPlayerAct = (player?.time ?? 0) <= 0;

  const handleAdjustTime = async (newTime) => {
    try {
      const updated = await apiRequest(`/players/${player.id}/time`, {
        method: "PATCH",
        body: JSON.stringify({ time: newTime }),
      });
      onPlayerUpdate(updated);
      setFeedback({ type: "success", text: t("dashboard.timerUpdated", { time: newTime }) });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!canPlayerAct) {
      setFeedback({ type: "error", text: t("dashboard.blockedAction") });
      return;
    }
    try {
      await apiRequest("/teams", {
        method: "POST",
        body: JSON.stringify({
          creator_id: player.id,
          profile: { name: teamName, motto: teamMotto },
        }),
      });
      setTeamName("");
      setTeamMotto("");
      setFeedback({ type: "success", text: t("dashboard.squadCreated") });
      fetchDashboardData();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleJoinTeam = async (teamId) => {
    if (!canPlayerAct) {
      setFeedback({ type: "error", text: t("dashboard.blockedAction") });
      return;
    }
    try {
      await apiRequest(`/teams/${teamId}/join`, {
        method: "POST",
        body: JSON.stringify({ player_id: player.id }),
      });
      setFeedback({ type: "success", text: t("dashboard.joinedSquad") });
      fetchDashboardData();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleCreateGame = async (e) => {
    e.preventDefault();
    if (!canPlayerAct) {
      setFeedback({ type: "error", text: t("dashboard.blockedAction") });
      return;
    }
    try {
      await apiRequest("/games", {
        method: "POST",
        body: JSON.stringify({
          creator_id: player.id,
          place_id: gameForm.place_id,
          team_id: gameForm.team_id,
          profile: { title: gameForm.title },
        }),
      });
      setGameForm({ title: "", place_id: "", team_id: "" });
      setFeedback({ type: "success", text: t("dashboard.matchScheduled") });
      fetchDashboardData();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleJoinGame = async (gameId) => {
    if (!canPlayerAct) {
      setFeedback({ type: "error", text: t("dashboard.blockedAction") });
      return;
    }
    try {
      await apiRequest(`/games/${gameId}/join`, {
        method: "POST",
        body: JSON.stringify({ player_id: player.id }),
      });
      setFeedback({ type: "success", text: t("dashboard.joinedMatch") });
      fetchDashboardData();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pt-6 pb-24 md:pb-10 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div
            className={`p-3 rounded-2xl shrink-0 ${
              canPlayerAct
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            <MaterialIcon name="sports" className="text-2xl" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
              {canPlayerAct ? t("dashboard.eligibleTitle") : t("dashboard.cooldownTitle")}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {t("dashboard.welcomeBack", {
                name: player?.profile?.name,
                position: t(`auth.positions.${player?.profile?.position}`, {
                  defaultValue: player?.profile?.position,
                }),
              })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <button
            onClick={() => handleAdjustTime(0)}
            className="px-3.5 py-2.5 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5"
          >
            <MaterialIcon name="check_circle" className="text-base" />
            <span>Time = 0</span>
          </button>
          <button
            onClick={() => handleAdjustTime(15)}
            className="px-3.5 py-2.5 text-xs font-bold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center gap-1.5"
          >
            <MaterialIcon name="timer" className="text-base" />
            <span>Time = 15</span>
          </button>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`p-4 rounded-2xl border flex items-center gap-3 text-xs sm:text-sm font-medium ${
            feedback.type === "error"
              ? "bg-rose-50 border-rose-200 text-rose-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          <MaterialIcon
            name={feedback.type === "error" ? "warning" : "verified"}
            className="text-xl shrink-0"
          />
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <section className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                <MaterialIcon name="groups" className="text-2xl" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  {t("dashboard.createTeamTitle")}
                </h2>
                <p className="text-xs text-slate-500">{t("dashboard.createTeamSubtitle")}</p>
              </div>
            </div>

            <form onSubmit={handleCreateTeam} className="space-y-3">
              <input
                type="text"
                required
                placeholder={t("dashboard.clubNamePlaceholder")}
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
              />
              <input
                type="text"
                placeholder={t("dashboard.clubMottoPlaceholder")}
                value={teamMotto}
                onChange={(e) => setTeamMotto(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
              />
              <button
                type="submit"
                disabled={!canPlayerAct}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
              >
                <MaterialIcon name="add_circle" className="text-xl" />
                <span>{t("dashboard.createSquadBtn")}</span>
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <MaterialIcon name="shield" className="text-xl text-emerald-600" />
              <span>{t("dashboard.registeredTeams", { count: teams.length })}</span>
            </h3>
            <div className="space-y-3">
              {teams.map((team) => {
                const count = team.player_ids?.length || 0;
                const ready = count > 1;
                return (
                  <div
                    key={team.id}
                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 truncate">{team.profile?.name}</h4>
                      <p className="text-xs text-slate-500 truncate">
                        {team.profile?.motto || t("dashboard.readyForKickoff")}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 mt-2 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          ready
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        <MaterialIcon name="group" className="text-sm" />
                        <span>
                          {t("dashboard.playersCount", { count })} (
                          {ready ? t("dashboard.validRoster") : t("dashboard.needsPlayers")})
                        </span>
                      </span>
                    </div>
                    <button
                      onClick={() => handleJoinTeam(team.id)}
                      disabled={!canPlayerAct}
                      className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white border border-slate-300 hover:border-emerald-600 hover:text-emerald-600 disabled:opacity-50 rounded-xl text-xs font-bold transition-colors shrink-0"
                    >
                      <MaterialIcon name="group_add" className="text-base" />
                      <span>{t("dashboard.joinTeamBtn")}</span>
                    </button>
                  </div>
                );
              })}
              {teams.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-6">{t("dashboard.noTeams")}</p>
              )}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                <MaterialIcon name="sports_soccer" className="text-2xl" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  {t("dashboard.scheduleGameTitle")}
                </h2>
                <p className="text-xs text-slate-500">{t("dashboard.scheduleGameSubtitle")}</p>
              </div>
            </div>

            <form onSubmit={handleCreateGame} className="space-y-3">
              <input
                type="text"
                required
                placeholder={t("dashboard.matchTitlePlaceholder")}
                value={gameForm.title}
                onChange={(e) => setGameForm({ ...gameForm, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
              />
              <select
                required
                value={gameForm.team_id}
                onChange={(e) => setGameForm({ ...gameForm, team_id: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm bg-white"
              >
                <option value="">{t("dashboard.selectHostTeam")}</option>
                {teams
                  .filter((tm) => (tm.player_ids?.length || 0) > 1)
                  .map((tm) => (
                    <option key={tm.id} value={tm.id}>
                      {tm.profile?.name}
                    </option>
                  ))}
              </select>
              <select
                required
                value={gameForm.place_id}
                onChange={(e) => setGameForm({ ...gameForm, place_id: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm bg-white"
              >
                <option value="">{t("dashboard.selectStadium")}</option>
                {places
                  .filter((p) => !p.is_occupied)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.location}
                    </option>
                  ))}
              </select>
              <button
                type="submit"
                disabled={!canPlayerAct}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
              >
                <MaterialIcon name="event_available" className="text-xl" />
                <span>{t("dashboard.createMatchBtn")}</span>
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <MaterialIcon name="scoreboard" className="text-xl text-emerald-600" />
              <span>{t("dashboard.cupFixtures", { count: games.length })}</span>
            </h3>
            <div className="space-y-3">
              {games.map((game) => {
                const timesCount = game.times || 1;
                const isFull = timesCount >= 2;
                return (
                  <div
                    key={game.id}
                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 truncate">{game.profile?.title}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                        <MaterialIcon name="stadium" className="text-sm text-slate-400" />
                        <span>{t("dashboard.pitchId", { id: game.place_id })}</span>
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 mt-2 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          isFull
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-sky-100 text-sky-700"
                        }`}
                      >
                        <MaterialIcon name="sports_score" className="text-sm" />
                        <span>{t("dashboard.timesSlot", { current: timesCount })}</span>
                      </span>
                    </div>
                    <button
                      onClick={() => handleJoinGame(game.id)}
                      disabled={!canPlayerAct || isFull}
                      className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white border border-slate-300 hover:border-emerald-600 hover:text-emerald-600 disabled:opacity-50 rounded-xl text-xs font-bold transition-colors shrink-0"
                    >
                      <MaterialIcon name="sports_soccer" className="text-base" />
                      <span>{isFull ? t("dashboard.matchFull") : t("dashboard.joinMatchBtn")}</span>
                    </button>
                  </div>
                );
              })}
              {games.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-6">{t("dashboard.noMatches")}</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
