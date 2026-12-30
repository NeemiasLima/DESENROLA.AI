/** Public files, wherever the site is mounted (domain root or a sub-folder). */
export const file = (path: string) => `${import.meta.env.BASE_URL}${path}`
