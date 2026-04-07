import { useMemo, useState } from "react";
import { SPACE_CHANNELS } from "@shared/spaceConfig.js";
import { STATUS_PRESETS } from "@shared/statuses.js";
import {
  BellIcon,
  CalendarIcon,
  ChevronDownIcon,
  ClockIcon,
  HashIcon,
  RoomIcon,
  SearchIcon
} from "@/components/UiIcons";
import {
  createRecentConversations,
  getRoomForPosition,
  getRoomOccupancy
} from "@/utils/space";

function matchesFilter(value, filterText) {
  if (!filterText) {
    return true;
  }

  return String(value).toLowerCase().includes(filterText.toLowerCase());
}

export default function SpaceSidebar({
  selfPlayer,
  players,
  connectedUsers,
  messagesByRoom,
  onStatusChange
}) {
  const [filterText, setFilterText] = useState("");

  const roomOccupancy = useMemo(() => getRoomOccupancy(players), [players]);
  const recentConversations = useMemo(
    () =>
      createRecentConversations(
        players.reduce((accumulator, player) => {
          accumulator[player.userId] = player;
          return accumulator;
        }, {}),
        messagesByRoom
      ),
    [messagesByRoom, players]
  );
  const nearbySet = useMemo(
    () => new Set(connectedUsers.map((connection) => connection.userId)),
    [connectedUsers]
  );

  const visibleRooms = roomOccupancy.filter((room) => matchesFilter(room.label, filterText));
  const visiblePlayers = [...players]
    .filter(
      (player) =>
        player.userId !== selfPlayer?.userId &&
        (matchesFilter(player.displayName, filterText) ||
          matchesFilter(player.statusLabel, filterText))
    )
    .sort((left, right) => left.displayName.localeCompare(right.displayName));

  return (
    <aside className="flex w-[280px] shrink-0 flex-col border-r border-black/6 bg-[#f8fafc] text-[#1d2433]">
      <div className="overflow-y-auto px-5 py-5">
        <div className="rounded-[18px] border border-black/8 bg-white px-4 py-3 shadow-[0_10px_35px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3">
            <SearchIcon className="h-4 w-4 text-[#7a8094]" />
            <input
              value={filterText}
              onChange={(event) => setFilterText(event.target.value)}
              placeholder="Search"
              className="w-full border-0 bg-transparent p-0 text-sm text-[#111827] outline-none placeholder:text-[#94a3b8]"
            />
            <span className="rounded-lg border border-black/8 px-2 py-1 text-[11px] font-semibold text-[#7a8094]">
              CMD K
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-1">
          <SidebarAction icon={<BellIcon className="h-4 w-4" />} label="Activities" />
          <SidebarAction
            icon={<ClockIcon className="h-4 w-4" />}
            label="Recent Conversations"
            badge={String(recentConversations.length)}
          />
          <SidebarAction icon={<CalendarIcon className="h-4 w-4" />} label="Today's Calendar" />
        </div>

        <SidebarSection title="Rooms">
          <SidebarAction icon={<RoomIcon className="h-4 w-4" />} label="Start New Call" />
          {visibleRooms.map((room) => {
            const selfInside = room.occupants.some(
              (player) => player.userId === selfPlayer?.userId
            );

            return (
              <SidebarRoomRow
                key={room.id}
                label={room.label}
                meta={`${room.occupants.length} inside`}
                active={selfInside}
              />
            );
          })}
        </SidebarSection>

        <SidebarSection title="Channels">
          {SPACE_CHANNELS.filter((channel) => matchesFilter(channel.label, filterText)).map(
            (channel) => (
              <SidebarAction
                key={channel.id}
                icon={<HashIcon className="h-4 w-4" />}
                label={channel.label}
              />
            )
          )}
        </SidebarSection>

        {selfPlayer ? (
          <SidebarSection title="Team">
            <div className="rounded-[22px] border border-black/6 bg-white px-4 py-4 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full text-xl text-white"
                  style={{
                    background: `linear-gradient(135deg, ${selfPlayer.color}, ${selfPlayer.accent})`
                  }}
                >
                  {selfPlayer.avatarGlyph}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#0f172a]">
                      {selfPlayer.displayName} (me)
                    </p>
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  </div>
                  <p className="truncate text-xs uppercase tracking-[0.18em] text-[#94a3b8]">
                    Guest
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {STATUS_PRESETS.map((status) => {
                  const selected = selfPlayer.statusId === status.id;

                  return (
                    <button
                      key={status.id}
                      type="button"
                      onClick={() => onStatusChange(status.id)}
                      className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                        selected
                          ? "border-[#1e293b] bg-[#1e293b] text-white"
                          : "border-black/8 bg-[#f8fafc] text-[#1e293b] hover:bg-[#eef2f7]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: status.color }}
                        />
                        <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                          {status.shortLabel}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              {visiblePlayers.map((player) => {
                const nearby = nearbySet.has(player.userId);
                const isSelf = player.userId === selfPlayer.userId;

                return (
                  <div
                    key={player.userId}
                    className="flex items-center gap-3 rounded-[20px] bg-white px-3 py-3 shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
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
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-[#0f172a]">
                          {player.displayName}
                        </p>
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            nearby || isSelf ? "bg-emerald-500" : "bg-amber-400"
                          }`}
                        />
                      </div>
                      <p className="truncate text-xs text-[#94a3b8]">
                        {isSelf ? "Guest" : "Online"} ·{" "}
                        {getRoomForPosition(player.position)?.label ?? "In space"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </SidebarSection>
        ) : null}

        <SidebarSection title="Offline">
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-[18px] bg-white px-3 py-3 text-sm font-medium text-[#64748b] shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
          >
            <span>Offline</span>
            <ChevronDownIcon className="h-4 w-4" />
          </button>
        </SidebarSection>
      </div>
    </aside>
  );
}

function SidebarSection({ title, children }) {
  return (
    <section className="mt-7">
      <h3 className="mb-3 px-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#94a3b8]">
        {title}
      </h3>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function SidebarAction({ icon, label, badge }) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-between rounded-[18px] px-3 py-3 text-left text-[15px] font-medium text-[#1e293b] transition hover:bg-white hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
    >
      <span className="flex items-center gap-3">
        <span className="text-[#64748b]">{icon}</span>
        {label}
      </span>
      {badge ? (
        <span className="rounded-full bg-[#6c63ff] px-2 py-1 text-[11px] font-semibold text-white">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

function SidebarRoomRow({ label, meta, active = false }) {
  return (
    <div
      className={`rounded-[18px] px-3 py-3 shadow-[0_8px_24px_rgba(15,23,42,0.06)] ${
        active ? "bg-[#1e293b] text-white" : "bg-white text-[#0f172a]"
      }`}
    >
      <div className="flex items-center gap-3">
        <RoomIcon className={`h-4 w-4 ${active ? "text-emerald-300" : "text-[#64748b]"}`} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{label}</p>
          <p className={`truncate text-xs ${active ? "text-white/65" : "text-[#94a3b8]"}`}>
            {meta}
          </p>
        </div>
      </div>
    </div>
  );
}
