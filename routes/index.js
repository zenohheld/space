var express = require('express');
var router = express.Router();
var User = require('../models/user').User;
var Planet = require('../models/planet').Planet;
var incrementVisit = require('../utils/visitCounter').incrementVisit;

function establishSession(req, res, next, userId) {
  var previousCounter = req.session.counter || 0;
  var previousGreeting = req.session.greeting;

  req.session.regenerate(function(err) {
    if (err) {
      return next(err);
    }
    req.session.user_id = userId;
    if (previousCounter > 0) {
      req.session.counter = previousCounter;
    }
    if (previousGreeting) {
      req.session.greeting = previousGreeting;
    }
    req.session.save(function(saveErr) {
      if (saveErr) {
        return next(saveErr);
      }
      return res.redirect('/');
    });
  });
}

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

/* POST login/registration page. */
router.post('/logreg', async function(req, res, next) {
  try {
    var body = req.body && typeof req.body === 'object' ? req.body : {};
    var username = typeof body.username === 'string' ? body.username.trim() : '';
    var password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password) {
      return renderLogreg(res, 400, 'Пожалуйста, введите имя пользователя и пароль.');
    }
    if (username.length < 2 || username.length > 50) {
      return renderLogreg(res, 400, 'Имя пользователя должно содержать от 2 до 50 символов.');
    }
    if (password.length < 4 || password.length > 128) {
      return renderLogreg(res, 400, 'Пароль должен содержать от 4 до 128 символов.');
    }

    var foundUser = await User.findOne({ username: username });

    if (!foundUser) {
      // User not found — register a new account
      var newUser = new User({
        username: username,
        password: password
      });
      await newUser.save();
      return establishSession(req, res, next, newUser._id);
    }

    // User found — verify password
    if (foundUser.checkPassword(password)) {
      return establishSession(req, res, next, foundUser._id);
    }

    return renderLogreg(res, 401, 'Неверный пароль');
  } catch (err) {
    if (err && err.code === 11000) {
      return renderLogreg(
        res,
        409,
        'Пользователь с таким именем уже существует. Если это ваш аккаунт, введите правильный пароль.'
      );
    }
    if (err && err.name === 'ValidationError') {
      return renderLogreg(res, 400, 'Проверьте корректность имени пользователя и пароля.');
    }
    next(err);
  }
});

/* POST logout. */
router.post('/logout', function(req, res, next) {
  if (!req.session) {
    res.clearCookie('connect.sid', { path: '/' });
    return res.redirect('/');
  }
  req.session.destroy(function(err) {
    if (err) {
      console.error('Error destroying session:', err);
      return next(err);
    }
    res.clearCookie('connect.sid', { path: '/' });
    return res.redirect('/');
  });
});

module.exports = router;
