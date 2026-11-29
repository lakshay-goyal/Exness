import type { GenericId as Id } from 'convex/values';

export type AuthModel = 'authUser' | 'authSession' | 'authAccount' | 'authVerification';

export type FieldValue = string | number | boolean | null | string[] | number[] | undefined;

export type AuthRow = Record<string, FieldValue> & { _id: Id<AuthModel>; _creationTime: number };

export interface WhereClause {
  field: string;
  operator: string;
  value: FieldValue;
  connector: string;
  mode?: string;
}

export interface LooseQuery {
  withIndex: (
    name: string,
    range: (q: { eq: (field: string, value: unknown) => unknown }) => unknown,
  ) => { collect: () => Promise<AuthRow[]> };
  collect: () => Promise<AuthRow[]>;
}
