import {
  MinusIcon,
  PlusIcon,
  SettingsIcon,
  TargetIcon
} from "@/components/UiIcons";

export default function ZoomControls({ zoomLevel, onZoomIn, onZoomOut, onReset }) {
  return (
    <div className="pointer-events-auto absolute bottom-28 right-6 z-20 flex flex-col gap-3">
      <FloatingButton label="Center" onClick={onReset}>
        <TargetIcon className="h-5 w-5" />
      </FloatingButton>
      <FloatingButton label="Zoom in" onClick={onZoomIn}>
        <PlusIcon className="h-5 w-5" />
      </FloatingButton>
      <div className="rounded-[22px] border border-black/6 bg-white px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#334155] shadow-[0_16px_40px_rgba(15,23,42,0.18)]">
        {Math.round(zoomLevel * 100)}%
      </div>
      <FloatingButton label="Zoom out" onClick={onZoomOut}>
        <MinusIcon className="h-5 w-5" />
      </FloatingButton>
      <FloatingButton label="Settings">
        <SettingsIcon className="h-5 w-5" />
      </FloatingButton>
    </div>
  );
}

function FloatingButton({ children, label, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-14 w-14 items-center justify-center rounded-[22px] border border-black/6 bg-white text-[#1e293b] shadow-[0_16px_40px_rgba(15,23,42,0.18)] transition hover:-translate-y-0.5 hover:bg-[#f8fafc]"
    >
      {children}
    </button>
  );
}
