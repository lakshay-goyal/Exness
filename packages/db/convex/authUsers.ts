import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import type { Doc } from './_generated/dataModel';
import { assertServerSecret, serverSecret } from './lib/server';

// Direct reads of better-auth's user table for the backend's mobile flows
// (everything else goes through the generic adapter in betterAuth.ts).

export interface AuthUserRecord {
  id: string;
  name: string;
  email: string;
  image: string | null;
  mobilePinHash: string | null;
}

const toRecord = (user: Doc<'authUser'>): AuthUserRecord => ({
  id: user.id,
  name: user.name,
  email: user.email,
  image: user.image ?? null,
  mobilePinHash: user.mobilePinHash ?? null,
});

export const getById = query({
  args: { ...serverSecret, id: v.string() },
  handler: async (ctx, { secret, id }): Promise<AuthUserRecord | null> => {
    assertServerSecret(secret);
    const user = await ctx.db
      .query('authUser')
      .withIndex('by_auth_id', (q) => q.eq('id', id))
      .first();
    return user === null ? null : toRecord(user);
  },
});

export const getByEmail = query({
  args: { ...serverSecret, email: v.string() },
  handler: async (ctx, { secret, email }): Promise<AuthUserRecord | null> => {
    assertServerSecret(secret);
    const user = await ctx.db
      .query('authUser')
      .withIndex('by_email', (q) => q.eq('email', email))
      .first();
    return user === null ? null : toRecord(user);
  },
});

export const setMobilePin = mutation({
  args: { ...serverSecret, id: v.string(), mobilePinHash: v.string() },
  handler: async (ctx, { secret, id, mobilePinHash }): Promise<boolean> => {
    assertServerSecret(secret);
    const user = await ctx.db
      .query('authUser')
      .withIndex('by_auth_id', (q) => q.eq('id', id))
      .first();
    if (user === null) {
      return false;
    }
    const now = new Date().toISOString();
    await ctx.db.patch(user._id, { mobilePinHash, mobilePinSetAt: now, updatedAt: now });
    return true;
  },
});
