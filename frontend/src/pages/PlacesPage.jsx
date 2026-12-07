import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { apiRequest } from "../api/client";
import MaterialIcon from "../components/MaterialIcon";

/**
 * Responsive Multilingual Venues ("Place") Management Page.
 */
export default function PlacesPage() {
  const { t } = useTranslation();
  const [places, setPlaces] = useState([]);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    loadPlaces();
  }, []);

  const loadPlaces = async () => {
    try {
      const data = await apiRequest("/places");
      setPlaces(data);
    } catch (err) {
      console.error("Error loading places:", err);
    }
  };

  const handleCreatePlace = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/places", {
        method: "POST",
        body: JSON.stringify({ name, location, is_occupied: false }),
      });
      setName("");
      setLocation("");
      loadPlaces();
    } catch (err) {
      console.error("Error creating place:", err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pt-6 pb-24 md:pb-10 space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
            <MaterialIcon name="stadium" className="text-2xl" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">
              {t("places.registerTitle")}
            </h1>
            <p className="text-xs text-slate-500">{t("places.registerSubtitle")}</p>
          </div>
        </div>

        <form onSubmit={handleCreatePlace} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder={t("places.stadiumPlaceholder")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
          />
          <input
            type="text"
            required
            placeholder={t("places.locationPlaceholder")}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm"
          />
          <button
            type="submit"
            className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
          >
            <MaterialIcon name="add_location_alt" className="text-xl" />
            <span>{t("places.addPitchBtn")}</span>
          </button>
        </form>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {places.map((place) => (
          <div
            key={place.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  place.is_occupied
                    ? "bg-rose-50 text-rose-600"
                    : "bg-emerald-50 text-emerald-600"
                }`}
              >
                <MaterialIcon name="stadium" className="text-2xl" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-slate-900 truncate">{place.name}</h2>
                <p className="text-xs text-slate-500 truncate">{place.location}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">{t("places.capacityRule")}</span>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  place.is_occupied
                    ? "bg-rose-100 text-rose-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {place.is_occupied ? t("places.inUse") : t("places.free")}
              </span>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
