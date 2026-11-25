// Refuse to start a second `next dev` for this app. On startup Next cleans its
// build dir (.next-dev), which deletes the manifests a dev server already
// running on the same port depends on — every page then returns 500 (ENOENT
// build-manifest.json). Exit before Next touches anything.
import net from 'node:net';

const port = Number(process.argv[2] ?? 3001);

const probe = net.createServer();
probe.once('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(
      `\n✖ Port ${port} is already in use — the web dev server is probably already running at http://localhost:${port}.\n` +
        `  Stop it first (e.g. \`pkill -f "next dev --port ${port}"\`) instead of starting a second one.\n`,
    );
    process.exit(1);
  }
  throw error;
});
probe.once('listening', () => {
  probe.close(() => process.exit(0));
});
probe.listen(port);
