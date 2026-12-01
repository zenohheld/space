var express = require('express');
var router = express.Router();
var Planet = require('../models/planet').Planet;
var checkAuth = require('../middlewares/checkAuth');

/* GET detailed planet page by nick (protected by checkAuth middleware) */
router.get('/:nick', checkAuth, async function(req, res, next) {
  try {
    var planets = await Planet.find({ nick: req.params.nick });
    if (!planets.length) {
      return next(new Error('Планета не найдена в Солнечной системе'));
    }
    var planet = planets[0];
    res.render('planet', {
      title: planet.title,
      planet: planet,
      picture: planet.avatar,
      desc: planet.desc
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
