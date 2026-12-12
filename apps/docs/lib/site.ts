/** Absolute site URL including the base path, without a trailing slash (for install commands and Markdown links). */
export const SITE = new URL(import.meta.env.BASE_URL, import.meta.env.SITE).href.replace(/\/$/, "");
