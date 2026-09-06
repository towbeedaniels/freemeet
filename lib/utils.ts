export function generateRoomId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  }
  return Math.random().toString(36).slice(2, 14);
}

export function randomSuffix(length = 6) {
  return Math.random().toString(36).slice(2, 2 + length);
}

export function getOrCreateIdentity() {
  if (typeof window === "undefined") return `u-${randomSuffix(8)}`;
  const key = "freemeet-identity";
  let id = window.localStorage.getItem(key);
  if (!id) {
    id = `u-${randomSuffix(8)}`;
    window.localStorage.setItem(key, id);
  }
  return id;
}