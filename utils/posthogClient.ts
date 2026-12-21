/**
 * The PostHog SDK, loaded lazily by utils/analytics.ts as its own chunk. The slim build with only the extensions used:
 * autocapture and heatmaps, session replay (its recorder still loads on demand from /ingest/static, and only when replay
 * is on in the PostHog project) and feature flags (for A/B tests).
 */
import posthog from 'posthog-js/dist/module.slim';
import { AnalyticsExtensions, FeatureFlagsExtensions, SessionReplayExtensions } from 'posthog-js/dist/extension-bundles';

export const extensionClasses = { ...AnalyticsExtensions, ...SessionReplayExtensions, ...FeatureFlagsExtensions };
export default posthog;
