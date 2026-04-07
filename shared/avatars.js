export const AVATAR_PRESETS = [
  {
    id: "nova",
    label: "Nova",
    glyph: "\u{1F9D1}\u{200D}\u{1F680}",
    color: "#ff7f50",
    accent: "#ffd166"
  },
  {
    id: "circuit",
    label: "Circuit",
    glyph: "\u{1F916}",
    color: "#4f7cff",
    accent: "#94d2ff"
  },
  {
    id: "luna",
    label: "Luna",
    glyph: "\u{1F319}",
    color: "#7c5cff",
    accent: "#cbc2ff"
  },
  {
    id: "miso",
    label: "Miso",
    glyph: "\u{1F431}",
    color: "#15b79e",
    accent: "#8ef2d7"
  },
  {
    id: "echo",
    label: "Echo",
    glyph: "\u{1F6F0}\u{FE0F}",
    color: "#ff4d94",
    accent: "#ffc1dc"
  },
  {
    id: "orbit",
    label: "Orbit",
    glyph: "\u{1F47D}",
    color: "#2ec27e",
    accent: "#b9fbc0"
  },
  {
    id: "ember",
    label: "Ember",
    glyph: "\u{1F98A}",
    color: "#f97316",
    accent: "#fdba74"
  },
  {
    id: "pixel",
    label: "Pixel",
    glyph: "\u{1F43C}",
    color: "#0ea5e9",
    accent: "#67e8f9"
  },
  {
    id: "sprout",
    label: "Sprout",
    glyph: "\u{1F438}",
    color: "#22c55e",
    accent: "#bbf7d0"
  },
  {
    id: "comet",
    label: "Comet",
    glyph: "\u{1F984}",
    color: "#a855f7",
    accent: "#ddd6fe"
  },
  {
    id: "piper",
    label: "Piper",
    glyph: "\u{1F427}",
    color: "#3b82f6",
    accent: "#dbeafe"
  },
  {
    id: "sol",
    label: "Sol",
    glyph: "\u{1F981}",
    color: "#f59e0b",
    accent: "#fde68a"
  },
  {
    id: "zen",
    label: "Zen",
    glyph: "\u{1F435}",
    color: "#8b5cf6",
    accent: "#c4b5fd"
  },
  {
    id: "tiger",
    label: "Tiger",
    glyph: "\u{1F42F}",
    color: "#f97316",
    accent: "#fed7aa"
  },
  {
    id: "aurora",
    label: "Aurora",
    glyph: "\u{1F98B}",
    color: "#14b8a6",
    accent: "#99f6e4"
  },
  {
    id: "blaze",
    label: "Blaze",
    glyph: "\u{1F409}",
    color: "#ef4444",
    accent: "#fca5a5"
  },
  {
    id: "reef",
    label: "Reef",
    glyph: "\u{1F40B}",
    color: "#0891b2",
    accent: "#a5f3fc"
  },
  {
    id: "maple",
    label: "Maple",
    glyph: "\u{1F428}",
    color: "#fb7185",
    accent: "#fecdd3"
  },
  {
    id: "byte",
    label: "Byte",
    glyph: "\u{1F419}",
    color: "#0f766e",
    accent: "#99f6e4"
  },
  {
    id: "skye",
    label: "Skye",
    glyph: "\u{1F989}",
    color: "#6366f1",
    accent: "#c7d2fe"
  },
  {
    id: "drift",
    label: "Drift",
    glyph: "\u{1F42C}",
    color: "#2563eb",
    accent: "#bfdbfe"
  },
  {
    id: "marsh",
    label: "Marsh",
    glyph: "\u{1F40A}",
    color: "#15803d",
    accent: "#bbf7d0"
  },
  {
    id: "koi",
    label: "Koi",
    glyph: "\u{1F41F}",
    color: "#f97316",
    accent: "#fdba74"
  },
  {
    id: "astro",
    label: "Astro",
    glyph: "\u{1F47E}",
    color: "#9333ea",
    accent: "#ddd6fe"
  },
  {
    id: "jade",
    label: "Jade",
    glyph: "\u{1F43B}",
    color: "#16a34a",
    accent: "#bbf7d0"
  }
];

export function getAvatarPreset(avatarId) {
  return (
    AVATAR_PRESETS.find((preset) => preset.id === avatarId) ?? AVATAR_PRESETS[0]
  );
}
