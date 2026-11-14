var mongoose = require('mongoose');
var crypto = require('crypto');
var Schema = mongoose.Schema;

var SCRYPT_KEYLEN = 64;

var userSchema = new Schema({
  username: {
    type: String,
    unique: true,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  hashedPassword: {
    type: String,
    required: true
  },
  salt: {
    type: String,
    required: true
  },
  created: {
    type: Date,
    default: Date.now
  }
});

userSchema.virtual('password')
  .set(function(password) {
    this._purePassword = password;
    this.salt = crypto.randomBytes(16).toString('hex');
    this.hashedPassword = this.encryptPassword(password);
  })
  .get(function() {
    return this._purePassword;
  });

userSchema.methods.encryptPassword = function(password) {
  return crypto.scryptSync(password, this.salt, SCRYPT_KEYLEN).toString('hex');
};

userSchema.methods.checkPassword = function(password) {
  if (typeof password !== 'string' || !this.salt || !this.hashedPassword) {
    return false;
  }
  var computedHash = Buffer.from(this.encryptPassword(password), 'hex');
  var storedHash = Buffer.from(this.hashedPassword, 'hex');
  if (computedHash.length !== storedHash.length) {
    return false;
  }
  return crypto.timingSafeEqual(computedHash, storedHash);
};

module.exports.User = mongoose.model('User', userSchema);
