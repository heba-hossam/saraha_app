import express from 'express';
import { DB_Connection } from './src/DB/Connection.js';
import * as AllRouters from './src/Modules/index.routes.js';
import { config } from 'dotenv';
config();

const app = express();

app.use(express.json());

app.use("/auth", AllRouters.AuthRouter);
app.use("/user", AllRouters.userRouter);
app.use("/message", AllRouters.messageRouter);

// Global error handling middleware
app.use((err, req, res, next) => {
    return res.status(err.status || 500).json({ message: err.message, success: false });
});

DB_Connection();
app.listen(process.env.PORT || 7000, () => {
    console.log(`APP Server is Running on port ${process.env.PORT || 7000}`);
});
