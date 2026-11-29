import mongoose from "mongoose";
import config from "../config/constants.js";

const connectDatabase = async () => {
  try {
    const conn = await mongoose.connect(
      `${config.MONGODB_URI}/${config.DATABASE_NAME}`
    );
    console.log(`DATABASE CONNECTED SUCCESSFULLY: ${conn.connection.host}`);
  } catch (error) {
    console.log("DATABASE CONNECTION ERROR: ", error);
    process.exit(1);
  }
};

export default connectDatabase;
