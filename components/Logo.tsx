import Link from 'next/link';
import type {BrandTone} from '@/lib/brand';

export default function Logo({compact=false,tone='dark'}:{compact?:boolean;tone?:BrandTone}) {
 return <Link href="/" className={'brand'+(compact?' brand-compact':'')} aria-label="EXNABLE home">
   {/* Static vector with an explicit intrinsic ratio; no remote image or font. */}
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={'/brand/logo-'+tone+'.svg'} alt="EXNABLE" width={165} height={22}/>
 </Link>;
}
