import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { includeCalendarEvent, eventDurationMinutes, ALL_DAY_DEFAULT_MINUTES } from '../src/lib/calendar-filter.ts';

describe('includeCalendarEvent (ETTA-126 status-based intake)', () => {
  it('includes Out of Office blocks even without attendees', () => {
    const included = includeCalendarEvent({
      subject: 'Chris OOO',
      showAs: 'oof',
      responseStatus: { response: 'accepted' },
    }, false);
    assert.equal(included, true);
  });

  it('includes all-day events regardless of response or attendees', () => {
    const included = includeCalendarEvent({
      subject: 'Conference',
      isAllDay: true,
      responseStatus: { response: 'notResponded' },
    }, false);
    assert.equal(included, true);
  });

  it('includes free-marked events but still drops cancelled ones', () => {
    assert.equal(includeCalendarEvent({ subject: 'Office hours', showAs: 'free', responseStatus: { response: 'accepted' } }, false), true);
    assert.equal(includeCalendarEvent({ subject: 'Deleted hold', showAs: 'oof', isCancelled: true }, false), false);
  });

  it('keeps placeholder-subject filtering for normal busy events', () => {
    const placeholder = { subject: 'Busy', showAs: 'busy', attendees: [{ email: 'a@b.c' }], responseStatus: { response: 'accepted' } };
    assert.equal(includeCalendarEvent(placeholder, false), false);
  });

  it('includes tentatively accepted recurring meetings without the tentative flag', () => {
    const meeting = {
      subject: 'Class Planner Student Sync',
      showAs: 'tentative',
      attendees: [{ email: 'a@ucsd.edu' }],
      responseStatus: { response: 'tentativelyAccepted' },
    };
    assert.equal(includeCalendarEvent(meeting, false), true);
  });
});

describe('eventDurationMinutes (all-day midnight-boundary guard)', () => {
  it('caps all-day events at the work-day default instead of a 24-hour delta', () => {
    const duration = eventDurationMinutes(
      { isAllDay: true },
      '2026-12-09T00:00:00.000',
      '2026-12-10T00:00:00.000'
    );
    assert.equal(duration, ALL_DAY_DEFAULT_MINUTES);
  });

  it('keeps real start/end math for timed events', () => {
    const duration = eventDurationMinutes(
      { isAllDay: false },
      '2026-12-09T14:00:00Z',
      '2026-12-09T15:30:00Z'
    );
    assert.equal(duration, 90);
  });

  it('falls back to 60 minutes when times are missing or unparseable', () => {
    assert.equal(eventDurationMinutes({ isAllDay: false }, '', ''), 60);
    assert.equal(eventDurationMinutes({ isAllDay: false }, 'not-a-date', 'also-bad'), 60);
  });
});
