// Node 24: regenerate SVG assets from the same geometry used by HTML documents.
import { mkdirSync, writeFileSync } from 'node:fs';
import { brandWordmarkSvg, brandIconSvg } from '../lib/brand.ts';
mkdirSync('public/brand',{recursive:true});
for(const tone of ['light','dark'])writeFileSync('public/brand/logo-'+tone+'.svg',brandWordmarkSvg(tone)+'\n');
writeFileSync('public/brand/icon.svg',brandIconSvg()+'\n');
writeFileSync('public/favicon.svg',brandIconSvg()+'\n');
