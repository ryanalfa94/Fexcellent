import { useEffect, useRef, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { AppState } from 'react-native';
import { useTimerStore, useSettingsStore } from '../../../core/store';
import { TimerService } from '../services/TimerService';

const TICK_MS = 500;

export function useRestTimer() {
  const timer = useTimerStore((s) => s.timer);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const startTimer = useTimerStore((s) => s.startTimer);
  const pauseTimer = useTimerStore((s) => s.pauseTimer);
  const resumeTimer = useTimerStore((s) => s.resumeTimer);
  const resetTimer = useTimerStore((s) => s.resetTimer);
  const finishTimer = useTimerStore((s) => s.finishTimer);
  const adjustTimer = useTimerStore((s) => s.adjustTimer);

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const remainingRef = useRef<number>(timer.remainingAtPause);

  // Compute remaining from wall clock
  const computeRemaining = useCallback((): number => {
    const t = timer;
    if (t.status === 'idle' || t.status === 'finished') return 0;
    if (t.status === 'paused') return t.remainingAtPause;
    if (!t.startTime) return t.remainingAtPause;
    const elapsed = (Date.now() - t.startTime) / 1000;
    return Math.max(0, t.remainingAtPause - elapsed);
  }, [timer]);

  // Tick interval — only runs while 'running'
  useEffect(() => {
    if (timer.status !== 'running') {
      if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
      return;
    }

    tickRef.current = setInterval(() => {
      const remaining = computeRemaining();
      remainingRef.current = remaining;

      if (remaining <= 0) {
        clearInterval(tickRef.current!);
        tickRef.current = null;
        finishTimer();
        TimerService.clear();
        if (hapticsEnabled) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    }, TICK_MS);

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [timer.status, computeRemaining, finishTimer, hapticsEnabled]);

  // Restore timer state when app comes back to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextState) => {
      if (nextState === 'active') {
        const persisted = await TimerService.restore();
        if (!persisted) return;
        const remaining = TimerService.computeRemaining(persisted);
        if (remaining <= 0) {
          finishTimer();
          await TimerService.clear();
          return;
        }
        if (!persisted.isPaused) {
          // Re-sync store startTime so tick stays accurate
          startTimer(Math.ceil(remaining));
          await TimerService.startWithNotification(Math.ceil(remaining));
        }
      }
    });
    return () => subscription.remove();
  }, [startTimer, finishTimer]);

  const handleStart = useCallback(
    async (duration: number) => {
      startTimer(duration);
      await TimerService.startWithNotification(duration);
      if (hapticsEnabled) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    },
    [startTimer, hapticsEnabled]
  );

  const handlePause = useCallback(async () => {
    const remaining = computeRemaining();
    pauseTimer(remaining);
    await TimerService.pauseNotification(remaining);
  }, [pauseTimer, computeRemaining]);

  const handleResume = useCallback(async () => {
    const remaining = timer.remainingAtPause;
    resumeTimer();
    await TimerService.resumeNotification(remaining);
  }, [resumeTimer, timer.remainingAtPause]);

  const handleReset = useCallback(async () => {
    resetTimer();
    await TimerService.clear();
  }, [resetTimer]);

  const handleSkip = useCallback(async () => {
    finishTimer();
    await TimerService.clear();
  }, [finishTimer]);

  const handleAdjust = useCallback(
    async (deltaSeconds: number) => {
      const remaining = computeRemaining();
      adjustTimer(deltaSeconds, remaining);
      if (timer.status === 'running') {
        const newRemaining = Math.max(0, remaining + deltaSeconds);
        await TimerService.startWithNotification(newRemaining);
      }
    },
    [adjustTimer, computeRemaining, timer.status]
  );

  return {
    timer,
    remaining: computeRemaining(),
    start: handleStart,
    pause: handlePause,
    resume: handleResume,
    reset: handleReset,
    skip: handleSkip,
    adjust: handleAdjust,
  };
}
