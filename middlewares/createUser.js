var mongoose = require('mongoose');
var User = require('../models/user').User;

module.exports = async function(req, res, next) {
  res.locals.user = null;
  if (mongoose.connection.readyState !== 1) {
    return next();
  }
  if (req.session && req.session.user_id) {
    try {
      var user = await User.findById(req.session.user_id).select('_id username created');
      if (user) {
        res.locals.user = user;
      } else {
        // Stale session referencing a deleted user
        delete req.session.user_id;
      }
    } catch (err) {
      console.error('Error fetching user for session:', err);
    }
  }
  next();
};
