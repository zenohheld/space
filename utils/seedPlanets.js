var Planet = require('../models/planet').Planet;
var data = require('../data').data;

/**
 * Idempotently seeds planets into MongoDB.
 * Safe against concurrent runs (e.g., app.js auto-seed + createDB.js).
 *
 * @param {object} [options]
 * @param {boolean} [options.reset=false] If true, clears the collection before inserting.
 * @returns {Promise<{count: number, inserted: number}>}
 */
async function seedPlanets(options) {
  var opts = options || {};

  if (opts.reset) {
    await Planet.deleteMany({});
    var insertedDocs = await Planet.insertMany(data);
    return { count: insertedDocs.length, inserted: insertedDocs.length };
  }

  var ops = data.map(function(planet) {
    return {
      updateOne: {
        filter: { nick: planet.nick },
        update: { $setOnInsert: planet },
        upsert: true
      }
    };
  });

  var result = await Planet.bulkWrite(ops, { ordered: false });
  var total = await Planet.countDocuments();
  return {
    count: total,
    inserted: result.upsertedCount || 0
  };
}

module.exports = seedPlanets;
