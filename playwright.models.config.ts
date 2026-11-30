import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/browser',testMatch:['painted-murtis.spec.ts','ganesh-scan.spec.ts'],timeout:240000,workers:1,reporter:'list',outputDir:'test-results-models',
 use:{baseURL:'http://localhost:3002',channel:'chrome',viewport:{width:1440,height:900},launchOptions:{args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']},trace:'off',screenshot:'only-on-failure'},
 webServer:{command:'npm run dev -- --port 3002',url:'http://localhost:3002',reuseExistingServer:false,timeout:120000,env:{NEXT_DIST_DIR:'.next-models'}},
});
