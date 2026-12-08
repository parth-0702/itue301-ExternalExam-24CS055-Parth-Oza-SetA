const { setTimeout: wait } = require('node:timers/promises');
const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async function ({ trackingId, destinationCity, email }) {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId}`);
    await wait(2000);
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId} to ${destinationCity} (${email})`);
  } catch (error) {
    console.error('[NOTIFY] failed:', error.message);
  }
});
