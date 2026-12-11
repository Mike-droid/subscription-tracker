# 0003. Store the anchor date, derive renewal dates

- Status: accepted
- Date: 2026-12-11

## Context

A subscription needs a "next renewal" date for display, sorting and reminders. It could be
stored and advanced by a job, or computed on read.

## Decision

Store only `start_date` and the cycle (`cycle_unit`, `cycle_interval`). Compute renewals with
`billing-core`, always counting from the anchor (`nthRenewal(anchor, cycle, n)`), never from
the previous renewal. Dates are `YYYY-MM-DD` strings (Postgres `DATE`), not timestamps.

## Consequences

- No stored value can drift or go stale; editing the cycle takes effect immediately.
- Month-end anchors behave correctly: Jan 31 monthly renews Feb 28, then Mar 31 (computing from
  the previous renewal would drift to the 28th forever).
- Property-based tests (fast-check) check the invariants across random anchors, cycles and dates.
- Queries like "renewing in the next 7 days" cannot be pure SQL; they load candidates and filter
  in code. Fine at this scale; a cached column could be added later if needed.
