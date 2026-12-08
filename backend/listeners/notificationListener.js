const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} | Queuing SMS notification to ${email || 'customer'} for trackingId=${trackingId}, destination=${destinationCity}`
    );

    setTimeout(() => {
      try {
        console.log(
          `[NOTIFY] done ${new Date().toISOString()} | SMS notification sent to ${email || 'customer'} for trackingId=${trackingId} (${destinationCity})`
        );
      } catch (innerErr) {
        console.error('[NOTIFY] error during simulated SMS send:', innerErr.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] error in parcel-booked listener:', err.message);
  }
});

parcelEvents.on('error', (err) => {
  console.error('[NOTIFY] ParcelEventEmitter error:', err.message);
});
