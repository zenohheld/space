var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var ejsLayoutEngine = require('./utils/ejsLayoutEngine');

var indexRouter = require('./routes/index');

var app = express();
app.disable('x-powered-by');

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

// Avoid 404 logs for browser /favicon.ico requests
app.get('/favicon.ico', function(req, res) {
  res.status(204).end();
});

app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);

app.use(function(req, res, next) {
  next(createError(404, 'Страница не найдена'));
});

app.use(function(err, req, res, next) {
  var status = err.status || err.statusCode || 500;
  res.locals.message = err.message || 'Внутренняя ошибка сервера';
  res.locals.error = req.app.get('env') === 'development' ? { status: status, stack: err.stack } : { status: status };
  res.status(status);
  res.render('error', { title: 'Ошибка ' + status });
});

module.exports = app;
