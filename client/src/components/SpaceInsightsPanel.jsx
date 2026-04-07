import MiniMap from "@/components/MiniMap";

export default function SpaceInsightsPanel({
  players,
  selfId,
  connectedUsers,
  world,
  errorMessage
}) {
  return (
    <div className="flex h-full min-h-[620px] flex-col gap-4">
      <MiniMap
        players={players}
        selfId={selfId}
        connectedUsers={connectedUsers}
        world={world}
      />

      <section className="panel-shell border-white/8 bg-[#262838] p-5 text-white">
        <p className="text-xs uppercase tracking-[0.26em] text-white/55">Spatial Rules</p>
        <div className="mt-4 space-y-3 text-sm text-white/75">
          <p>Move within 120px to connect instantly.</p>
          <p>Step beyond 140px to cleanly end the conversation.</p>
          <p>Statuses like Focusing and Away keep presence visible without auto-joining.</p>
          <p>Use Shift+1..4 for Available, Listening, Focusing, and Away.</p>
        </div>
        {errorMessage ? (
          <div className="mt-4 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {errorMessage}
          </div>
        ) : null}
      </section>

      <section className="panel-shell border-white/8 bg-[#262838] p-5 text-white">
        <p className="text-xs uppercase tracking-[0.26em] text-white/55">Nearby Right Now</p>
        <div className="mt-4 space-y-3">
          {connectedUsers.length === 0 ? (
            <p className="text-sm text-white/65">
              No one is close enough to talk to yet. Walk through the lounge or workspace.
            </p>
          ) : (
            connectedUsers.map((connection) => (
              <div
                key={connection.userId}
                className="flex items-center justify-between rounded-2xl bg-white/6 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold">{connection.displayName}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                    {connection.distance}px away
                  </p>
                </div>
                <span className="rounded-full bg-emerald-500/18 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
                  Connected
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
