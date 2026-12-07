import React from "react";
import { useTranslation } from "react-i18next";
import MaterialIcon from "./MaterialIcon";

const LANGUAGES = [
  { code: "en", label: "EN", fullName: "English" },
  { code: "es", label: "ES", fullName: "Español" },
  { code: "pt", label: "PT", fullName: "Português" },
];

/**
 * Compact, touch-friendly language selector for EN, ES, and PT.
 */
export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const activeLng = (i18n.resolvedLanguage || i18n.language || "en").slice(0, 2);

  const handleLanguageChange = (lngCode) => {
    i18n.changeLanguage(lngCode);
    document.documentElement.lang = lngCode;
  };

  return (
    <div
      className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200"
      role="group"
      aria-label="Language selector"
    >
      <MaterialIcon name="language" className="text-base text-slate-500 mx-1.5 hidden sm:inline-flex" />
      {LANGUAGES.map((lng) => {
        const isSelected = activeLng === lng.code;
        return (
          <button
            key={lng.code}
            type="button"
            onClick={() => handleLanguageChange(lng.code)}
            title={lng.fullName}
            aria-pressed={isSelected}
            className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
              isSelected
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {lng.label}
          </button>
        );
      })}
    </div>
  );
}
