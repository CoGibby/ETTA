// Pure reference implementation of the wipe guard that also lives inline in
// jira.ts validateFavorites (jira.ts opens the DB at import, so it cannot be
// unit-imported directly).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function classifyFavoriteIssues(data: any, keys: string[]): {
  ineligible: { key: string; reason: string }[];
  unverifiable: boolean;
} {
  const foundKeys = new Set<string>();
  const ineligible: { key: string; reason: string }[] = [];

  for (const issue of (data.issues || [])) {
    foundKeys.add((issue.key || '').toUpperCase());
    const issueTypeName = String(issue.fields?.issuetype?.name || '');
    const issueType = issueTypeName.toLowerCase();
    if (issueType === 'epic' || issueType === 'milestone') {
      ineligible.push({ key: issue.key, reason: `This issue is a ${issueTypeName} and cannot receive time.` });
    }
  }

  // A 200 response with zero issues usually means the request ran anonymously
  // (stale PAT) and Jira showed the search nothing. Treating that as "every
  // favorite was deleted" wipes real favorites, so return unverifiable instead.
  if (foundKeys.size === 0 && keys.length > 0) {
    return { ineligible: [], unverifiable: true };
  }

  for (const k of keys) {
    const upper = k.toUpperCase();
    if (!foundKeys.has(upper)) {
      ineligible.push({ key: k, reason: 'This issue no longer exists in Jira.' });
    }
  }

  return { ineligible, unverifiable: false };
}
