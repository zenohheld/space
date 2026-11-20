var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var mongoose = require('mongoose');
var session = require('express-session');
var MongoStore = require('connect-mongo');

// MongoDB Database Connection
var mongoUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/space2024';
mongoose.connect(mongoUrl)
  .then(function() {
    console.log('Connected to MongoDB: ' + mongoUrl);
    // Auto-seed if collection is empty
    var Planet = require('./models/planet').Planet;
    var data = require('./data').data;
    Planet.countDocuments().then(function(count) {
      if (count === 0) {
        Planet.insertMany(data)
          .then(function() {
            console.log('Automatically seeded planets into database');
          })
          .catch(console.error);
      }
    });
  })
  .catch(function(err) {
    console.error('MongoDB connection error:', err);
  });

var indexRouter = require('./routes/index');
var planetsRouter = require('./routes/planets');

var app = express();

// View engine setup with ejs-locals
app.engine('ejs', require('ejs-locals'));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration with MongoDB store
app.use(session({
  secret: 'SpaceExplorationSecret2024',
  cookie: { maxAge: 60 * 60 * 1000 }, // 1 час
  proxy: true,
  resave: true,
  saveUninitialized: true,
  store: MongoStore.create({ mongoUrl: mongoUrl })
}));

// Page visits counter middleware (Chapter 9.4)
app.use(function(req, res, next) {
  req.session.counter = (req.session.counter || 0) + 1;
  next();
});

// Navigation menu and authenticated user middlewares (Chapter 9.5 & 10.5)
app.use(require('./middlewares/createMenu.js'));
app.use(require('./middlewares/createUser.js'));

// Application routes
app.use('/', indexRouter);
app.use('/planets', planetsRouter);

// Catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404, 'Страница не найдена'));
});

// Error handler
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error', { title: 'Ошибка ' + (err.status || 500) });
});

module.exports = app;
