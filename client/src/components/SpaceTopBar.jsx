import {
  ChevronDownIcon,
  ExpandIcon,
  GradientLogo,
  SettingsIcon,
  SpaceIcon,
  UsersIcon,
  VideoIcon
} from "@/components/UiIcons";

export default function SpaceTopBar({
  playersCount,
  connectedCount,
  moveModeEnabled,
  isSharing,
  isRecording
}) {
  return (
    <header className="mx-4 mt-4 flex h-[60px] items-center justify-between gap-4 rounded-[20px] border border-white/8 bg-[#14131f] px-4 text-white shadow-[0_20px_60px_rgba(0,0,0,0.24)]">
      <div className="flex min-w-0 items-center gap-3">
        <GradientLogo />
        <button
          type="button"
          className="inline-flex min-w-0 items-center gap-2 rounded-full px-2 py-1 text-left transition hover:bg-white/5"
        >
          <span className="truncate text-[15px] font-semibold tracking-[0.01em]">
            Virtual Office
          </span>
          <ChevronDownIcon className="h-4 w-4 text-white/60" />
        </button>
      </div>

      <div className="hidden items-center gap-3 md:flex">
        <HeaderAction label="Space" icon={<SpaceIcon className="h-4 w-4" />} active />
        <HeaderAction label="Call" icon={<VideoIcon className="h-4 w-4" />} />
        {moveModeEnabled ? <StatusPill label="Tap to walk" /> : null}
        {isSharing ? <StatusPill label="Sharing" tone="emerald" /> : null}
        {isRecording ? <StatusPill label="Recording" tone="rose" /> : null}
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1b1a29] px-3 py-2 text-xs font-semibold tracking-[0.22em] text-white/80">
          <UsersIcon className="h-4 w-4" />
          {Math.max(playersCount, 1)}/{Math.max(playersCount, 4)}
        </span>
        <IconButton label={`${connectedCount} nearby`}>
          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </IconButton>
        <IconButton label="Expand">
          <ExpandIcon className="h-4 w-4" />
        </IconButton>
        <IconButton label="Settings">
          <SettingsIcon className="h-4 w-4" />
        </IconButton>
      </div>
    </header>
  );
}

function HeaderAction({ icon, label, active = false }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${
        active
          ? "border-white/10 bg-[#2a283a] text-white"
          : "border-white/8 bg-white/5 text-white/78 hover:bg-white/8 hover:text-white"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function IconButton({ children, label }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/8 bg-white/5 text-white/75 transition hover:bg-white/10 hover:text-white"
    >
      {children}
    </button>
  );
}

function StatusPill({ label, tone = "slate" }) {
  const tones = {
    slate: "border-white/8 bg-white/5 text-white/75",
    emerald: "border-emerald-400/20 bg-emerald-500/12 text-emerald-200",
    rose: "border-rose-400/20 bg-rose-500/12 text-rose-200"
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${tones[tone]}`}
    >
      {label}
    </span>
  );
}
