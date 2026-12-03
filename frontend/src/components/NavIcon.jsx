import React from 'react'
const paths={
 home:'M3 10l9-7 9 7v10h-6v-6H9v6H3z',
 'official-map':'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
 experimental:'M12 3l9 9-9 9-9-9z',
 heatmap:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 trends:'M3 18l6-6 4 4 8-10 M15 6h6v6',
 reportcard:'M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h5',
 comparator:'M3 8h17 M16 4l4 4-4 4 M21 16H4 M8 12l-4 4 4 4',
 calendar:'M4 6h16v14H4z M4 10h16 M8 3v6 M16 3v6',
 correlation:'M3 6l9-3 9 3v13l-9-3-9 3z M12 3v13',
 categories:'M12 3v9h9 M20 15a9 9 0 1 1-11-11',
 cyber:'M4 4h16v12H4z M8 20h8 M12 16v4',
 research:'M9 3h6 M10 3v6l-6 10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1L14 9V3 M7 15h10',
 news:'M4 4h16v16H4z M8 8h8 M8 12h8 M8 16h5',
 records:'M4 5h16v14H4z M4 10h16 M4 15h16 M11 5v14'
}
export default function NavIcon({id}){return <svg className="intel-nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[id]||paths.experimental}/></svg>}
