function formatSeconds(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export default function WorkspacePanel({
  tool,
  selfPlayer,
  players,
  dockState,
  moveModeEnabled,
  notes,
  timerSeconds,
  timerRunning,
  onNotesChange,
  onToggleTimer,
  onResetTimer,
  onCopyInviteLink,
  onToggleDebug
}) {
  const panelTitle = {
    invite: "Invite Teammates",
    share: "Share Controls",
    apps: "Workspace Apps",
    action: "Quick Actions"
  }[tool];

  if (!panelTitle) {
    return null;
  }

  return (
    <section className="flex h-full min-h-[620px] flex-col overflow-hidden rounded-[28px] border border-black/8 bg-white text-[#0f172a] shadow-[0_26px_70px_rgba(15,23,42,0.2)]">
      <div className="border-b border-black/6 px-5 py-4">
        <p className="text-xs uppercase tracking-[0.28em] text-[#94a3b8]">Workspace</p>
        <h2 className="mt-1 text-xl font-semibold">{panelTitle}</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        {tool === "invite" ? (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-[#64748b]">
              Invite people into your current area and help them find your spot in the
              office.
            </p>
            <button
              type="button"
              onClick={onCopyInviteLink}
              className="rounded-full bg-[#1e293b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0f172a]"
            >
              Copy space link
            </button>
            <div className="space-y-3">
              {players
                .filter((player) => player.userId !== selfPlayer?.userId)
                .slice(0, 6)
                .map((player) => (
                  <div
                    key={player.userId}
                    className="flex items-center gap-3 rounded-[22px] bg-[#f8fafc] px-4 py-3"
                  >
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-full text-lg text-white"
                      style={{
                        background: `linear-gradient(135deg, ${player.color}, ${player.accent})`
                      }}
                    >
                      {player.avatarGlyph}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{player.displayName}</p>
                      <p className="truncate text-xs text-[#94a3b8]">{player.statusLabel}</p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
                      Invite
                    </span>
                  </div>
                ))}
            </div>
          </div>
        ) : null}

        {tool === "share" ? (
          <div className="space-y-4">
            <div className="rounded-[24px] bg-[#f8fafc] p-4">
              <p className="text-sm font-semibold">Presentation mode</p>
              <p className="mt-2 text-sm leading-6 text-[#64748b]">
                {dockState.isSharing
                  ? "Your office view is ready to present. Teammates can follow your location and current area."
                  : "Turn on Share from the dock to spotlight your movement through the office."}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricCard label="Mic" value={dockState.micEnabled ? "Live" : "Muted"} />
              <MetricCard
                label="Camera"
                value={dockState.cameraEnabled ? "On" : "Hidden"}
              />
              <MetricCard
                label="Recording"
                value={dockState.isRecording ? "Recording" : "Idle"}
              />
              <MetricCard label="Move mode" value={moveModeEnabled ? "Click-to-move" : "Off"} />
            </div>
          </div>
        ) : null}

        {tool === "apps" ? (
          <div className="space-y-4">
            <div className="rounded-[24px] bg-[#f8fafc] p-4">
              <p className="text-sm font-semibold">Focus timer</p>
              <p className="mt-3 text-4xl font-semibold tracking-tight text-[#1e293b]">
                {formatSeconds(timerSeconds)}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onToggleTimer}
                  className="rounded-full bg-[#1e293b] px-4 py-2 text-sm font-semibold text-white"
                >
                  {timerRunning ? "Pause" : "Start"}
                </button>
                <button
                  type="button"
                  onClick={onResetTimer}
                  className="rounded-full border border-black/8 px-4 py-2 text-sm font-semibold text-[#334155]"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="rounded-[24px] bg-[#f8fafc] p-4">
              <p className="text-sm font-semibold">Quick notes</p>
              <textarea
                rows={10}
                value={notes}
                onChange={(event) => onNotesChange(event.target.value)}
                placeholder="Write talking points, action items, or desk notes here..."
                className="mt-3 w-full resize-none rounded-[20px] border border-black/8 bg-white px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#94a3b8]"
              />
            </div>
          </div>
        ) : null}

        {tool === "action" ? (
          <div className="space-y-4">
            <div className="rounded-[24px] bg-[#f8fafc] p-4">
              <p className="text-sm font-semibold">Quick controls</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <MetricCard label="Hand raise" value={dockState.handRaised ? "Up" : "Down"} />
                <MetricCard label="Reaction" value={dockState.reaction ?? "None"} />
                <MetricCard label="Move mode" value={moveModeEnabled ? "Enabled" : "Disabled"} />
                <MetricCard
                  label="Sharing"
                  value={dockState.isSharing ? "Broadcasting" : "Off"}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleDebug}
              className="rounded-full bg-[#1e293b] px-4 py-2 text-sm font-semibold text-white"
            >
              Toggle debug radii
            </button>
            <div className="rounded-[24px] bg-[#f8fafc] p-4 text-sm leading-6 text-[#64748b]">
              Use WASD or arrow keys for manual movement. Click anywhere on the office
              floor to autopilot there when move mode is enabled.
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function MetricCard({ label, value }) {
  return (
    <div className="rounded-[22px] bg-white px-4 py-4 shadow-[0_8px_20px_rgba(15,23,42,0.08)]">
      <p className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">{label}</p>
      <p className="mt-2 text-sm font-semibold text-[#0f172a]">{value}</p>
    </div>
  );
}
