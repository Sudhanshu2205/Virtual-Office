export default function Hud({
  selfPlayer,
  playersCount,
  nearbyCount,
  debugMode,
  onToggleDebug,
  connectionStatus
}) {
  return (
    <header className="panel-shell flex flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4">
        <div className="rounded-[22px] bg-cosmos-700 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.3em] text-cosmos-200">Space</p>
          <p className="text-lg font-semibold text-white">Virtual Cosmos</p>
        </div>
        <div>
          <p className="text-sm text-white/80">
            Real-time 2D multiplayer with proximity-based chat rooms.
          </p>
          <p className="text-xs uppercase tracking-[0.24em] text-cosmos-300">
            Movement: WASD / Arrow Keys
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <StatusChip
          label={connectionStatus === "connected" ? "Live" : connectionStatus}
          tone={
            connectionStatus === "connected"
              ? "bg-emerald-500/15 text-emerald-200"
              : "bg-amber-500/15 text-amber-200"
          }
        />
        <StatusChip label={`${playersCount} online`} />
        <StatusChip label={`${nearbyCount} nearby`} />

        <button
          type="button"
          onClick={onToggleDebug}
          className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10"
        >
          Debug {debugMode ? "On" : "Off"}
        </button>

        {selfPlayer ? (
          <div className="flex items-center gap-3 rounded-full border border-white/10 bg-black/20 px-3 py-2">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full text-lg"
              style={{
                background: `linear-gradient(135deg, ${selfPlayer.color}, ${selfPlayer.accent})`
              }}
            >
              <span>{selfPlayer.avatarGlyph}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{selfPlayer.displayName}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-cosmos-300">
                You
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}

function StatusChip({ label, tone = "bg-white/8 text-white/75" }) {
  return (
    <span className={`rounded-full px-3 py-2 text-sm font-medium ${tone}`}>
      {label}
    </span>
  );
}

