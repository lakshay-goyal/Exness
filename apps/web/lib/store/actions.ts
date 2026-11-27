import { createAction } from '@reduxjs/toolkit';

/** Clears all user-scoped state (logout / token change). */
export const sessionReset = createAction('session/reset');
