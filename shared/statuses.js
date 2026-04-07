export const STATUS_PRESETS = [
  {
    id: "available",
    label: "Available",
    shortLabel: "Open",
    description: "Ready to connect instantly",
    color: "#34d399",
    proximityMode: "open"
  },
  {
    id: "listening",
    label: "Listening",
    shortLabel: "Listening",
    description: "Near others, but keeping things lighter",
    color: "#60a5fa",
    proximityMode: "open"
  },
  {
    id: "focusing",
    label: "Focusing",
    shortLabel: "Focus",
    description: "Visible in space, not auto-joining conversations",
    color: "#f59e0b",
    proximityMode: "paused"
  },
  {
    id: "away",
    label: "Away",
    shortLabel: "Away",
    description: "Offline from proximity chat for now",
    color: "#f87171",
    proximityMode: "paused"
  }
];

export function getStatusPreset(statusId) {
  return STATUS_PRESETS.find((status) => status.id === statusId) ?? STATUS_PRESETS[0];
}

