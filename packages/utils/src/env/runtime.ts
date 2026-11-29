// Keep this small: clients and Convex need no server-wide parsing or Node I/O.
export const isProduction = (): boolean => process.env.NODE_ENV === 'production';
export const isDevelopment = (): boolean => process.env.NODE_ENV === 'development';
