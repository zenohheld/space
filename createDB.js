var mongoose = require('mongoose');
var seedPlanets = require('./utils/seedPlanets');

var mongoUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/space2024';
var reset = process.argv.indexOf('--reset') !== -1;

async function main() {
  try {
    await mongoose.connect(mongoUrl);
    console.log('Connected successfully to MongoDB: ' + mongoUrl);

    var result = await seedPlanets({ reset: reset });
    if (reset) {
      console.log('Reset planets collection. Inserted ' + result.inserted + ' planets.');
    } else {
      console.log('Seeded planets (idempotent). Inserted: ' + result.inserted + ', total: ' + result.count + '.');
    }
  } catch (err) {
    console.error('Database seed failed:', err);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

main();
