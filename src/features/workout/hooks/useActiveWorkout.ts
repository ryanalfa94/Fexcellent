import { useCallback, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { useStore, useActiveWorkoutStore, useSettingsStore } from '../../../core/store';
import { WorkoutRepository } from '../../../core/database/repositories/WorkoutRepository';
import { ExerciseRepository } from '../../../core/database/repositories/ExerciseRepository';
import { SetRepository } from '../../../core/database/repositories/SetRepository';
import { PersonalRecordRepository } from '../../../core/database/repositories/PersonalRecordRepository';
import { TemplateRepository } from '../../../core/database/repositories/TemplateRepository';
import { StartWorkoutUseCase } from '../use-cases/StartWorkoutUseCase';
import { FinishWorkoutUseCase } from '../use-cases/FinishWorkoutUseCase';
import { AddExerciseUseCase } from '../use-cases/AddExerciseUseCase';
import { CompleteSetUseCase } from '../use-cases/CompleteSetUseCase';
import { WorkoutSet, WorkoutType } from '../types/workout.types';
import { useRestTimer } from '../../timer/hooks/useRestTimer';

// Singletons — repos are stateless (they use the db singleton internally)
const workoutRepo = new WorkoutRepository();
const exerciseRepo = new ExerciseRepository();
const setRepo = new SetRepository();
const prRepo = new PersonalRecordRepository();
const templateRepo = new TemplateRepository();

const startUseCase = new StartWorkoutUseCase(workoutRepo, exerciseRepo, templateRepo, setRepo);
const finishUseCase = new FinishWorkoutUseCase(workoutRepo, prRepo);
const addExerciseUseCase = new AddExerciseUseCase(exerciseRepo, setRepo);
const completeSetUseCase = new CompleteSetUseCase(setRepo, prRepo);

export function useActiveWorkout() {
  const activeWorkout = useActiveWorkoutStore((s) => s.activeWorkout);
  const setActiveWorkout = useActiveWorkoutStore((s) => s.setActiveWorkout);
  const addExerciseToActive = useActiveWorkoutStore((s) => s.addExerciseToActive);
  const removeExerciseFromActive = useActiveWorkoutStore((s) => s.removeExerciseFromActive);
  const updateExerciseInActive = useActiveWorkoutStore((s) => s.updateExerciseInActive);
  const addSetToActive = useActiveWorkoutStore((s) => s.addSetToActive);
  const updateSetInActive = useActiveWorkoutStore((s) => s.updateSetInActive);
  const removeSetFromActive = useActiveWorkoutStore((s) => s.removeSetFromActive);
  const clearActiveWorkout = useActiveWorkoutStore((s) => s.clearActiveWorkout);
  const updateActiveWorkout = useActiveWorkoutStore((s) => s.updateActiveWorkout);

  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const autoStartTimer = useSettingsStore((s) => s.autoStartTimer);
  const defaultRestDuration = useSettingsStore((s) => s.defaultRestDuration);

  const { start: startTimer } = useRestTimer();

  const startWorkout = useCallback(
    (opts: { name?: string; type?: WorkoutType; templateId?: number } = {}) => {
      const session = startUseCase.execute(opts);
      setActiveWorkout(session);
      return session;
    },
    [setActiveWorkout]
  );

  const finishWorkout = useCallback(() => {
    if (!activeWorkout) return null;
    const summary = finishUseCase.execute(activeWorkout);
    clearActiveWorkout();
    return summary;
  }, [activeWorkout, clearActiveWorkout]);

  const addExercise = useCallback(
    (exerciseId: number) => {
      if (!activeWorkout) return;
      const position = activeWorkout.exercises.length;
      const we = addExerciseUseCase.execute({
        workoutId: activeWorkout.id,
        exerciseId,
        currentPosition: position,
      });
      addExerciseToActive(we);
    },
    [activeWorkout, addExerciseToActive]
  );

  const removeExercise = useCallback(
    (workoutExerciseId: number) => {
      exerciseRepo.removeFromWorkout(workoutExerciseId);
      removeExerciseFromActive(workoutExerciseId);
    },
    [removeExerciseFromActive]
  );

  const addSet = useCallback(
    (workoutExerciseId: number) => {
      if (!activeWorkout) return;
      const we = activeWorkout.exercises.find((e) => e.id === workoutExerciseId);
      if (!we) return;

      const now = Date.now();
      const lastSet = we.sets[we.sets.length - 1];
      const position = setRepo.getNextPosition(workoutExerciseId);

      const set = setRepo.create({
        workoutExerciseId,
        position,
        reps: lastSet?.reps,
        weight: lastSet?.weight,
        setType: lastSet?.setType ?? 'working',
        isComplete: false,
        createdAt: now,
        updatedAt: now,
      });
      addSetToActive(workoutExerciseId, set);
    },
    [activeWorkout, addSetToActive]
  );

  const updateSet = useCallback(
    (workoutExerciseId: number, setId: number, updates: Partial<WorkoutSet>) => {
      setRepo.update(setId, updates);
      updateSetInActive(workoutExerciseId, setId, updates);
    },
    [updateSetInActive]
  );

  const completeSet = useCallback(
    (workoutExerciseId: number, setId: number, exerciseId: number) => {
      if (!activeWorkout) return;

      const result = completeSetUseCase.execute({
        setId,
        workoutSessionId: activeWorkout.id,
        exerciseId,
      });

      // Optimistic update
      updateSetInActive(workoutExerciseId, setId, {
        isComplete: true,
        completedAt: result.set.completedAt,
      });

      if (hapticsEnabled) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      if (autoStartTimer) {
        const we = activeWorkout.exercises.find((e) => e.id === workoutExerciseId);
        const duration = we?.restOverride ?? defaultRestDuration;
        startTimer(duration);
      }

      return result;
    },
    [activeWorkout, updateSetInActive, hapticsEnabled, autoStartTimer, defaultRestDuration, startTimer]
  );

  const uncompleteSet = useCallback(
    (workoutExerciseId: number, setId: number) => {
      setRepo.markIncomplete(setId);
      updateSetInActive(workoutExerciseId, setId, { isComplete: false, completedAt: undefined });
    },
    [updateSetInActive]
  );

  const deleteSet = useCallback(
    (workoutExerciseId: number, setId: number) => {
      setRepo.delete(setId);
      removeSetFromActive(workoutExerciseId, setId);
    },
    [removeSetFromActive]
  );

  const updateWorkoutName = useCallback(
    (name: string) => {
      if (!activeWorkout) return;
      workoutRepo.update(activeWorkout.id, { name });
      updateActiveWorkout({ name });
    },
    [activeWorkout, updateActiveWorkout]
  );

  const updateWorkoutNotes = useCallback(
    (notes: string) => {
      if (!activeWorkout) return;
      workoutRepo.update(activeWorkout.id, { notes });
      updateActiveWorkout({ notes });
    },
    [activeWorkout, updateActiveWorkout]
  );

  const updateWorkoutType = useCallback(
    (type: WorkoutType) => {
      if (!activeWorkout) return;
      workoutRepo.update(activeWorkout.id, { type });
      updateActiveWorkout({ type });
    },
    [activeWorkout, updateActiveWorkout]
  );

  const discardWorkout = useCallback(() => {
    if (!activeWorkout) return;
    workoutRepo.delete(activeWorkout.id);
    clearActiveWorkout();
  }, [activeWorkout, clearActiveWorkout]);

  const reorderExercise = useCallback(
    (weId: number, direction: 'up' | 'down') => {
      if (!activeWorkout) return;
      const exercises = [...activeWorkout.exercises];
      const idx = exercises.findIndex((e) => e.id === weId);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= exercises.length) return;

      // Swap positions in DB
      const posA = exercises[idx].position;
      const posB = exercises[swapIdx].position;
      exerciseRepo.updateWorkoutExercise(exercises[idx].id, { position: posB });
      exerciseRepo.updateWorkoutExercise(exercises[swapIdx].id, { position: posA });

      // Swap in state
      [exercises[idx], exercises[swapIdx]] = [exercises[swapIdx], exercises[idx]];
      exercises[idx] = { ...exercises[idx], position: posA };
      exercises[swapIdx] = { ...exercises[swapIdx], position: posB };
      setActiveWorkout({ ...activeWorkout, exercises });
    },
    [activeWorkout, setActiveWorkout]
  );

  const linkSuperset = useCallback(
    (weId1: number, weId2: number) => {
      const groupId = Date.now();
      exerciseRepo.updateWorkoutExercise(weId1, { supersetGroupId: groupId });
      exerciseRepo.updateWorkoutExercise(weId2, { supersetGroupId: groupId });
      updateExerciseInActive(weId1, { supersetGroupId: groupId });
      updateExerciseInActive(weId2, { supersetGroupId: groupId });
    },
    [updateExerciseInActive]
  );

  const unlinkSuperset = useCallback(
    (weId: number) => {
      exerciseRepo.updateWorkoutExercise(weId, { supersetGroupId: undefined });
      updateExerciseInActive(weId, { supersetGroupId: undefined });
    },
    [updateExerciseInActive]
  );

  return {
    activeWorkout,
    startWorkout,
    finishWorkout,
    discardWorkout,
    addExercise,
    removeExercise,
    addSet,
    updateSet,
    completeSet,
    uncompleteSet,
    deleteSet,
    updateWorkoutName,
    updateWorkoutNotes,
    updateWorkoutType,
    reorderExercise,
    linkSuperset,
    unlinkSuperset,
  };
}
