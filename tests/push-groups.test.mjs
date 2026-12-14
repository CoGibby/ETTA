import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { matchDedupedWorklogsToGroups } from '../src/lib/push-groups.ts';

describe('matchDedupedWorklogsToGroups', () => {
  it('keeps every entry group when two groups share one issue and date', () => {
    const groups = [
      { entryIds: [1], worklog: { issueKey: 'OMCPSA-39', timeSpentMinutes: 45, startedDate: '2026-11-10' } },
      { entryIds: [2], worklog: { issueKey: 'omcpsa-39', timeSpentMinutes: 15, startedDate: '2026-11-10' } },
    ];

    const result = matchDedupedWorklogsToGroups(groups.map((g) => g.worklog), [], groups);

    assert.equal(result.finalGroups.length, 2);
    assert.deepEqual(result.finalGroups.map((g) => g.entryIds), [[1], [2]]);
    assert.equal(result.skippedEntries.length, 0);
  });

  it('marks every entry of a dedup-skipped group, not just the first', () => {
    const groups = [
      { entryIds: [7, 8], worklog: { issueKey: 'PAM-9', timeSpentMinutes: 30, startedDate: '2026-11-10' } },
    ];
    const skipped = [{ issueKey: 'PAM-9', date: '2026-11-10', timeSpentMinutes: 30, reason: 'All time already allocated' }];

    const result = matchDedupedWorklogsToGroups([], skipped, groups);

    assert.equal(result.finalGroups.length, 0);
    assert.deepEqual(result.skippedEntries, [
      { entryId: 7, reason: 'All time already allocated (Tempo)' },
      { entryId: 8, reason: 'All time already allocated (Tempo)' },
    ]);
  });

  it('matches partial pushes back to their original group and keeps unmatched worklogs out', () => {
    const groups = [
      { entryIds: [3], worklog: { issueKey: 'AI-1919', timeSpentMinutes: 60, startedDate: '2026-11-10' } },
    ];
    const toPush = [{ issueKey: 'AI-1919', timeSpentMinutes: 15, startedDate: '2026-11-10', comment: 'partial' }];

    const result = matchDedupedWorklogsToGroups(toPush, [], groups);

    assert.equal(result.finalGroups.length, 1);
    assert.equal(result.finalGroups[0].entryIds[0], 3);
    assert.equal(result.finalGroups[0].worklog.timeSpentMinutes, 15);
  });
});
