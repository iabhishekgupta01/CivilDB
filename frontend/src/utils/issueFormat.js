export const toRelativeTime = (value) => {
  if (!value) return "just now";

  const date = new Date(value);
  const now = new Date();
  const diffMs = now - date;

  if (Number.isNaN(diffMs) || diffMs < 0) return "just now";

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < minute) return "just now";
  if (diffMs < hour) return `${Math.floor(diffMs / minute)}m ago`;
  if (diffMs < day) return `${Math.floor(diffMs / hour)}h ago`;
  return `${Math.floor(diffMs / day)}d ago`;
};

export const prettyStatus = (status) => {
  if (!status) return "unknown";
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
};
