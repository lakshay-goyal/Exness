import type { FunctionArgs, FunctionReference } from 'convex/server';

export type ServerFunction<Kind extends 'query' | 'mutation'> = FunctionReference<
  Kind,
  'public',
  { secret: string }
>;

export type ArgsWithoutSecret<Fn extends FunctionReference<'query' | 'mutation'>> = Omit<
  FunctionArgs<Fn>,
  'secret'
>;

export interface ConvexServerClientOptions {
  url: string;
  secret: string;
  fetch?: typeof globalThis.fetch;
  /** Aborts a Convex HTTP call that has not answered within this many milliseconds. */
  requestTimeoutMs?: number;
}
