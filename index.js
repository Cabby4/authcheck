require ("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./database/db");
const LogIn = require("./middlewares/logger");
const errorHandler = require("./middlewares/error.handler");
const router = require ("./routes/article.route");
const userRoutes = require ("./routes/user.route");

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

app.use (cors());

app.use (express.json());
app.use (LogIn);

app.use ('/api/users', userRoutes);
app.use ('/api', router);


app.use(errorHandler);

app.listen ( PORT, () => {
    console.log(`App is listening on Port ${PORT}`);
});