import * as TaskManager from 'expo-task-manager';
import { BACKGROUND_TIMER_TASK } from '../../../core/utils/constants';

// Background task is defined once at module scope (required by Expo Task Manager)
TaskManager.defineTask(BACKGROUND_TIMER_TASK, async () => {
  // The timer accuracy is maintained by storing startTime + duration in AsyncStorage
  // and recomputing remaining time from wall clock on resume.
  // This task is a heartbeat to keep the app alive; actual ticking happens in foreground.
  return null;
});

export { BACKGROUND_TIMER_TASK };
