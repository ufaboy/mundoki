import { applyExerciseOutcome, AttemptRecord, PlayerGameState } from './gameState';

/** Answers kept only for the family report: a wrong mission answer or a training-game round. */
export function isLoggedOnly(attempt: AttemptRecord): boolean {
  return attempt.source === 'game' || (attempt.source === 'mission' && !attempt.isCorrect);
}

/** Rebase answers not acknowledged by the server, including answers made during the request. */
export function reconcileSyncedState(local: PlayerGameState, server: PlayerGameState,
  acknowledged: string[], premium: boolean): PlayerGameState {
  const ids = new Set(acknowledged);
  let state = { ...server, reducedMotion: local.reducedMotion, pendingSyncAttempts: [] };
  for (const attempt of local.pendingSyncAttempts) {
    if (ids.has(attempt.attemptId)) continue;
    if (isLoggedOnly(attempt)) {
      // Still waiting for the server; it never changes the game state.
      state = { ...state, pendingSyncAttempts: [...state.pendingSyncAttempts, attempt] };
    } else {
      state = applyExerciseOutcome(state, attempt, premium).nextState;
    }
    ids.add(attempt.attemptId);
  }
  return state;
}
