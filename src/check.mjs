import {wallpaperPath as w} from './worker.mjs';import assert from 'assert';
const t=(z,d,e)=>assert.equal(w(z,null,new Date(d)),e);
t('America/New_York','2027-01-01T04:59Z','/wall/365/365.jpg');t('America/New_York','2027-01-01T05:05Z','/wall/365/1.jpg');
t('Australia/Sydney','2026-12-31T13:05Z','/wall/365/1.jpg');t('America/New_York','2027-06-29T12:00Z','/wall/365/180.jpg');
t('junk/zone','2028-12-31T18:00Z','/wall/366/366.jpg');t('America/New_York','2028-03-01T12:00Z','/wall/366/61.jpg');
t('America/New_York','2027-03-14T12:00Z','/wall/365/73.jpg');console.log('date checks ok');
