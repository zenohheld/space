var mongoose = require('mongoose');
var Planet = require('../models/planet').Planet;

module.exports = async function(req, res, next) {
  res.locals.nav = [];
  if (mongoose.connection.readyState !== 1) {
    return next();
  }
  try {
    var menu = await Planet.find(null, { _id: 0, title: 1, nick: 1, order: 1 }).sort({ order: 1 });
    if (menu && menu.length !== 0) {
      res.locals.nav = menu;
    }
  } catch (err) {
    console.error('Error fetching navigation menu:', err);
  }
  next();
};
