module.exports = function(req, res, next) {
  if (!req.session || !req.session.user_id) {
    res.redirect('/');
  } else {
    next();
  }
};
