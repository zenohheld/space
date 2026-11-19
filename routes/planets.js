var express = require('express');
var createError = require('http-errors');
var router = express.Router();
var Planet = require('../models/planet').Planet;
var checkAuth = require('../middlewares/checkAuth');
var incrementVisit = require('../utils/visitCounter').incrementVisit;

/* GET detailed planet page by nick (protected by checkAuth middleware) */
router.get('/:nick', checkAuth, async function(req, res, next) {
  try {
    var nick = typeof req.params.nick === 'string' ? req.params.nick.trim() : '';
    if (!nick) {
      return next(createError(404, 'Планета не найдена в Солнечной системе'));
    }

    var planet = await Planet.findOne({ nick: nick });
    if (!planet) {
      return next(createError(404, 'Планета не найдена в Солнечной системе'));
    }

    incrementVisit(req);
    res.render('planet', {
      title: planet.title,
      planet: planet,
      picture: planet.avatar,
      desc: planet.desc || ''
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
