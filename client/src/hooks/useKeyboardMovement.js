import { useEffect, useRef } from "react";
import { normalizeVector } from "@/utils/geometry";

const KEY_TO_DIRECTION = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right"
};

function isEditableElement(target) {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  );
}

function resetControls(controlsRef) {
  controlsRef.current = {
    up: false,
    down: false,
    left: false,
    right: false
  };
}

export function useKeyboardMovement(enabled) {
  const controlsRef = useRef({
    up: false,
    down: false,
    left: false,
    right: false
  });

  useEffect(() => {
    if (!enabled) {
      resetControls(controlsRef);
      return undefined;
    }

    function updateDirection(code, pressed) {
      const direction = KEY_TO_DIRECTION[code];

      if (!direction) {
        return;
      }

      controlsRef.current[direction] = pressed;
    }

    function handleKeyDown(event) {
      if (event.repeat || isEditableElement(event.target)) {
        return;
      }

      if (KEY_TO_DIRECTION[event.code]) {
        event.preventDefault();
        updateDirection(event.code, true);
      }
    }

    function handleKeyUp(event) {
      updateDirection(event.code, false);
    }

    function handleBlur() {
      resetControls(controlsRef);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
      resetControls(controlsRef);
    };
  }, [enabled]);

  return controlsRef;
}

export function readMovementVector(controls) {
  return normalizeVector({
    x: (controls.right ? 1 : 0) - (controls.left ? 1 : 0),
    y: (controls.down ? 1 : 0) - (controls.up ? 1 : 0)
  });
}

