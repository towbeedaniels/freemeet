export const AVATAR_THEMES = [
  { from: "#FF7A66", to: "#FF5F8F" },
  { from: "#8B7CF6", to: "#6C5CE7" },
  { from: "#2FD39B", to: "#1FB57F" },
  { from: "#FFB660", to: "#FF9A3D" },
  { from: "#5AA7E8", to: "#4088DE" },
  { from: "#F06A93", to: "#E64D7F" },
] as const;

export function avatarThemeFor(identity: string): number {
  let hash = 0;
  for (let i = 0; i < identity.length; i++) {
    hash = (hash * 31 + identity.charCodeAt(i)) >>> 0;
  }
  return hash % AVATAR_THEMES.length;
}

export function avatarGradientFor(identity: string): {
  backgroundImage: string;
} {
  const { from, to } = AVATAR_THEMES[avatarThemeFor(identity)];
  return { backgroundImage: `linear-gradient(135deg, ${from}, ${to})` };
}

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return (name.trim().charAt(0) || "?").toUpperCase();
}