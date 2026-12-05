import type {
  ArgsWithoutSecret,
  ConvexServerClientOptions,
  ServerFunction,
} from '@repo/shared-contracts/trading-database/client/convex-server-client';
import { config } from '@repo/utils/env';
import { ConvexHttpClient } from 'convex/browser';
import type { FunctionArgs, FunctionReturnType } from 'convex/server';

/** A hung Convex call (lost response, stalled socket) fails after this long instead of blocking its caller. */
const DEFAULT_REQUEST_TIMEOUT_MS = 10_000;

/** Server-only Convex HTTP adapter that adds the shared server secret to each query and mutation. */
export class ConvexServerClient {
  private readonly client: ConvexHttpClient;
  private readonly secret: string;

  constructor({
    url,
    secret,
    fetch: baseFetch = globalThis.fetch,
    requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
  }: ConvexServerClientOptions) {
    const fetchWithTimeout = ((input: Parameters<typeof fetch>[0], init?: RequestInit) =>
      baseFetch(input, {
        ...init,
        signal: init?.signal ?? AbortSignal.timeout(requestTimeoutMs),
      })) as typeof globalThis.fetch;
    this.client = new ConvexHttpClient(url, {
      // Self-hosted / local (`npx convex dev`) deployments are not *.convex.cloud.
      skipConvexDeploymentUrlCheck: !url.includes('.convex.cloud'),
      logger: false,
      fetch: fetchWithTimeout,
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

let shared: ConvexServerClient | undefined = undefined;

// Lazily constructed from CONVEX_URL / CONVEX_SERVER_SECRET so importing this
// module never throws in a process that does not touch the database.
/** Returns the lazy shared server client configured by CONVEX_URL and CONVEX_SERVER_SECRET; missing values fail on first use. */
export const getTradingDatabase = (): ConvexServerClient => {
  shared ??= new ConvexServerClient({
    url: config.CONVEX_URL,
    secret: config.CONVEX_SERVER_SECRET,
  });
  return shared;
};

export type { ConvexServerClientOptions } from '@repo/shared-contracts/trading-database/client/convex-server-client';
