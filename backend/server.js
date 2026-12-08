require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { Customer, Parcel } = require('./models');
const routes = require('./routes');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
require('./listeners/notificationListener');

const app = express();
app.use(requestLogger);
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());
app.use('/api/v1', routes);
app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
      throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env.');
    }
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    await Customer.init();
    await Parcel.init();
    const port = process.env.PORT || 3000;
    app.listen(port, '127.0.0.1', function () {
      console.log(`MongoDB connected. API running at http://localhost:${port}/api/v1`);
    });
  } catch (error) {
    console.error('Could not start:', error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
}

start();
