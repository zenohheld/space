var express = require('express');
var router = express.Router();
var User = require('../models/user').User;
var Planet = require('../models/planet').Planet;

/* GET home page. */
router.get('/', async function(req, res, next) {
  try {
    req.session.greeting = 'Добро пожаловать в космос!';
    var planets = await Planet.find().sort({ order: 1 });
    res.render('index', {
      title: 'Космос — Планеты Солнечной системы',
      counter: req.session.counter || 1,
      planets: planets
    });
  } catch (err) {
    next(err);
  }
});

/* GET login/registration page. */
router.get('/logreg', function(req, res, next) {
  res.render('logreg', {
    title: 'Вход и регистрация',
    error: null
  });
});

/* POST login/registration page. */
router.post('/logreg', async function(req, res, next) {
  var username = (req.body.username || '').trim();
  var password = req.body.password || '';

  if (!username || !password) {
    return res.render('logreg', {
      title: 'Вход и регистрация',
      error: 'Пожалуйста, введите имя пользователя и пароль.'
    });
  }

  try {
    var users = await User.find({ username: username });

    if (!users.length) {
      // Пользователь не найден — регистрируем нового
      var newUser = new User({
        username: username,
        password: password
      });
      await newUser.save();
      req.session.user_id = newUser._id;
      return res.redirect('/');
    } else {
      // Пользователь найден — проверяем пароль
      var foundUser = users[0];
      if (foundUser.checkPassword(password)) {
        req.session.user_id = foundUser._id;
        return res.redirect('/');
      } else {
        return res.render('logreg', {
          title: 'Вход и регистрация',
          error: 'Пароль не верный'
        });
      }
    }
  } catch (err) {
    next(err);
  }
});

/* POST logout. */
router.post('/logout', function(req, res, next) {
  req.session.destroy(function(err) {
    if (err) {
      console.error('Error destroying session:', err);
    }
    res.locals.user = null;
    res.redirect('/');
  });
});

module.exports = router;
