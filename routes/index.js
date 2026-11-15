var express = require('express');
var router = express.Router();
var Planet = require('../models/planet').Planet;
var incrementVisit = require('../utils/visitCounter').incrementVisit;

function renderLogreg(res, statusCode, errorMessage) {
  return res.status(statusCode).render('logreg', {
    title: 'Вход и регистрация',
    error: errorMessage
  });
}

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

/* GET login/registration page. */
router.get('/logreg', function(req, res) {
  incrementVisit(req);
  renderLogreg(res, 200, null);
});

module.exports = router;
