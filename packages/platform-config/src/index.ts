export * from './env/environment-config.ts';
export * from './platform-constants.ts';
// Redis streams live at '@repo/platform-config/redis-streams' so Worker bundles never pull in
// the node-redis client.
