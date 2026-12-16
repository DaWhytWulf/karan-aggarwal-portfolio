/** Path to a file in public/, correct under any deploy base (root or a GitHub Pages subfolder). */
export const asset = (path: string) => encodeURI(import.meta.env.BASE_URL + path.replace(/^\//, ''));
