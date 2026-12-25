import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
    origin: process.env.FRONTEND_URL || "https://localhost:5173",
    credentials: true
}));


app.get('/', (req, res) => {
    res.send("Server Active");
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`server running at ${PORT}`);
});
