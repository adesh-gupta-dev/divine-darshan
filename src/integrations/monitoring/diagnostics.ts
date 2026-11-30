

export const diagnosticCodes=['runtime_error','unhandled_rejection','asset_load_failed','model_load_failed','webgl_context_lost','api_failed','application_crash','server_api_failed','performance_slow'] as const;
export type DiagnosticCode=typeof diagnosticCodes[number];
export function reportDiagnostic(code:DiagnosticCode){if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('dd:diagnostic',{detail:{code}}));}
