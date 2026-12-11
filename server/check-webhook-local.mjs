import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { env } from './src/config/env.ts';
import { prisma } from './src/config/database.ts';

const projectId = 'cmw3ofs080002xwhy487eihlt';
const deliveryId = randomUUID();

try {
  assert.ok(env.GITHUB_WEBHOOK_SECRET, 'Set GITHUB_WEBHOOK_SECRET before running this check.');

  const latest = await prisma.deployment.findFirst({
    where: { projectId, status: 'READY', commitSha: { not: null } },
    orderBy: { createdAt: 'desc' },
    select: { commitSha: true },
  });
  assert.ok(latest?.commitSha, 'No READY portfolio deployment with a commit SHA was found.');

  const where = { projectId, commitSha: latest.commitSha };
  const before = await prisma.deployment.count({ where });

  const body = JSON.stringify({
    ref: 'refs/heads/main',
    after: latest.commitSha,
    deleted: false,
    repository: { id: 1447147753 },
    installation: { id: 175062985 },
  });
  const signature = createHmac('sha256', env.GITHUB_WEBHOOK_SECRET).update(body).digest('hex');

  async function send(label) {
    const response = await fetch(`http://127.0.0.1:${env.PORT}/webhooks/github`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-GitHub-Event': 'push',
        'X-GitHub-Delivery': deliveryId,
        'X-Hub-Signature-256': `sha256=${signature}`,
      },
      body,
    });
    const result = await response.json();
    console.log(label, response.status, result);
    return { status: response.status, result };
  }

  const first = await send('First delivery');
  assert.equal(first.status, 202);
  assert.equal(first.result.status, 'PROCESSED');
  assert.equal(typeof first.result.deploymentId, 'string');

  const repeat = await send('Repeated delivery');
  assert.equal(repeat.status, 200);
  assert.equal(repeat.result.status, 'PROCESSED');

  assert.equal(await prisma.deployment.count({ where }), before + 1);
  assert.equal(
    await prisma.deploymentOutbox.count({
      where: {
        deploymentId: first.result.deploymentId,
        eventType: 'DEPLOYMENT_REQUESTED',
      },
    }),
    1,
  );

  console.log('PASS: two deliveries, one deployment, one build request.');
} finally {
  await prisma.$disconnect();
}
