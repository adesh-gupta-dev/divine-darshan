import {validateEnvironment,flag,text} from './validation';
import type {AnalyticsMode,PublicIntegrations} from './public';

/** Pure parser: importing this module never reads process.env or starts a service. */
export function readEnvironment(input:Record<string,string|undefined>){
const errors=validateEnvironment(input);if(errors.length)throw new Error(`Invalid environment: ${errors.join('; ')}`);
const mode=(input.NEXT_PUBLIC_ANALYTICS_MODE??'off') as AnalyticsMode;
const siteConfig={
 origin:new URL(text(input.SITE_URL)||'http://localhost:3000').origin,
 indexable:flag(input.INDEXING_ENABLED)&&!!input.SITE_URL,
 verification:text(input.SEARCH_CONSOLE_VERIFICATION),contact:text(input.CONTACT_EMAIL),operator:text(input.ORGANIZATION_NAME),
 https:input.ENFORCE_HTTPS!=='false',
};
const integrations={
 mode,gaId:text(input.NEXT_PUBLIC_GA_MEASUREMENT_ID),gtmId:text(input.NEXT_PUBLIC_GTM_CONTAINER_ID),
 analytics:flag(input.ANALYTICS_CONFIGURATION_REVIEWED)&&(mode==='ga4'?!!input.NEXT_PUBLIC_GA_MEASUREMENT_ID:mode==='gtm'?!!input.NEXT_PUBLIC_GTM_CONTAINER_ID:false),
 clarity:flag(input.NEXT_PUBLIC_CLARITY_ENABLED)&&flag(input.CLARITY_CONFIGURATION_REVIEWED)&&!!input.NEXT_PUBLIC_CLARITY_PROJECT_ID,
 clarityId:text(input.NEXT_PUBLIC_CLARITY_PROJECT_ID),
 monitoring:flag(input.NEXT_PUBLIC_MONITORING_ENABLED)&&!!input.SENTRY_DSN,
 metrics:flag(input.AGGREGATE_METRICS_ENABLED),feedback:!!input.FEEDBACK_WEBHOOK_URL,serverProgress:!!input.DATABASE_URL,
};

 const publicIntegrations:PublicIntegrations=integrations;
 return {siteConfig,integrations:publicIntegrations,privateConfig:{databaseUrl:text(input.DATABASE_URL),sentryDsn:text(input.SENTRY_DSN),feedbackWebhookUrl:text(input.FEEDBACK_WEBHOOK_URL)}};
}
