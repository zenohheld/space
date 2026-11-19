module.exports = function(req, res, next) {
  if (!req.session || !req.session.user_id) {
    if (req.session) {
      req.session.flash = {
        type: 'warning',
        text: 'Войдите или зарегистрируйтесь, чтобы открыть детальную страницу планеты.'
      };
      return req.session.save(function(err) {
        if (err) {
          console.error('Error saving flash message:', err);
        }
        return res.redirect('/');
      });
    }
    return res.redirect('/');
  }
  return next();
};
