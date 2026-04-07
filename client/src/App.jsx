import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import ActionDock from "@/components/ActionDock";
import AvatarSelection from "@/components/AvatarSelection";
import ChatDock from "@/components/ChatDock";
import MiniMap from "@/components/MiniMap";
import SpaceSidebar from "@/components/SpaceSidebar";
import SpaceTopBar from "@/components/SpaceTopBar";
import WorkspacePanel from "@/components/WorkspacePanel";
import ZoomControls from "@/components/ZoomControls";
import { readMovementVector, useKeyboardMovement } from "@/hooks/useKeyboardMovement";
import { useMultiplayerSocket } from "@/hooks/useMultiplayerSocket";
import {
  DEBUG_TOGGLE_KEY,
  MOVEMENT_SPEED,
  WORLD_HEIGHT,
  WORLD_PADDING,
  WORLD_WIDTH
} from "@/utils/constants";
import { clamp } from "@/utils/geometry";

const CosmosStage = lazy(() => import("@/components/CosmosStage"));

function isEditableElement(target) {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  );
}

function clampZoom(value) {
  return clamp(value, 0.62, 1.18);
}

const REACTION_OPTIONS = ["\u{1F44B}", "\u{1F680}", "\u{1F44D}", "\u{2728}", "\u{1F389}"];
const DEFAULT_TIMER_SECONDS = 15 * 60;

