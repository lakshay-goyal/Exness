import type { ZodError } from 'zod';

export type ValidationSource = 'body' | 'query' | 'params' | 'headers';

export type ZodIssue = ZodError['issues'][number];
