import type { ZodError } from 'zod';

export type ValidationSource = 'body' | 'query' | 'headers';

export type ZodIssue = ZodError['issues'][number];
