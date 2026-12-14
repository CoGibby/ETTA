import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { classifyFavoriteIssues } from '../src/lib/favorite-validation.ts';

describe('classifyFavoriteIssues (favorites wipe guard)', () => {
  it('marks epics and milestones ineligible but keeps everything else', () => {
    const result = classifyFavoriteIssues(
      { issues: [
        { key: 'ETTA-2', fields: { issuetype: { name: 'Epic' } } },
        { key: 'ETTA-125', fields: { issuetype: { name: 'Bug' } } },
      ] },
      ['etta-2', 'ETTA-125']
    );
    assert.equal(result.unverifiable, false);
    assert.deepEqual(result.ineligible, [{ key: 'ETTA-2', reason: 'This issue is a Epic and cannot receive time.' }]);
  });

  it('treats an empty anonymous-search result as unverifiable instead of deleting all favorites', () => {
    const result = classifyFavoriteIssues({ issues: [] }, ['ETTA-108', 'ETTA-114', 'ETTA-118']);
    assert.equal(result.unverifiable, true);
    assert.deepEqual(result.ineligible, []);
  });

  it('still flags genuinely missing keys when other keys were found', () => {
    const result = classifyFavoriteIssues(
      { issues: [{ key: 'ETTA-125', fields: { issuetype: { name: 'Bug' } } }] },
      ['ETTA-125', 'GONE-1']
    );
    assert.equal(result.unverifiable, false);
    assert.deepEqual(result.ineligible, [{ key: 'GONE-1', reason: 'This issue no longer exists in Jira.' }]);
  });
});
