-- Schedule daily through the production database/hosting scheduler.
-- Apply only after reviewing the actual deployed schema and retention policy.
DELETE FROM "Progress" WHERE "updatedAt" < NOW() - INTERVAL '90 days';
DELETE FROM "DailyMetric" WHERE "day" < TO_CHAR((NOW() AT TIME ZONE 'UTC') - INTERVAL '30 days', 'YYYY-MM-DD');
