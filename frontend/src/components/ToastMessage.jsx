import React from "react";

export default function ToastMessage({ type = "info", message, onClose, onRetry }) {
  if (!message) return null;

  const palette = {
    success: { bg: "rgba(34, 197, 94, 0.14)", border: "#22c55e", text: "#86efac" },
    error: { bg: "rgba(239, 68, 68, 0.14)", border: "#ef4444", text: "#fca5a5" },
    info: { bg: "rgba(59, 130, 246, 0.14)", border: "#3b82f6", text: "#93c5fd" }
  };

  const style = palette[type] || palette.info;

  return (
    <div
      role="alert"
      style={{
        margin: "10px 0",
        padding: "10px 12px",
        borderRadius: "10px",
        border: `1px solid ${style.border}`,
        background: style.bg,
        color: style.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "10px"
      }}
    >
      <span>{message}</span>
      <span style={{ display: "flex", gap: "8px" }}>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            style={{
              background: "transparent",
              border: `1px solid ${style.border}`,
              borderRadius: "8px",
              color: style.text,
              padding: "4px 10px",
              cursor: "pointer"
            }}
          >
            Retry
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "transparent",
              border: `1px solid ${style.border}`,
              borderRadius: "8px",
              color: style.text,
              padding: "4px 10px",
              cursor: "pointer"
            }}
          >
            Close
          </button>
        )}
      </span>
    </div>
  );
}
