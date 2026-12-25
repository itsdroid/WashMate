import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import testRoute from "./src/routes/test.routes.js";
import invoiceRoute from "./src/routes/invoice.routes.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use('/api/data', testRoute);
app.use('/api/invoices', invoiceRoute);


app.get('/', (req, res) => {
    res.send("Server Active");
});


const PORT = 3000;

app.listen(PORT, () => {
    console.log(`server running at ${PORT}`);
});
