/**
 * Increments the per-session page visit counter for real HTML page views.
 * Called only by GET page routes (/, /logreg, and valid /planets/:nick)
 * so /favicon.ico, POST submissions, redirects, and 404s do not inflate it.
 */
function incrementVisit(req) {
  if (req && req.session) {
    req.session.counter = (req.session.counter || 0) + 1;
    return req.session.counter;
  }
  return 1;
}

module.exports = {
  incrementVisit: incrementVisit
};
