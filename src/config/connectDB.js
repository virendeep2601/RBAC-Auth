const sequelize = require('./db');

const connectDB = async () => {

  try {

    await sequelize.authenticate();
    console.log('Database Connected');

  } catch (error) {

    console.error('DB Connection Failed:',error.message);

    process.exit(1);
  }
};

module.exports = connectDB;