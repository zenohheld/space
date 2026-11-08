var express = require('express');
var router = express.Router();
var Planet = require('../models/planet').Planet;
var incrementVisit = require('../utils/visitCounter').incrementVisit;

/* GET home page. */
router.get('/', async function(req, res, next) {
  try {
    req.session.greeting = 'Добро пожаловать в космос!';
    var counter = incrementVisit(req);
    var planets = await Planet.find().sort({ order: 1 });
    res.render('index', {
      title: 'Космос — Планеты Солнечной системы',
      counter: counter,
      planets: planets
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
