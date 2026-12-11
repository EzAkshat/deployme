import { prisma } from '../config/database.js';
import { requireProjectPermission } from './project-authorization.js';
import { decryptProjectSecret, encryptProjectSecret } from './project-secret-encryption.js';

export class ProjectSecretServiceError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ProjectSecretServiceError';
  }
}

export async function listProjectSecrets(userId: number, projectId: string) {
  await requireProjectPermission(userId, projectId, 'MANAGE');

  return prisma.projectSecret.findMany({
    where: { projectId },
    select: {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { name: 'asc' },
  });
}

export async function upsertProjectSecret(
  userId: number,
  projectId: string,
  rawName: string,
  value: string,
) {
  await requireProjectPermission(userId, projectId, 'MANAGE');

  const name = rawName.toUpperCase();
  const encryptedValue = encryptProjectSecret(value, projectId, name);

  return prisma.projectSecret.upsert({
    where: {
      projectId_name: {
        projectId,
        name,
      },
    },
    create: {
      projectId,
      name,
      valueCiphertext: encryptedValue,
    },
    update: {
      valueCiphertext: encryptedValue,
    },
    select: {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function updateProjectSecret(
  userId: number,
  projectId: string,
  secretId: string,
  input: { name?: string; value?: string },
) {
  await requireProjectPermission(userId, projectId, 'MANAGE');

  const existing = await prisma.projectSecret.findFirst({
    where: { id: secretId, projectId },
  });

  if (!existing) {
    throw new ProjectSecretServiceError(404, 'Secret not found.');
  }

  const newName = input.name ? input.name.toUpperCase() : existing.name;
  let newCiphertext = existing.valueCiphertext;

  if (input.value) {
    newCiphertext = encryptProjectSecret(input.value, projectId, newName);
  } else if (input.name && newName !== existing.name) {
    let decrypted: string;
    try {
      decrypted = decryptProjectSecret(existing.valueCiphertext, projectId, existing.name);
    } catch {
      throw new ProjectSecretServiceError(
        422,
        'Existing secret could not be decrypted. Provide a new secret value to replace it.',
      );
    }
    newCiphertext = encryptProjectSecret(decrypted, projectId, newName);
  }

  return prisma.projectSecret.update({
    where: { id: secretId },
    data: {
      name: newName,
      valueCiphertext: newCiphertext,
    },
    select: {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function deleteProjectSecret(
  userId: number,
  projectId: string,
  secretId: string,
): Promise<void> {
  await requireProjectPermission(userId, projectId, 'MANAGE');

  const deleted = await prisma.projectSecret.deleteMany({
    where: {
      id: secretId,
      projectId,
    },
  });

  if (deleted.count === 0) {
    throw new ProjectSecretServiceError(404, 'Secret not found.');
  }
}
