import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import User from "./src/models/User.js";

const port = Number(process.env.PORT) || 3000;

try {
  await connectDB();
  await User.init();
  app.listen(port, () => console.log(`WashMate API listening on ${port}`));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
