const { MongoClient } = require('mongodb');
var data = require('./data.js').data;

const url = 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);
const dbName = 'space2024';

async function main() {
  await client.connect();
  console.log('Connected successfully to MongoDB server');
  const db = client.db(dbName);
  const collection = db.collection('planets');

  await collection.deleteMany({});
  console.log('Cleared existing planets collection');

  const insertResult = await collection.insertMany(data);
  console.log(`Inserted ${insertResult.insertedCount} planets into ${dbName}.planets`);

  return 'done.';
}

main()
  .then(console.log)
  .catch(console.error)
  .finally(() => client.close());
