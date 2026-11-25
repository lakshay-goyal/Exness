import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

// Convex replaces the old Postgres (Prisma) + MongoDB (snapshot) pair.
// Timestamps are epoch milliseconds; better-auth tables keep ISO-8601 date
// strings because the adapter runs with `supportsDates: false`.

const symbol = v.union(v.literal('btc'), v.literal('sol'), v.literal('eth'));
const side = v.union(v.literal('buy'), v.literal('sell'));
const optionalNumber = v.optional(v.union(v.number(), v.null()));
const optionalString = v.optional(v.union(v.string(), v.null()));

const positionFields = {
  orderId: v.string(),
  userId: v.string(),
  symbol,
  type: side,
  quantity: v.number(),
  leverage: v.number(),
  openPrice: v.number(),
  openTime: v.number(),
  takeProfit: optionalNumber,
  stopLoss: optionalNumber,
  stippage: optionalNumber,
};

export default defineSchema({
  // Trading account (was Prisma `User`).
  users: defineTable({
    userID: v.string(),
    email: v.string(),
    balance: v.number(),
  })
    .index('by_userID', ['userID'])
    .index('by_email', ['email']),

  // Positions currently open in the engine. Written in the same transaction
  // as the margin reservation, so a crash can never strand reserved margin —
  // this replaces the old periodic MongoDB snapshot.
  openOrders: defineTable(positionFields)
    .index('by_orderId', ['orderId'])
    .index('by_userId', ['userId']),

  // Closed trade history (was Prisma `Orders`), written by DBstorage from the
  // Upstash stream.
  orders: defineTable({
    ...positionFields,
    closePrice: v.number(),
    closeTime: v.number(),
    profitLoss: v.number(),
    closeReason: optionalString,
  })
    .index('by_orderId', ['orderId'])
    .index('by_userId_closeTime', ['userId', 'closeTime']),

  // ---- better-auth (model names match `modelName` in better-auth.ts) ----
  authUser: defineTable({
    id: v.string(),
    name: v.string(),
    email: v.string(),
    emailVerified: v.boolean(),
    image: optionalString,
    mobilePinHash: optionalString,
    mobilePinSetAt: optionalString,
    createdAt: v.string(),
    updatedAt: v.string(),
  })
    .index('by_auth_id', ['id'])
    .index('by_email', ['email']),

  authSession: defineTable({
    id: v.string(),
    expiresAt: v.string(),
    token: v.string(),
    createdAt: v.string(),
    updatedAt: v.string(),
    ipAddress: optionalString,
    userAgent: optionalString,
    userId: v.string(),
  })
    .index('by_auth_id', ['id'])
    .index('by_token', ['token'])
    .index('by_userId', ['userId']),

  authAccount: defineTable({
    id: v.string(),
    accountId: v.string(),
    providerId: v.string(),
    userId: v.string(),
    accessToken: optionalString,
    refreshToken: optionalString,
    idToken: optionalString,
    accessTokenExpiresAt: optionalString,
    refreshTokenExpiresAt: optionalString,
    scope: optionalString,
    password: optionalString,
    createdAt: v.string(),
    updatedAt: v.string(),
  })
    .index('by_auth_id', ['id'])
    .index('by_userId', ['userId']),

  authVerification: defineTable({
    id: v.string(),
    identifier: v.string(),
    value: v.string(),
    expiresAt: v.string(),
    createdAt: v.string(),
    updatedAt: v.string(),
  })
    .index('by_auth_id', ['id'])
    .index('by_identifier', ['identifier']),
});
