import {defineConfig} from '@playwright/test';
import base from './playwright.config';

process.env.E2E_PRODUCTION='true';
export default defineConfig({
 ...base,
 testIgnore:['privacy-integration.spec.ts','painted-murtis.spec.ts'],
 grepInvert:/review actual scanned Ganesh desktop and mobile GLBs from four directions/,
 outputDir:'test-results-production',
 use:{...base.use,trace:'off'},
 webServer:{command:'npm start',url:'http://localhost:3000',reuseExistingServer:true,timeout:90000},
});
