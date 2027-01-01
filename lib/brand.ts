/** EXNABLE approved visual identity, redrawn as scalable vector geometry.
 * The wordmark contains outlined letters, not a dependency on a font.
 */
export const BRAND_COLORS={navy:'#08182B',blue:'#0877FF',cyan:'#0DD6E8',white:'#FFFFFF'} as const;
export const WORDMARK_VIEWBOX='216 312 1374 184';
export const WORDMARK_LETTERS=[
 // E
 'M273 321 H381 L360 357 H275 Q262 357 262 370 V387 H363 L345 420 H262 V452 H381 L360 488 H223 V371 Q223 321 273 321Z',
 // N
 'M649 488 V345 Q649 320 672 320 Q682 320 695 332 L787 427 V321 H827 V463 Q827 489 807 489 Q796 489 783 477 L688 382 V488Z',
 // A: angular peak with a separate triangular counter detail.
 'M837 488 L921 334 Q935 310 956 325 Q961 330 967 340 L1057 488 H1013 L947 368 L880 488Z M914 488 L947 429 L981 488Z',
 // B (two counters)
 'M1068 321 H1179 Q1235 321 1235 364 Q1235 389 1215 401 Q1241 414 1241 441 Q1241 488 1184 488 H1068Z M1107 356 V386 H1176 Q1196 386 1196 371 Q1196 356 1176 356Z M1107 420 V453 H1183 Q1202 453 1202 437 Q1202 420 1183 420Z',
 // L
 'M1259 321 H1298 V451 H1405 V488 H1292 Q1259 488 1259 455Z',
 // E (same geometry, aligned to last letter)
 'M1473 321 H1583 L1562 357 H1477 Q1463 357 1463 370 V387 H1565 L1547 420 H1463 V452 H1583 L1562 488 H1423 V371 Q1423 321 1473 321Z',
] as const;
export const X_CYAN='M563 318 H637 L548 402 L635 489 H562 L476 402Z';
export const X_BLUE='M393 318 H464 L529 382 Q546 399 537 411 L455 489 H382 L475 402Z';
export type BrandTone='light'|'dark'; // light/dark background
export const brandLetterColor=(tone:BrandTone)=>tone==='dark'?BRAND_COLORS.white:BRAND_COLORS.navy;
export function wordmarkPaths(tone:BrandTone):string {
 return '<g fill="'+brandLetterColor(tone)+'" fill-rule="evenodd">'+WORDMARK_LETTERS.map(d=>'<path d="'+d+'"/>').join('')+'</g><path fill="'+BRAND_COLORS.cyan+'" d="'+X_CYAN+'"/><path fill="'+BRAND_COLORS.blue+'" d="'+X_BLUE+'"/>';
}
export function brandWordmarkSvg(tone:BrandTone):string {
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+WORDMARK_VIEWBOX+'" role="img" aria-label="EXNABLE"><title>EXNABLE</title>'+wordmarkPaths(tone)+'</svg>';
}
export function brandIconSvg(background=true):string {
 const backdrop=background?'<rect width="256" height="256" rx="46" fill="'+BRAND_COLORS.navy+'"/>':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="EXNABLE X"><title>EXNABLE X</title>'+backdrop+'<g transform="translate(-202.85 -133.95) scale(.65)"><path fill="'+BRAND_COLORS.cyan+'" d="'+X_CYAN+'"/><path fill="'+BRAND_COLORS.blue+'" d="'+X_BLUE+'"/></g></svg>';
}
