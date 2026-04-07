import { useMemo, useState } from "react";
import { AVATAR_PRESETS } from "@shared/avatars.js";
import { STATUS_PRESETS } from "@shared/statuses.js";

const SAMPLE_NAMES = [
  "Stellar Scout",
  "Nebula Nomad",
  "Orbit Maker",
  "Comet Friend",
  "Lunar Pilot"
];

function getRandomName() {
  return SAMPLE_NAMES[Math.floor(Math.random() * SAMPLE_NAMES.length)];
}

export default function AvatarSelection({ onJoin }) {
  const [displayName, setDisplayName] = useState(() => getRandomName());
  const [selectedAvatarId, setSelectedAvatarId] = useState(AVATAR_PRESETS[0].id);
  const [selectedStatusId, setSelectedStatusId] = useState(STATUS_PRESETS[0].id);
  const selectedAvatar = useMemo(
    () =>
      AVATAR_PRESETS.find((avatar) => avatar.id === selectedAvatarId) ??
      AVATAR_PRESETS[0],
    [selectedAvatarId]
  );

  function handleSubmit(event) {
    event.preventDefault();

    const normalizedName = displayName.trim().slice(0, 18);

    onJoin({
      displayName: normalizedName || getRandomName(),
      avatarId: selectedAvatarId,
      statusId: selectedStatusId
    });
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <section className="panel-shell relative overflow-hidden p-8 sm:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,198,170,0.22),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(143,121,255,0.18),transparent_30%)]" />
          <div className="relative space-y-8">
            <div className="space-y-4">
              <span className="inline-flex rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-cosmos-200">
                Production-ready starter
              </span>
              <div className="space-y-3">
                <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                  Virtual Cosmos
                </h1>
                <p className="max-w-2xl text-base leading-7 text-white/72 sm:text-lg">
                  A warm, real-time multiplayer hangout with PixiJS rendering, Socket.IO
                  state sync, and proximity chat that opens automatically when two
                  travelers step within range.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                "Smooth WASD movement",
                "Hysteresis proximity rooms",
                "Live pair chat + history"
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-3xl border border-white/10 bg-black/15 px-4 py-5 text-sm text-white/80"
                >
                  {item}
                </div>
              ))}
            </div>

            <div className="rounded-[32px] border border-white/10 bg-[#0f0c18]/60 p-6">
              <div className="flex items-center gap-4">
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-[28px] text-4xl shadow-panel"
                  style={{
                    background: `linear-gradient(135deg, ${selectedAvatar.color}, ${selectedAvatar.accent})`
                  }}
                >
                  <span>{selectedAvatar.glyph}</span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.28em] text-cosmos-300">
                    Preview
                  </p>
                  <p className="text-2xl font-semibold text-white">{displayName}</p>
                  <p className="text-sm text-white/60">
                    Debug toggle: press <span className="font-semibold text-white">G</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <form className="panel-shell p-6 sm:p-8" onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cosmos-300">
                Enter the space
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-white">
                Choose your call sign and avatar
              </h2>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-white/80">Display name</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-white/25"
                maxLength={18}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Type your call sign"
              />
            </label>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-white/80">Avatar</span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-cosmos-200">
                  {AVATAR_PRESETS.length} presets
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                {AVATAR_PRESETS.map((avatar) => {
                  const selected = avatar.id === selectedAvatarId;

                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      className={`rounded-[24px] border px-4 py-4 text-left transition ${
                        selected
                          ? "border-white/30 bg-white/12"
                          : "border-white/10 bg-black/15 hover:border-white/20 hover:bg-white/8"
                      }`}
                      onClick={() => setSelectedAvatarId(avatar.id)}
                    >
                      <div
                        className="mb-3 flex h-16 w-16 items-center justify-center rounded-[22px] text-3xl"
                        style={{
                          background: `linear-gradient(135deg, ${avatar.color}, ${avatar.accent})`
                        }}
                      >
                        <span>{avatar.glyph}</span>
                      </div>
                      <p className="font-semibold text-white">{avatar.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-sm font-medium text-white/80">Status</span>
              <div className="grid gap-3">
                {STATUS_PRESETS.map((status) => {
                  const selected = status.id === selectedStatusId;

                  return (
                    <button
                      key={status.id}
                      type="button"
                      onClick={() => setSelectedStatusId(status.id)}
                      className={`rounded-[22px] border px-4 py-4 text-left transition ${
                        selected
                          ? "border-white/30 bg-white/12"
                          : "border-white/10 bg-black/15 hover:border-white/20 hover:bg-white/8"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: status.color }}
                        />
                        <span className="font-semibold text-white">{status.label}</span>
                      </div>
                      <p className="mt-2 text-sm text-white/60">{status.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-[#ff9966] to-[#6c63ff] px-5 py-3 text-base font-semibold text-white transition hover:brightness-105"
            >
              Launch into Virtual Cosmos
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
