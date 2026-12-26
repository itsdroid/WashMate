import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const port = process.env.PORT || 3000;

try {
  await connectDB();
  app.listen(port, () => console.log(`WashMate API listening on ${port}`));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
