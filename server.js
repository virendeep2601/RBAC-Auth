require('dotenv').config();

const app = require('./src/app');

const sequelize = require('./src/config/db');

const connectDB = require('./src/config/connectDB');

const {connectRedis} = require('./src/config/redis');

const PORT = process.env.PORT || 5000;

const startServer = async () => {

  try {

    await connectDB();

    await sequelize.sync(); //Sync Sequelize

    console.log('Tables synced');

    await connectRedis(); //Coonect Redis

    app.listen(PORT, () => {console.log(`Server running on port ${PORT}`);});

  } catch (error) {

    console.error(
      'Server Startup Failed:',
      error.message
    );

    process.exit(1);
  }
};

startServer();