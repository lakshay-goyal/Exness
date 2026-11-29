import { createAction } from '@reduxjs/toolkit';

/**
 * A mutation (order placed or closed) made every in-flight read stale: lists
 * and balance drop the results of requests that started before it, so the
 * follow-up refetch is never skipped by the "one request at a time" guard.
 */
export const accountDataInvalidated = createAction('trades/accountDataInvalidated');
