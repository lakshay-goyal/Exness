import { createAdapterFactory, type CleanedWhere } from 'better-auth/adapters';
import { api, getDb } from '@repo/db';

// better-auth storage on Convex. The factory handles id generation, field /
// model name mapping and (with supportsDates: false) Date <-> ISO-string
// conversion; the Convex functions in packages/db/convex/betterAuth.ts
// evaluate the where clauses.

type AuthModel = 'authUser' | 'authSession' | 'authAccount' | 'authVerification';

const AUTH_MODELS: readonly string[] = ['authUser', 'authSession', 'authAccount', 'authVerification'];

const toModel = (model: string): AuthModel => {
  if (!AUTH_MODELS.includes(model)) {
    throw new Error(`Convex adapter: unsupported better-auth model "${model}"`);
  }
  return model as AuthModel;
};

// Dates were already serialised by the factory; strip `undefined` (not a
// Convex value) and keep the shape the Convex validator expects.
const toWhere = (where: CleanedWhere[] = []) =>
  where.map(({ field, operator, value, connector, mode }) => ({
    field,
    operator,
    value: value instanceof Date ? value.toISOString() : value,
    connector,
    ...(mode === undefined ? {} : { mode }),
  }));

const withoutUndefined = (data: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));

export const convexAdapter = () =>
  createAdapterFactory({
    config: {
      adapterId: 'convex',
      adapterName: 'Convex Adapter',
      usePlural: false,
      supportsDates: false,
      supportsBooleans: true,
      supportsJSON: false,
      supportsArrays: false,
      transaction: false,
    },
    adapter: () => ({
      create: async ({ model, data }) => {
        const created = await getDb().mutation(api.betterAuth.create, {
          model: toModel(model),
          data: withoutUndefined(data),
        });
        return created as typeof data;
      },
      findOne: async ({ model, where }) =>
        (await getDb().query(api.betterAuth.findOne, { model: toModel(model), where: toWhere(where) })) as never,
      findMany: async ({ model, where, limit, offset, sortBy }) =>
        (await getDb().query(api.betterAuth.findMany, {
          model: toModel(model),
          where: toWhere(where),
          limit,
          ...(offset === undefined ? {} : { offset }),
          ...(sortBy === undefined ? {} : { sortBy }),
        })) as never,
      count: async ({ model, where }) =>
        getDb().query(api.betterAuth.count, { model: toModel(model), where: toWhere(where) }),
      update: async ({ model, where, update }) =>
        (await getDb().mutation(api.betterAuth.update, {
          model: toModel(model),
          where: toWhere(where),
          update: withoutUndefined(update as Record<string, unknown>),
        })) as never,
      updateMany: async ({ model, where, update }) =>
        getDb().mutation(api.betterAuth.updateMany, {
          model: toModel(model),
          where: toWhere(where),
          update: withoutUndefined(update),
        }),
      delete: async ({ model, where }) => {
        await getDb().mutation(api.betterAuth.deleteMany, { model: toModel(model), where: toWhere(where) });
      },
      deleteMany: async ({ model, where }) =>
        getDb().mutation(api.betterAuth.deleteMany, { model: toModel(model), where: toWhere(where) }),
    }),
  });
