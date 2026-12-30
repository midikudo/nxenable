import {describe,it,expect} from 'vitest';
import {pageMetadata} from '@/lib/seo';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
describe('EXNABLE public domain and brand',()=>{
 it('uses the new canonical, social and site-name values',()=>{const m=pageMetadata('About','About us','/about');expect(m.alternates?.canonical).toBe('https://exnable.com/about');expect(m.openGraph).toMatchObject({siteName:'EXNABLE',url:'https://exnable.com/about',title:'About | EXNABLE'});});
 it('uses the new domain in sitemap and robots',()=>{expect(sitemap().every(p=>p.url.startsWith('https://exnable.com'))).toBe(true);expect(robots().sitemap).toBe('https://exnable.com/sitemap.xml');});
});
