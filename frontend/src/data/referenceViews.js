// These views only use bundled or explicitly user-supplied research data.
export const referenceViews=new Set(['home','official-map','cyber','research','correlation','news'])
export function usesExperimentalData(view){return !referenceViews.has(view)}
