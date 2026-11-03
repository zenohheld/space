var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var mongoose = require('mongoose');
var ejsLayoutEngine = require('./utils/ejsLayoutEngine');
var seedPlanets = require('./utils/seedPlanets');

var mongoUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/space2024';
mongoose.connect(mongoUrl)
  .then(async function() {
    console.log('Connected to MongoDB: ' + mongoUrl);
    try {
      var result = await seedPlanets();
      if (result.inserted > 0) {
        console.log('Automatically seeded ' + result.inserted + ' planets into database (total: ' + result.count + ')');
      }
    } catch (seedErr) {
      console.error('Auto-seed error:', seedErr);
    }
  })
  .catch(function(err) {
    console.error('MongoDB connection error:', err);
  });

var indexRouter = require('./routes/index');
var planetsRouter = require('./routes/planets');

var app = express();
app.disable('x-powered-by');


// View engine setup using EJS 3.x with layout support
app.engine('ejs', ejsLayoutEngine);
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Basic security headers
app.use(function(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Avoid 404 logs and session writes for browser /favicon.ico requests
app.get('/favicon.ico', function(req, res) {
  res.status(204).end();
});

app.use(express.static(path.join(__dirname, 'public')));


// Application routes
app.use(require('./middlewares/createMenu.js'));

app.use('/', indexRouter);
app.use('/planets', planetsRouter);

// Catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404, 'Страница не найдена'));
});

// Error handler
app.use(function(err, req, res, next) {
  var status = err.status || err.statusCode || 500;
  res.locals.message = err.message || 'Внутренняя ошибка сервера';
  res.locals.error = req.app.get('env') === 'development' ? { status: status, stack: err.stack } : { status: status };
  res.status(status);
  res.render('error', { title: 'Ошибка ' + status });
});

app.locals.mongoose = mongoose;

module.exports = app;
