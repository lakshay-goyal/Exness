import { createAction } from '@reduxjs/toolkit';

/** Optimistic removal right after the backend confirms a close. */
export const openOrderRemoved = createAction<string>('trades/openOrderRemoved');
