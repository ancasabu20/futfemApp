import React from "react";

/**
 * Reusable Google Material Symbols wrapper component.
 * Renders football and tournament icons cleanly across all screen resolutions.
 */
export default function MaterialIcon({ name, className = "text-xl", filled = false }) {
  return (
    <span
      className={`material-symbols-outlined select-none leading-none inline-flex items-center justify-center ${className}`}
      style={{
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 500, 'GRAD' 0, 'opsz' 24`,
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
