import { prisma } from '../config/database.js';
import {
  decryptLegacyProjectSecretForMigration,
  encryptProjectSecret,
} from '../services/project-secret-encryption.js';

/**
 * Non-destructive transition script to re-encrypt any legacy plaintext or
 * old-key ProjectSecret rows under the primary PROJECT_SECRET_ENCRYPTION_KEY / ENCRYPTION_KEY.
 */
async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry-run');
  const secrets = await prisma.projectSecret.findMany({
    select: {
      id: true,
      projectId: true,
      name: true,
      valueCiphertext: true,
    },
    orderBy: [{ projectId: 'asc' }, { name: 'asc' }],
  });

  let plaintextMigrated = 0;
  let reEncrypted = 0;
  let failed = 0;

  for (const secret of secrets) {
    try {
      const { value, wasPlaintext } = decryptLegacyProjectSecretForMigration(
        secret.valueCiphertext,
        secret.projectId,
        secret.name,
      );

      if (!value) continue;

      const updatedCiphertext = encryptProjectSecret(value, secret.projectId, secret.name);

      if (!dryRun) {
        await prisma.projectSecret.update({
          where: { id: secret.id },
          data: { valueCiphertext: updatedCiphertext },
        });
      }

      if (wasPlaintext) {
        plaintextMigrated += 1;
      } else {
        reEncrypted += 1;
      }
    } catch (error) {
      failed += 1;
      console.error('Failed to transition project secret', {
        secretId: secret.id,
        projectId: secret.projectId,
        name: secret.name,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  console.log('Project secret transition summary', {
    dryRun,
    total: secrets.length,
    plaintextMigrated,
    reEncrypted,
    failed,
  });

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main()
  .catch((error) => {
    console.error('Secret migration failed:', error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
