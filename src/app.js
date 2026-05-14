const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const morgan = require('morgan');
const hpp = require('hpp');

const {limiter,authLimiter} = require('./middleware/rateLimiter');


const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(hpp());
  

 //Rate Limiting
app.use(limiter);


//Auth Rate Limiter
app.use('/api/v1/auth/login', authLimiter);


app.use(express.json({
  limit: '10kb'
}));

app.use(express.urlencoded({
  extended: true,
  limit: '10kb'
}));

app.use(cookieParser());

app.use(compression());



if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}


app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'UP'
  });
});


app.use('/api/v1', require('./routes'));

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});


app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

module.exports = app;