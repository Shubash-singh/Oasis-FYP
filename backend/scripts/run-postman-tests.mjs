import { spawn } from 'child_process';
import newman from 'newman';
import waitOn from 'wait-on';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Constants
const PORT = process.env.PORT || 5000;
const SERVER_URL = `http://localhost:${PORT}`;
const COLLECTION_PATH = path.join(__dirname, '../test/Oasis_Gateways_Full_Suite.postman_collection.json');

console.log('Postman Integration Tests Runner');
console.log('================================');

let serverProcess = null;
let serverAlreadyRunning = false;

// Register cleanup to ensure server is killed on exit if we spawned it
const cleanup = () => {
  if (serverProcess) {
    console.log('Stopping spawned backend server...');
    serverProcess.kill('SIGTERM');
    serverProcess = null;
  }
};

process.on('exit', cleanup);
process.on('SIGINT', () => {
  cleanup();
  process.exit(1);
});
process.on('SIGTERM', () => {
  cleanup();
  process.exit(1);
});

try {
  // Check if the server is already running on the target port
  try {
    console.log(`Checking if server is already running at ${SERVER_URL}...`);
    await waitOn({
      resources: [SERVER_URL],
      timeout: 1500, // wait up to 1.5 seconds to see if it responds
    });
    serverAlreadyRunning = true;
    console.log('Server is already running! We will run Newman against the active instance.');
  } catch (err) {
    console.log('Server is not running. Spawning new backend server process...');
  }

  if (!serverAlreadyRunning) {
    // Spawn backend server as a background process
    serverProcess = spawn('node', ['index.js'], {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, PORT },
      stdio: 'inherit',
      shell: true
    });

    console.log(`Waiting for the newly spawned server to be ready at ${SERVER_URL}...`);
    await waitOn({
      resources: [SERVER_URL],
      timeout: 15000, // 15 seconds timeout
    });
    console.log('Spawned server is ready!');
  }

  console.log('Running Postman collection via Newman...');
  console.log(`Collection: ${COLLECTION_PATH}\n`);

  newman.run({
    collection: COLLECTION_PATH,
    reporters: 'cli',
    insecure: true
  }, (err, summary) => {
    // Stop the server if we spawned it
    cleanup();

    if (err) {
      console.error('Newman run encountered a fatal error:', err);
      process.exit(1);
    }

    if (summary.run.failures && summary.run.failures.length > 0) {
      console.error(`\n Newman run finished with ${summary.run.failures.length} assertion failure(s).`);
      process.exit(1);
    }

    console.log('\nAll Postman integration tests passed successfully!');
    process.exit(0);
  });
} catch (error) {
  console.error('Error starting server or waiting for port:', error);
  cleanup();
  process.exit(1);
}
