const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(`[NOTIFY] start | ${new Date().toISOString()} | Sending SMS for ${trackingId} to ${destinationCity} (${customerEmail})`);
    setTimeout(() => {
      try {
        console.log(`[NOTIFY] done | ${new Date().toISOString()} | SMS sent for ${trackingId}`);
      } catch (err) {
        console.error('[NOTIFY] error inside timeout:', err.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});
