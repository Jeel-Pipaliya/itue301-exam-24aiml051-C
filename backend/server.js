require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// Register event listeners once at server start
require('./listeners/notificationListener');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SwiftParcel backend server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