export default function App() {
  const [profile, setProfile] = useState(null);
  const [debugMode, setDebugMode] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(0.84);
  const [destination, setDestination] = useState(null);
  const [activePanel, setActivePanel] = useState(null);
  const [notes, setNotes] = useState("");
  const [timerSeconds, setTimerSeconds] = useState(DEFAULT_TIMER_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);
  const [dockState, setDockState] = useState({
    micEnabled: true,
    cameraEnabled: true,
    isSharing: false,
    isRecording: false,
    handRaised: false,
    reaction: null
  });
  const [moveModeEnabled, setMoveModeEnabled] = useState(true);
  const {
    state,
    stateRef,
    moveSelf,
    sendMessage,
    updateStatus,
    setSelectedPeerId,
    activeConnection,
    activeMessages
  } = useMultiplayerSocket(profile);
  const controlsRef = useKeyboardMovement(Boolean(profile));
  const destinationRef = useRef(null);

  useEffect(() => {
    destinationRef.current = destination;
  }, [destination]);

  useEffect(() => {
    if (!profile) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (isEditableElement(event.target)) {
        return;
      }

      if (event.shiftKey) {
        const statusShortcutMap = {
          Digit1: "available",
          Digit2: "listening",
          Digit3: "focusing",
          Digit4: "away"
        };
        const statusId = statusShortcutMap[event.code];

        if (statusId) {
          event.preventDefault();
          updateStatus(statusId);
          return;
        }
      }

      if (event.code === DEBUG_TOGGLE_KEY) {
        event.preventDefault();
        setDebugMode((currentValue) => !currentValue);
      }

      if (event.code === "Equal") {
        event.preventDefault();
        setZoomLevel((currentValue) => clampZoom(currentValue + 0.06));
      }

      if (event.code === "Minus") {
        event.preventDefault();
        setZoomLevel((currentValue) => clampZoom(currentValue - 0.06));
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [profile, updateStatus]);

  useEffect(() => {
    if (!profile) {
      return undefined;
    }

    let animationFrameId = 0;
    let previousTimestamp = performance.now();

    function tick(timestamp) {
      const deltaTime = Math.min((timestamp - previousTimestamp) / 1000, 0.05);
      previousTimestamp = timestamp;

      const session = stateRef.current;
      const selfPlayer = session.selfId ? session.players[session.selfId] : null;

      if (selfPlayer) {
        const direction = readMovementVector(controlsRef.current);

        if (direction.x !== 0 || direction.y !== 0) {
          if (destinationRef.current) {
            setDestination(null);
          }

          moveSelf({
            x: clamp(
              selfPlayer.position.x + direction.x * MOVEMENT_SPEED * deltaTime,
              WORLD_PADDING,
              WORLD_WIDTH - WORLD_PADDING
            ),
            y: clamp(
              selfPlayer.position.y + direction.y * MOVEMENT_SPEED * deltaTime,
              WORLD_PADDING,
              WORLD_HEIGHT - WORLD_PADDING
            )
          });
        } else if (moveModeEnabled && destinationRef.current) {
          const deltaX = destinationRef.current.x - selfPlayer.position.x;
          const deltaY = destinationRef.current.y - selfPlayer.position.y;
          const distance = Math.hypot(deltaX, deltaY);

          if (distance <= 10) {
            setDestination(null);
          } else {
            const step = Math.min(distance, MOVEMENT_SPEED * deltaTime);
            moveSelf({
              x: clamp(
                selfPlayer.position.x + (deltaX / distance) * step,
                WORLD_PADDING,
                WORLD_WIDTH - WORLD_PADDING
              ),
              y: clamp(
                selfPlayer.position.y + (deltaY / distance) * step,
                WORLD_PADDING,
                WORLD_HEIGHT - WORLD_PADDING
              )
            });
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(tick);
    }

    animationFrameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [controlsRef, moveModeEnabled, moveSelf, profile, stateRef]);

  useEffect(() => {
    if (!timerRunning) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setTimerSeconds((currentValue) => {
        if (currentValue <= 1) {
          window.clearInterval(intervalId);
          setTimerRunning(false);
          return DEFAULT_TIMER_SECONDS;
        }

        return currentValue - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [timerRunning]);

  useEffect(() => {
    if (!dockState.reaction) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setDockState((currentValue) => ({ ...currentValue, reaction: null }));
    }, 2400);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [dockState.reaction]);

  useEffect(() => {
    if (!activeConnection && activePanel === "chat") {
      setActivePanel(null);
    }
  }, [activeConnection, activePanel]);

  useEffect(() => {
    if (!moveModeEnabled) {
      setDestination(null);
    }
  }, [moveModeEnabled]);

  const players = useMemo(() => Object.values(state.players), [state.players]);
  const selfPlayer = state.selfId ? state.players[state.selfId] : null;

  function togglePanel(panelId) {
    setActivePanel((currentValue) => (currentValue === panelId ? null : panelId));
  }

  function handleDockAction(actionId) {
    switch (actionId) {
      case "mic":
        setDockState((currentValue) => ({
          ...currentValue,
          micEnabled: !currentValue.micEnabled
        }));
        return;
      case "camera":
        setDockState((currentValue) => ({
          ...currentValue,
          cameraEnabled: !currentValue.cameraEnabled
        }));
        return;
      case "share":
        setDockState((currentValue) => ({
          ...currentValue,
          isSharing: !currentValue.isSharing
        }));
        togglePanel("share");
        return;
      case "invite":
        togglePanel("invite");
        return;
      case "record":
        setDockState((currentValue) => ({
          ...currentValue,
          isRecording: !currentValue.isRecording
        }));
        return;
      case "move":
        setMoveModeEnabled((currentValue) => !currentValue);
        return;
      case "hand":
        setDockState((currentValue) => ({
          ...currentValue,
          handRaised: !currentValue.handRaised
        }));
        return;
      case "react":
        setDockState((currentValue) => ({
          ...currentValue,
          reaction:
            REACTION_OPTIONS[Math.floor(Math.random() * REACTION_OPTIONS.length)]
        }));
        return;
      case "action":
        setDebugMode((currentValue) => !currentValue);
        togglePanel("action");
        return;
      case "chat":
        if (activeConnection) {
          togglePanel("chat");
        }
        return;
      case "apps":
        togglePanel("apps");
        return;
      default:
    }
  }

  async function handleCopyInviteLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch (error) {
      console.warn("Unable to copy invite link", error);
    }
  }

  if (!profile) {
    return <AvatarSelection onJoin={setProfile} />;
  }

  return (
    <div className="h-screen overflow-hidden bg-[#343746] pb-[98px]">
      <div className="flex h-full">
        <SpaceSidebar
          selfPlayer={selfPlayer}
          players={players}
          connectedUsers={state.connectedUsers}
          messagesByRoom={state.messagesByRoom}
          onStatusChange={updateStatus}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <SpaceTopBar
            playersCount={players.length}
            connectedCount={state.connectedUsers.length}
            moveModeEnabled={moveModeEnabled}
            isSharing={dockState.isSharing}
            isRecording={dockState.isRecording}
          />

          <main className="min-h-0 flex-1 px-4 py-4">
            <div className="relative min-h-0 h-full min-w-0 flex-1">
              <Suspense
                fallback={
                  <div className="panel-shell flex h-full min-h-[620px] items-center justify-center bg-[#2f3240]">
                    <div className="rounded-[24px] border border-white/10 bg-black/20 px-5 py-4 text-sm font-medium text-white/72">
                      Loading spatial office...
                    </div>
                  </div>
                }
              >
                <CosmosStage
                  players={players}
                  selfId={state.selfId}
                  connectedUsers={state.connectedUsers}
                  debugMode={debugMode}
                  destination={destination}
                  moveModeEnabled={moveModeEnabled}
                  onWorldTap={setDestination}
                  selfFeatures={dockState}
                  zoom={zoomLevel}
                />
              </Suspense>

              <div className="pointer-events-none absolute bottom-28 left-6 z-10 hidden xl:block">
                <div className="pointer-events-auto w-[320px]">
                  <MiniMap
                    players={players}
                    selfId={state.selfId}
                    connectedUsers={state.connectedUsers}
                    world={state.world}
                  />
                </div>
              </div>

              {activePanel === "chat" && activeConnection ? (
                <div className="absolute inset-y-6 right-24 z-20 hidden w-[360px] xl:block">
                  <ChatDock
                    selfId={state.selfId}
                    activeConnection={activeConnection}
                    connectedUsers={state.connectedUsers}
                    selectedPeerId={state.selectedPeerId}
                    messages={activeMessages}
                    onSelectPeer={setSelectedPeerId}
                    onSendMessage={sendMessage}
                  />
                </div>
              ) : null}

              {activePanel && activePanel !== "chat" ? (
                <div className="absolute inset-y-6 right-24 z-20 hidden w-[360px] xl:block">
                  <WorkspacePanel
                    tool={activePanel}
                    selfPlayer={selfPlayer}
                    players={players}
                    dockState={dockState}
                    moveModeEnabled={moveModeEnabled}
                    notes={notes}
                    timerSeconds={timerSeconds}
                    timerRunning={timerRunning}
                    onNotesChange={setNotes}
                    onToggleTimer={() => setTimerRunning((currentValue) => !currentValue)}
                    onResetTimer={() => {
                      setTimerRunning(false);
                      setTimerSeconds(DEFAULT_TIMER_SECONDS);
                    }}
                    onCopyInviteLink={handleCopyInviteLink}
                    onToggleDebug={() => setDebugMode((currentValue) => !currentValue)}
                  />
                </div>
              ) : null}

              <ZoomControls
                zoomLevel={zoomLevel}
                onZoomIn={() => setZoomLevel((currentValue) => clampZoom(currentValue + 0.06))}
                onZoomOut={() => setZoomLevel((currentValue) => clampZoom(currentValue - 0.06))}
                onReset={() => setZoomLevel(0.84)}
              />
            </div>
          </main>
        </div>
      </div>

      <ActionDock
        selfPlayer={selfPlayer}
        activeConnection={activeConnection}
        debugMode={debugMode}
        moveModeEnabled={moveModeEnabled}
        activePanel={activePanel}
        dockState={dockState}
        onAction={handleDockAction}
      />
    </div>
  );
}
