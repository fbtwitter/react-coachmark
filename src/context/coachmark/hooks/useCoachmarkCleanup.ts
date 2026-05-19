import React, { useCallback } from "react";

export const useCoachmarkCleanup = (
  interactionListenersRef: React.MutableRefObject<Map<any, any>>,
  interactionBlockersRef: React.MutableRefObject<Map<any, any>>
) => {
  const cleanupInteractionListeners = useCallback(() => {
    interactionListenersRef.current.forEach((cleanup: any) => cleanup());
    interactionListenersRef.current.clear();
  }, [interactionListenersRef]);

  const cleanupInteractionBlockers = useCallback(() => {
    interactionBlockersRef.current.forEach((blocker: HTMLElement) => {
      if (blocker?.parentElement) blocker.remove();
    });
    interactionBlockersRef.current.clear();
  }, [interactionBlockersRef]);

  return {
    cleanupInteractionListeners,
    cleanupInteractionBlockers,
  };
};
