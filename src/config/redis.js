const { createClient } = require('redis');

const client = createClient({
  url: process.env.REDIS_URL
});


 // Redis Events

client.on('connect', () => {
  console.log('Redis Connecting...');
});

client.on('ready', () => {
  console.log('Redis Connected');
});

client.on('reconnecting', () => {
  console.log('Redis Reconnecting...');
});

client.on('error', (err) => {
  console.error('Redis Error:', err);
});


const connectRedis = async () => {

  try {

    await client.connect();

  } catch (error) {

    console.error('Redis Connection Failed:',error);

    process.exit(1);
  }
};

module.exports = {client,connectRedis};