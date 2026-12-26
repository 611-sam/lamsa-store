/**
 * The Angular dev server proxies /api to the Express server (see proxy.conf.json),
 * and in production Express serves this build from the same origin, so a
 * relative path works in both.
 */
export const environment = {
  apiLink: '/api'
};
