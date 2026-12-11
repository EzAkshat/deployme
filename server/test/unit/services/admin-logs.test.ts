import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { recordSystemLog, getAdminSystemLogs } from '../../../src/services/admin-logs.js';

describe('admin logs service', () => {
  test('records and retrieves system logs', async () => {
    recordSystemLog({
      level: 'info',
      source: 'worker',
      message: 'Test build worker started',
      details: { jobId: 'test-123' },
    });

    const logs = await getAdminSystemLogs({ limit: 10 });
    assert.ok(logs.length > 0);
    const found = logs.find((l) => l.message === 'Test build worker started');
    assert.ok(found);
    assert.equal(found?.level, 'info');
    assert.equal(found?.source, 'worker');
    assert.deepEqual(found?.details, { jobId: 'test-123' });
  });

  test('filters logs by level and source', async () => {
    recordSystemLog({
      level: 'error',
      source: 'deployment',
      message: 'Test container execution error',
    });

    const errorLogs = await getAdminSystemLogs({ level: 'error' });
    assert.ok(errorLogs.every((l) => l.level === 'error'));

    const deployLogs = await getAdminSystemLogs({ source: 'deployment' });
    assert.ok(deployLogs.every((l) => l.source === 'deployment'));
  });

  test('filters logs by search query', async () => {
    recordSystemLog({
      level: 'warn',
      source: 'api',
      message: 'SpecialSearchKeywordWarning',
    });

    const searchResults = await getAdminSystemLogs({ search: 'SpecialSearchKeywordWarning' });
    assert.ok(searchResults.length >= 1);
    assert.equal(searchResults[0].message, 'SpecialSearchKeywordWarning');
  });
});
