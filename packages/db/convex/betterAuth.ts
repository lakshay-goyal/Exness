import { v } from 'convex/values';
import { mutation, query, type QueryCtx } from './_generated/server';
import type { Id } from './_generated/dataModel';
import { assertServerSecret, serverSecret } from './lib/server';

// Storage functions behind the better-auth Convex adapter
// (apps/Backend/src/features/auth/services/convex-adapter.ts). The adapter
// factory already maps model/field names and serialises dates to ISO strings;
// these functions only evaluate better-auth `where` clauses — using an index
// for the common equality lookups (id, email, token, userId, identifier).

const AUTH_MODELS = ['authUser', 'authSession', 'authAccount', 'authVerification'] as const;
type AuthModel = (typeof AUTH_MODELS)[number];

// field -> index name (see schema.ts; Convex reserves the name `by_id`).
const INDEXES: Record<AuthModel, Readonly<Record<string, string>>> = {
  authUser: { id: 'by_auth_id', email: 'by_email' },
  authSession: { id: 'by_auth_id', token: 'by_token', userId: 'by_userId' },
  authAccount: { id: 'by_auth_id', userId: 'by_userId' },
  authVerification: { id: 'by_auth_id', identifier: 'by_identifier' },
};

type FieldValue = string | number | boolean | null | string[] | number[] | undefined;
type AuthRow = Record<string, FieldValue> & { _id: Id<AuthModel>; _creationTime: number };

interface WhereClause {
  field: string;
  operator: string;
  value: FieldValue;
  connector: string;
  mode?: string;
}

const model = v.union(...AUTH_MODELS.map((name) => v.literal(name)));
const where = v.array(
  v.object({
    field: v.string(),
    operator: v.string(),
    value: v.any(),
    connector: v.string(),
    mode: v.optional(v.string()),
  }),
);

// The generated reader is typed per table; the auth tables are addressed by a
// runtime model name, so they are read through this structural view instead.
interface LooseQuery {
  withIndex: (
    name: string,
    range: (q: { eq: (field: string, value: unknown) => unknown }) => unknown,
  ) => { collect: () => Promise<AuthRow[]> };
  collect: () => Promise<AuthRow[]>;
}

const lower = (value: unknown): unknown => (typeof value === 'string' ? value.toLowerCase() : value);

const matches = (row: AuthRow, clause: WhereClause): boolean => {
  const insensitive = clause.mode === 'insensitive';
  const actual = insensitive ? lower(row[clause.field]) : row[clause.field];
  const expected = insensitive ? lower(clause.value) : clause.value;
  const list = Array.isArray(clause.value)
    ? (clause.value as unknown[]).map((item) => (insensitive ? lower(item) : item))
    : [];

  switch (clause.operator) {
    case 'in':
      return list.includes(actual);
    case 'not_in':
      return !list.includes(actual);
    case 'contains':
      return typeof actual === 'string' && typeof expected === 'string' && actual.includes(expected);
    case 'starts_with':
      return typeof actual === 'string' && typeof expected === 'string' && actual.startsWith(expected);
    case 'ends_with':
      return typeof actual === 'string' && typeof expected === 'string' && actual.endsWith(expected);
    case 'ne':
      return actual !== expected;
    case 'gt':
      return expected != null && actual != null && actual > expected;
    case 'gte':
      return expected != null && actual != null && actual >= expected;
    case 'lt':
      return expected != null && actual != null && actual < expected;
    case 'lte':
      return expected != null && actual != null && actual <= expected;
    default:
      return expected === null ? actual == null : actual === expected;
  }
};

// Same left-to-right AND/OR folding as better-auth's reference memory adapter.
const matchesAll = (row: AuthRow, clauses: WhereClause[]): boolean => {
  const [first, ...rest] = clauses;
  if (first === undefined) {
    return true;
  }
  return rest.reduce(
    (result, clause) => (clause.connector === 'OR' ? result || matches(row, clause) : result && matches(row, clause)),
    matches(row, first),
  );
};

