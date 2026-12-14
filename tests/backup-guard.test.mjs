import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { shouldRefreshBackup } from '../src/lib/backup-guard.ts';

describe('shouldRefreshBackup (insider.7 DB backup guard)', () => {
  it('creates the first backup when none exists', () => {
    assert.equal(shouldRefreshBackup({ liveExists: true, liveSize: 10, backupExists: false }), true);
  });

  it('refreshes when the live DB is at least as large as the backup', () => {
    assert.equal(shouldRefreshBackup({ liveExists: true, liveSize: 500, backupExists: true, backupSize: 500 }), true);
    assert.equal(shouldRefreshBackup({ liveExists: true, liveSize: 600, backupExists: true, backupSize: 500 }), true);
  });

  it('never lets a wiped or shrunken DB clobber a good backup', () => {
    assert.equal(shouldRefreshBackup({ liveExists: true, liveSize: 100, backupExists: true, backupSize: 500 }), false);
  });

  it('does nothing when there is no live DB', () => {
    assert.equal(shouldRefreshBackup({ liveExists: false, backupExists: true, backupSize: 500 }), false);
  });
});
