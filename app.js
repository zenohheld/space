var createError = require('http-errors');
var express = require('express');
var path = require('path');
var crypto = require('crypto');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var mongoose = require('mongoose');
var session = require('express-session');
var MongoStore = require('connect-mongo');
var ejsLayoutEngine = require('./utils/ejsLayoutEngine');
var seedPlanets = require('./utils/seedPlanets');

var mongoUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/space2024';
var isProduction = process.env.NODE_ENV === 'production';

// Resolve session secret from environment (generate ephemeral secret only for local dev)
var sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  if (isProduction) {
    throw new Error('SESSION_SECRET environment variable must be set in production.');
  }
  sessionSecret = crypto.randomBytes(32).toString('hex');
  console.warn('Warning: SESSION_SECRET is not set. Using a random temporary secret for this session.');
}

// Single shared MongoDB connection for both Mongoose and connect-mongo
var mongoClientPromise = mongoose.connect(mongoUrl)
  .then(async function(mongooseInstance) {
    console.log('Connected to MongoDB: ' + mongoUrl);
    try {
      var result = await seedPlanets();
      if (result.inserted > 0) {
        console.log('Automatically seeded ' + result.inserted + ' planets into database (total: ' + result.count + ')');
      }
    } catch (seedErr) {
      console.error('Auto-seed error:', seedErr);
    }
    return mongooseInstance.connection.getClient();
  })
  .catch(function(err) {
    console.error('MongoDB connection error:', err);
    throw err;
  });

// Prevent unhandled rejection warning at startup if MongoDB is temporarily unavailable
mongoClientPromise.catch(function() {});

var indexRouter = require('./routes/index');
var planetsRouter = require('./routes/planets');

var app = express();
app.disable('x-powered-by');

if (process.env.TRUST_PROXY === 'true') {
  app.set('trust proxy', 1);
}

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

// Session configuration sharing the single Mongoose MongoClient
app.use(session({
  name: 'connect.sid',
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 60 * 60 * 1000 // 1 hour
  },
  store: MongoStore.create({
    clientPromise: mongoClientPromise,
    ttl: 60 * 60
  })
}));

// Expose one-time flash message to views
app.use(function(req, res, next) {
  res.locals.flash = null;
  if (req.session && req.session.flash) {
    res.locals.flash = req.session.flash;
    delete req.session.flash;
  }
  next();
});

// Navigation menu and authenticated user middlewares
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
  var status = err.status || err.statusCode || 500;
  res.locals.message = err.message || 'Внутренняя ошибка сервера';
  res.locals.error = req.app.get('env') === 'development' ? { status: status, stack: err.stack } : { status: status };
  res.status(status);
  res.render('error', { title: 'Ошибка ' + status });
});

app.locals.mongoose = mongoose;

module.exports = app;
