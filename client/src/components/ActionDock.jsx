import {
  AppsIcon,
  CameraIcon,
  ChatIcon,
  HandIcon,
  InviteIcon,
  MicIcon,
  MoveIcon,
  RecordIcon,
  ShareIcon,
  SparkIcon
} from "@/components/UiIcons";

const ACTION_ITEMS = [
  { id: "mic", icon: MicIcon },
  { id: "camera", icon: CameraIcon },
  { id: "share", icon: ShareIcon },
  { id: "invite", icon: InviteIcon },
  { id: "record", icon: RecordIcon },
  { id: "move", icon: MoveIcon },
  { id: "hand", icon: HandIcon },
  { id: "react", icon: SparkIcon },
  { id: "action", icon: SparkIcon },
  { id: "chat", icon: ChatIcon },
  { id: "apps", icon: AppsIcon }
];

export default function ActionDock({
  selfPlayer,
  activeConnection,
  debugMode,
  moveModeEnabled,
  activePanel,
  dockState,
  onAction
}) {
  const labels = {
    mic: dockState.micEnabled ? "Mute" : "Unmute",
    camera: dockState.cameraEnabled ? "Camera" : "Camera Off",
    share: dockState.isSharing ? "Sharing" : "Share",
    invite: "Invite",
    record: dockState.isRecording ? "Recording" : "Record",
    move: moveModeEnabled ? "Click Move" : "Move Off",
    hand: dockState.handRaised ? "Hand Up" : "Hand",
    react: dockState.reaction ? "Reacted" : "React",
    action: debugMode ? "Debug" : "Action",
    chat: activeConnection ? "Chat" : "No Chat",
    apps: "Apps"
  };

  return (
    <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-white/8 bg-[#11101d] px-6 py-3 text-white shadow-[0_-18px_45px_rgba(0,0,0,0.28)]">
      <div className="flex items-center justify-between gap-6">
        <div className="hidden min-w-[220px] items-center gap-3 lg:flex">
          {selfPlayer ? (
            <>
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full text-lg"
                style={{
                  background: `linear-gradient(135deg, ${selfPlayer.color}, ${selfPlayer.accent})`
                }}
              >
                {selfPlayer.avatarGlyph}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{selfPlayer.displayName}</p>
                <p className="truncate text-xs text-white/55">
                  {moveModeEnabled ? "Tap anywhere to walk" : "Keyboard movement only"}
                </p>
              </div>
            </>
          ) : null}
        </div>

        <div className="flex flex-1 items-center justify-center gap-2 overflow-x-auto px-2">
          {ACTION_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.id === "move"
                ? moveModeEnabled
                : item.id === "mic"
                  ? !dockState.micEnabled
                  : item.id === "camera"
                    ? !dockState.cameraEnabled
                    : item.id === "share"
                      ? dockState.isSharing
                      : item.id === "record"
                        ? dockState.isRecording
                        : item.id === "hand"
                          ? dockState.handRaised
                          : item.id === "action"
                            ? debugMode || activePanel === "action"
                            : item.id === "react"
                              ? Boolean(dockState.reaction)
                              : activePanel === item.id;

            return (
              <button
                key={item.id}
                type="button"
                disabled={item.id === "chat" && !activeConnection}
                onClick={() => onAction(item.id)}
                className={`flex min-w-[78px] flex-col items-center gap-1 rounded-2xl px-3 py-2 text-center transition ${
                  active
                    ? "bg-white/12 text-white"
                    : "text-white/72 hover:bg-white/6 hover:text-white"
                } disabled:cursor-not-allowed disabled:opacity-45`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium">{labels[item.id]}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="min-w-[84px] rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/16"
        >
          Leave
        </button>
      </div>
    </footer>
  );
}
