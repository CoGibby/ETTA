export interface WorklogInput {
  issueKey: string;
  timeSpentMinutes: number;
  startedDate: string;
  comment?: string;
}

export interface EntryWorklogGroup {
  entryIds: number[];
  worklog: WorklogInput;
}

export interface DedupSkipped {
  issueKey: string;
  date: string;
  timeSpentMinutes: number;
  reason: string;
}

export function worklogIdentity(issueKey: string, date?: string): string {
  return `${(issueKey || '').toUpperCase()}|${(date || '').substring(0, 10)}`;
}

/**
 * Tempo dedup can return multiple worklogs for the same issue + date, and entry
 * groups can share that identity too. Matching through a single-value map would
 * silently drop every group after the first, so match through per-identity
 * queues instead.
 */
export function matchDedupedWorklogsToGroups(
  toPush: WorklogInput[],
  dedupSkipped: DedupSkipped[],
  groups: EntryWorklogGroup[]
): {
  finalGroups: EntryWorklogGroup[];
  skippedEntries: { entryId: number; reason: string }[];
} {
  const groupsByIdentity = new Map<string, EntryWorklogGroup[]>();
  for (const group of groups) {
    const identity = worklogIdentity(group.worklog.issueKey, group.worklog.startedDate);
    const queue = groupsByIdentity.get(identity) || [];
    queue.push(group);
    groupsByIdentity.set(identity, queue);
  }

  const finalGroups: EntryWorklogGroup[] = [];
  for (const worklog of toPush) {
    const identity = worklogIdentity(worklog.issueKey, worklog.startedDate);
    const queue = groupsByIdentity.get(identity);
    const original = queue?.shift();
    if (original) finalGroups.push({ entryIds: original.entryIds, worklog });
  }

  const skippedEntries: { entryId: number; reason: string }[] = [];
  for (const item of dedupSkipped) {
    const identity = worklogIdentity(item.issueKey, item.date);
    const queue = groupsByIdentity.get(identity);
    const original = queue?.shift();
    if (!original) continue;
    for (const entryId of original.entryIds) {
      skippedEntries.push({ entryId, reason: 'All time already allocated (Tempo)' });
    }
  }

  return { finalGroups, skippedEntries };
}
