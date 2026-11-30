

export type AnalyticsMode='off'|'ga4'|'gtm';
/** Only this explicit, serializable projection crosses into client components. */
export type PublicIntegrations={mode:AnalyticsMode;gaId:string;gtmId:string;analytics:boolean;clarity:boolean;clarityId:string;monitoring:boolean;metrics:boolean;feedback:boolean;serverProgress:boolean};
