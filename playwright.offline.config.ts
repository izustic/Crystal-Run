import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./tests/offline',timeout:45000,workers:1,
  use:{offline:true,viewport:{width:1440,height:900},screenshot:'only-on-failure'},
  projects:[
    {name:'chrome',use:{browserName:'chromium',channel:process.env.PW_CHANNEL||'chrome'}},
    {name:'firefox',use:{browserName:'firefox'}},
    {name:'webkit',use:{browserName:'webkit'}},
  ],
});
