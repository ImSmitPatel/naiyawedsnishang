/** True only in the build made by `npm run pdf`. The PDF keeps its own content and still layout. */
export const IS_PDF = import.meta.env.MODE === 'pdf'