const indexableClause = (table: AuthModel, clauses: WhereClause[]): WhereClause | undefined => {
  if (clauses.some((clause) => clause.connector === 'OR')) {
    return undefined;
  }
  return clauses.find(
    (clause) =>
      clause.operator === 'eq' &&
      clause.mode !== 'insensitive' &&
      typeof clause.value === 'string' &&
      INDEXES[table][clause.field] !== undefined,
  );
};

const findRows = async (ctx: QueryCtx, table: AuthModel, clauses: WhereClause[]): Promise<AuthRow[]> => {
  const source = ctx.db.query(table) as unknown as LooseQuery;
  const indexed = indexableClause(table, clauses);
  const indexName = indexed === undefined ? undefined : INDEXES[table][indexed.field];
  const candidates =
    indexed === undefined || indexName === undefined
      ? await source.collect()
      : await source.withIndex(indexName, (q) => q.eq(indexed.field, indexed.value)).collect();
  return candidates.filter((row) => matchesAll(row, clauses));
};

const stripSystemFields = (row: AuthRow): Record<string, FieldValue> => {
  const { _id: _ignoredId, _creationTime: _ignoredCreationTime, ...fields } = row;
  return fields;
};

const compare = (a: FieldValue, b: FieldValue): number => {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
};

export const create = mutation({
  args: { ...serverSecret, model, data: v.any() },
  handler: async (ctx, { secret, model: table, data }): Promise<Record<string, FieldValue>> => {
    assertServerSecret(secret);
    await ctx.db.insert(table, data as never);
    return data as Record<string, FieldValue>;
  },
});

export const findOne = query({
  args: { ...serverSecret, model, where },
  handler: async (ctx, { secret, model: table, where: clauses }) => {
    assertServerSecret(secret);
    const [row] = await findRows(ctx, table, clauses);
    return row === undefined ? null : stripSystemFields(row);
  },
});

export const findMany = query({
  args: {
    ...serverSecret,
    model,
    where: v.optional(where),
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
    sortBy: v.optional(v.object({ field: v.string(), direction: v.string() })),
  },
  handler: async (ctx, { secret, model: table, where: clauses, limit, offset, sortBy }) => {
    assertServerSecret(secret);
    let rows = await findRows(ctx, table, clauses ?? []);
    if (sortBy !== undefined) {
      const direction = sortBy.direction === 'desc' ? -1 : 1;
      rows = rows.sort((a, b) => direction * compare(a[sortBy.field], b[sortBy.field]));
    }
    const start = offset ?? 0;
    return rows.slice(start, limit === undefined ? undefined : start + limit).map(stripSystemFields);
  },
});

export const count = query({
  args: { ...serverSecret, model, where: v.optional(where) },
  handler: async (ctx, { secret, model: table, where: clauses }): Promise<number> => {
    assertServerSecret(secret);
    return (await findRows(ctx, table, clauses ?? [])).length;
  },
});

export const update = mutation({
  args: { ...serverSecret, model, where, update: v.any() },
  handler: async (ctx, { secret, model: table, where: clauses, update: changes }) => {
    assertServerSecret(secret);
    const [row] = await findRows(ctx, table, clauses);
    if (row === undefined) {
      return null;
    }
    await ctx.db.patch(row._id, changes as never);
    return { ...stripSystemFields(row), ...(changes as Record<string, FieldValue>) };
  },
});

export const updateMany = mutation({
  args: { ...serverSecret, model, where, update: v.any() },
  handler: async (ctx, { secret, model: table, where: clauses, update: changes }): Promise<number> => {
    assertServerSecret(secret);
    const rows = await findRows(ctx, table, clauses);
    await Promise.all(
      rows.map(async (row) => {
        await ctx.db.patch(row._id, changes as never);
      }),
    );
    return rows.length;
  },
});

export const deleteMany = mutation({
  args: { ...serverSecret, model, where },
  handler: async (ctx, { secret, model: table, where: clauses }): Promise<number> => {
    assertServerSecret(secret);
    const rows = await findRows(ctx, table, clauses);
    await Promise.all(
      rows.map(async (row) => {
        await ctx.db.delete(row._id);
      }),
    );
    return rows.length;
  },
});
