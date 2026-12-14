import test from 'node:test';
import assert from 'node:assert/strict';

import { meetingExternalId } from '../src/lib/calendar-filter.ts';

test('meetingExternalId suffixes recurring occurrences with their date', () => {
  const event = {
    iCalUId: 'series-ical-uid',
    seriesMasterId: 'series-master',
  };
  assert.equal(meetingExternalId(event, '2026-12-11'), 'series-ical-uid|2026-12-11');
});

test('meetingExternalId keeps single events under their own id', () => {
  const event = { iCalUId: 'single-ical-uid' };
  assert.equal(meetingExternalId(event, '2026-12-11'), 'single-ical-uid');
});

test('meetingExternalId falls back to the series master id', () => {
  const event = { seriesMasterId: 'series-master' };
  assert.equal(meetingExternalId(event, '2026-12-04'), 'series-master|2026-12-04');
});

test('meetingExternalId returns empty when no id exists', () => {
  assert.equal(meetingExternalId({}, '2026-12-11'), '');
});
