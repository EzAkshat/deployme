import Docker from 'dockerode';
import { env } from './env.js';

function createDockerClient(): Docker {
  if (env.DOCKER_SOCKET_PATH) {
    return new Docker({
      socketPath: env.DOCKER_SOCKET_PATH,
      timeout: 30_000,
    });
  }

  if (env.DOCKER_HOST) {
    const parsed = new URL(env.DOCKER_HOST);
    if (parsed.protocol === 'unix:') {
      return new Docker({ socketPath: parsed.pathname, timeout: 30_000 });
    }
    if (parsed.protocol === 'npipe:') {
      return new Docker({ socketPath: parsed.pathname, timeout: 30_000 });
    }
    if (parsed.protocol === 'tcp:' || parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return new Docker({
        protocol: parsed.protocol === 'https:' ? 'https' : 'http',
        host: parsed.hostname,
        port: parsed.port ? Number(parsed.port) : 2375,
        timeout: 30_000,
      });
    }
  }

  const defaultSocketPath =
    process.platform === 'win32' ? '//./pipe/dockerDesktopLinuxEngine' : '/var/run/docker.sock';

  return new Docker({
    socketPath: defaultSocketPath,
    timeout: 30_000,
  });
}

export const docker = createDockerClient();
