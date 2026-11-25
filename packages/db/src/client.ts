import { ConvexHttpClient } from 'convex/browser';
import type { FunctionArgs, FunctionReference, FunctionReturnType } from 'convex/server';

// Thin server-side Convex client: every deployment function takes a shared
// `secret` argument (see convex/lib/server.ts), injected here so callers only
// pass business arguments.

type ServerFunction<Kind extends 'query' | 'mutation'> = FunctionReference<
  Kind,
  'public',
  { secret: string }
>;

type ArgsWithoutSecret<Fn extends FunctionReference<'query' | 'mutation'>> = Omit<FunctionArgs<Fn>, 'secret'>;

export interface DatabaseOptions {
  url: string;
  secret: string;
  fetch?: typeof globalThis.fetch;
}

export class Database {
  private readonly client: ConvexHttpClient;
  private readonly secret: string;

  constructor({ url, secret, fetch }: DatabaseOptions) {
    this.client = new ConvexHttpClient(url, {
      // Self-hosted / local (`npx convex dev`) deployments are not *.convex.cloud.
      skipConvexDeploymentUrlCheck: !url.includes('.convex.cloud'),
      logger: false,
      ...(fetch === undefined ? {} : { fetch }),
    });
    this.secret = secret;
  }

  async query<Fn extends ServerFunction<'query'>>(
    fn: Fn,
    args: ArgsWithoutSecret<Fn>,
  ): Promise<FunctionReturnType<Fn>> {
    const call = this.client.query.bind(this.client) as (
      ref: Fn,
      input: FunctionArgs<Fn>,
    ) => Promise<FunctionReturnType<Fn>>;
    return call(fn, { ...args, secret: this.secret });
  }

  // `skipQueue`: ConvexHttpClient serialises mutations per client by default;
  // the Worker shares one client across concurrent requests, and every
  // mutation here is self-contained, so ordering between them is not needed.
  async mutation<Fn extends ServerFunction<'mutation'>>(
    fn: Fn,
    args: ArgsWithoutSecret<Fn>,
  ): Promise<FunctionReturnType<Fn>> {
    const call = this.client.mutation.bind(this.client) as (
      ref: Fn,
      input: FunctionArgs<Fn>,
      options: { skipQueue: boolean },
    ) => Promise<FunctionReturnType<Fn>>;
    return call(fn, { ...args, secret: this.secret }, { skipQueue: true });
  }
}

let shared: Database | undefined = undefined;

const readEnv = (name: 'CONVEX_URL' | 'CONVEX_SERVER_SECRET'): string => {
  const value = process.env[name];
  if (value === undefined || value === '') {
    throw new Error(`${name} is not set`);
  }
  return value;
};

// Lazily constructed from CONVEX_URL / CONVEX_SERVER_SECRET so importing this
// module never throws in a process that does not touch the database.
export const getDb = (): Database => {
  shared ??= new Database({ url: readEnv('CONVEX_URL'), secret: readEnv('CONVEX_SERVER_SECRET') });
  return shared;
};
