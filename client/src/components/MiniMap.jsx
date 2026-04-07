import { SPACE_ROOMS } from "@shared/spaceConfig.js";

const MINIMAP_WIDTH = 250;
const MINIMAP_HEIGHT = 156;

function clampPercent(value) {
  return Math.max(0, Math.min(100, value));
}

export default function MiniMap({ players, selfId, connectedUsers, world }) {
  const nearbySet = new Set(connectedUsers.map((connection) => connection.userId));
  const selfPlayer = players.find((player) => player.userId === selfId) ?? null;
  const radiusScale = Math.min(
    MINIMAP_WIDTH / world.width,
    MINIMAP_HEIGHT / world.height
  );
  const radiusDiameter = Math.max(world.connectRadius * radiusScale * 2, 22);

  return (
    <section className="rounded-[26px] border border-black/8 bg-white/94 px-4 py-4 text-[#0f172a] shadow-[0_18px_46px_rgba(15,23,42,0.16)]">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[#94a3b8]">Mini-map</p>
          <h2 className="mt-2 text-lg font-semibold text-[#0f172a]">World overview</h2>
        </div>
        <span className="rounded-full bg-[#f1f5f9] px-3 py-2 text-xs uppercase tracking-[0.22em] text-[#64748b]">
          {players.length} travelers
        </span>
      </div>

      <div className="rounded-[24px] border border-black/8 bg-[#f8fafc] p-3">
        <div
          className="relative overflow-hidden rounded-[20px] border border-black/6 bg-[linear-gradient(180deg,#eef2f7,#e2e8f0)]"
          style={{ width: MINIMAP_WIDTH, height: MINIMAP_HEIGHT }}
        >
          {SPACE_ROOMS.map((room) => (
            <div
              key={room.id}
              className="absolute rounded-[18px] border border-white/10"
              style={{
                left: `${clampPercent((room.x / world.width) * 100)}%`,
                top: `${clampPercent((room.y / world.height) * 100)}%`,
                width: `${(room.width / world.width) * 100}%`,
                height: `${(room.height / world.height) * 100}%`,
                backgroundColor: `${room.color}22`
              }}
            />
          ))}

          {selfPlayer ? (
            <div
              className="pointer-events-none absolute rounded-full border border-[#78dce8]/45"
              style={{
                width: radiusDiameter,
                height: radiusDiameter,
                left: `calc(${clampPercent((selfPlayer.position.x / world.width) * 100)}% - ${radiusDiameter / 2}px)`,
                top: `calc(${clampPercent((selfPlayer.position.y / world.height) * 100)}% - ${radiusDiameter / 2}px)`
              }}
            />
          ) : null}

          {players.map((player) => {
            const isSelf = player.userId === selfId;
            const isNearby = nearbySet.has(player.userId);

            return (
              <div
                key={player.userId}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${clampPercent((player.position.x / world.width) * 100)}%`,
                  top: `${clampPercent((player.position.y / world.height) * 100)}%`
                }}
              >
                <div
                  className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                    isSelf
                      ? "border-white bg-white"
                      : isNearby
                        ? "border-emerald-200 bg-emerald-400"
                        : "border-amber-200 bg-amber-300"
                  }`}
                />
                <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-[#1e293b]">
                  {isSelf ? "You" : player.displayName}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-2 text-xs uppercase tracking-[0.2em] text-[#64748b] sm:grid-cols-3">
        <LegendSwatch label="You" tone="bg-[#1e293b]" />
        <LegendSwatch label="Nearby" tone="bg-emerald-400" />
        <LegendSwatch label="In world" tone="bg-amber-300" />
      </div>
    </section>
  );
}

function LegendSwatch({ label, tone }) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-[#f1f5f9] px-3 py-2">
      <span className={`h-2.5 w-2.5 rounded-full ${tone}`} />
      <span>{label}</span>
    </div>
  );
}
