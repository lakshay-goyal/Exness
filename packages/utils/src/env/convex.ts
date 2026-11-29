/** Read only this secret: a Convex deployment has no API/Redis environment. */
export const requireConvexServerSecret = (): string => {
  const value = process.env.CONVEX_SERVER_SECRET;
  if (value === undefined || value === '') {
    throw new Error('CONVEX_SERVER_SECRET is not set');
  }
  return value;
};
