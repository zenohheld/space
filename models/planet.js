var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var planetSchema = new Schema({
  title: {
    type: String,
    required: true
  },
  nick: {
    type: String,
    unique: true,
    required: true
  },
  avatar: String,
  desc: String,
  order: Number,
  type: String,
  distance: String,
  diameter: String,
  mass: String,
  moons: Number,
  dayLength: String,
  yearLength: String,
  temperature: String,
  created: {
    type: Date,
    default: Date.now
  }
});

module.exports.Planet = mongoose.model("Planet", planetSchema);
