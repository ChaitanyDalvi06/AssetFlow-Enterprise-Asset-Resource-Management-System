const dotenv = require('dotenv');
const mongoose = require('mongoose');
const seedData = require('./config/seeder');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to DB, starting seed...');
    await seedData();
    mongoose.disconnect();
    console.log('Seeding execution finished.');
    process.exit(0);
  })
  .catch(err => {
    console.error('Connection error:', err);
    process.exit(1);
  });
