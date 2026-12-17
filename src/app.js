import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import session from "express-session";
import morgan from "morgan";
import config from "./config/constants.js";

const app = express();
app.use(morgan("dev"));

app.use(
  cors({
    origin: /^http:\/\/localhost:\d+$/,
    credentials: true,
  })
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

app.use(
  session({
    secret: config.APP_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

// Import routes
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import productRouter from "./routes/product.route.js";
import reviewRouter from "./routes/review.route.js";
import companyRouter from "./routes/company.route.js";
import feedRouter from "./routes/feed.routes.js";
import categoryRouter from "./routes/category.route.js";

// Register routes
app.use("/api/v1/auth", authRouter);

app.use("/api/v1/users", userRouter);

app.use("/api/v1/product", productRouter);

app.use("/api/v1/reviews", reviewRouter);

app.use("/api/v1/company", companyRouter);

app.use("/api/v1/feed", feedRouter);

app.use("/api/v1/category", categoryRouter);

export default app;
