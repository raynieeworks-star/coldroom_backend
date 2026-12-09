import app from "./app.js";
import connectDB from "./db/db.js";
import { config } from "./config/config.js";

const startServer = async () => {
  try {
    // Connect to MongoDB first
    await connectDB();

    // Start Express server
    app.listen(config.port, () => {
      console.log(`Ice Vault server running on port ${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();