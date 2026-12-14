// All-day Graph events carry midnight-boundary timestamps, so end-minus-start
// produces 24-hour (or multi-day) deltas. Intake uses the work-day default
// instead; the review page is where the user adjusts actual time.
export const ALL_DAY_DEFAULT_MINUTES = 480;

// Graph gives every occurrence of a recurring series the same iCalUId, so the
// external_id must include the occurrence date or the unique index collapses
// the whole series into whichever occurrence was synced last.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function meetingExternalId(event: any, dateOnly: string): string {
  const base = String(event.iCalUId || event.seriesMasterId || '').trim();
  if (!base) return '';
  if (event.seriesMasterId) return `${base}|${dateOnly}`;
  return base;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function eventDurationMinutes(event: any, startRaw: string, endRaw: string): number {
  if (event.isAllDay) return ALL_DAY_DEFAULT_MINUTES;

  if (startRaw && endRaw) {
    try {
      const startDt = new Date(startRaw.replace('Z', '+00:00'));
      const endDt = new Date(endRaw.replace('Z', '+00:00'));
      const deltaMs = endDt.getTime() - startDt.getTime();
      if (Number.isFinite(deltaMs)) {
        return Math.max(1, Math.round(deltaMs / 60000));
      }
    } catch { /* default 60 */ }
  }
  return 60;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function includeCalendarEvent(event: any, includeTentative: boolean): boolean {
  if (event.isCancelled) return false;
  const showAs = String(event.showAs || '').toLowerCase();

  // ETTA-126: all-day events, free blocks, and Out of Office time are all
  // calendar status the user should see on the review page so they can keep
  // them as non-work or exclude them. Only cancelled events stay out.
  const isStatusBasedEvent = event.isAllDay || showAs === 'free' || showAs === 'oof';
  if (isStatusBasedEvent) return true;

  const categories = (event.categories || []).map((category: string) => String(category).toLowerCase());

  // Skip generic placeholders and explicitly personal events.
  const subject = (event.subject || '').trim().toLowerCase();
  if (
    subject === 'busy' ||
    subject === 'free' ||
    subject === 'tentative' ||
    subject === 'blocked' ||
    subject === 'do not schedule'
  ) {
    return false;
  }

  if (categories.some((category: string) => category.includes('personal') || category.includes('non-work'))) {
    return false;
  }

  // ETTA imports meetings and emails, not individual focus blocks. Keep
  // attendee-less appointments only when they explicitly reference a Jira issue.
  const hasAttendees = Array.isArray(event.attendees) && event.attendees.length > 0;
  const hasOnlineMeeting = !!event.onlineMeeting;
  const text = `${event.subject || ''} ${event.body?.content || ''}`;
  const hasJiraReference = /\b[A-Z]+-\d+\b/i.test(text);
  if (!hasAttendees && !hasOnlineMeeting && !hasJiraReference) {
    return false;
  }

  const response = event.responseStatus?.response || '';
  if (event.isOrganizer) return true;
  if (response === 'accepted' || response === 'organizer') return true;
  // An invitation without a response is not a decline: sync it so the user
  // still sees (and can correct) meetings they have not accepted yet.
  if (response === 'notResponded' || response === '') return true;
  // Tentatively accepted is an explicit answer, and Outlook resets recurring
  // meeting responses to tentative after series updates; the review page is
  // where the user drops what they did not work.
  if (response === 'tentativelyAccepted') return true;
  // Graph never emits a bare "tentative" response; the setting covers it if a
  // future Graph version does.
  if (includeTentative && response === 'tentative') return true;
  return false;
}
