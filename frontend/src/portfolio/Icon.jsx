const paths={
 phone:'M3 3h5l2 5-3 2q2 5 7 7l2-3 5 2v5Q4 22 3 3Z',
 arrow:'M4 12h16m-6-6 6 6-6 6', external:'M5 19 19 5M6 5h13v13', down:'M12 4v16m-6-6 6 6 6-6',left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',menu:'M3 7h18M3 12h18M3 17h18',close:'M5 5l14 14M5 19 19 5',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 mail:'M2 5h20v14H2zM2 6l10 8 10-8',copy:'M9 9h12v12H9zM5 15H3V3h12v2',tick:'m4 12 5 5 11-11',
 code:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16', pause:'M9 6v12M15 6v12',play:'M7 4v16l12-8z',
 book:'M3 4h5q3 0 4 2 1-2 4-2h5v15h-5q-3 0-4 2-1-2-4-2H3zM12 6v15',
 bookmark:'M5 3h14v18l-7-5-7 5z', up:'m6 10 6-6 6 6m-6-6v16',
 github:'M12 .9a11.3 11.3 0 0 0-3.57 22c.56.11.77-.24.77-.54v-2.1c-3.14.68-3.8-1.34-3.8-1.34-.51-1.3-1.26-1.65-1.26-1.65-1-.7.08-.68.08-.68 1.14.08 1.73 1.16 1.73 1.16 1 1.74 2.65 1.24 3.3.95.1-.73.39-1.24.71-1.53-2.51-.28-5.15-1.25-5.15-5.58 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.11-2.99 0 0 .95-.3 3.11 1.16a10.8 10.8 0 0 1 5.66 0c2.16-1.46 3.11-1.16 3.11-1.16.61 1.56.23 2.71.11 2.99.72.79 1.16 1.8 1.16 3.03 0 4.34-2.65 5.29-5.17 5.57.41.35.77 1.03.77 2.09v3.11c0 .3.2.66.78.54A11.3 11.3 0 0 0 12 .9Z'
}
export default function Icon({name,size=20}){
  const solid=name==='github'
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round" fill={solid?'currentColor':'none'} stroke={solid?'none':'currentColor'} strokeWidth={name==='pause'?3:1.8}><path d={paths[name]}/></svg>
}
