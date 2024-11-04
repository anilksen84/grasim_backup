import express from "express";
import "express-async-errors";
// import helmet from 'helmet';
import cookieParser from "cookie-parser";
import cors from "cors";
import https from 'https'
import morgan from "morgan";
import { fileURLToPath } from "url";
import {
  badJsonHandler,
  notFoundHandler,
  errorHandler,
} from "./middlewares/index.js";
import { logger } from "./config/logger.js";
import v2Routes from "./routes/v2/index.js";
import axios from "axios";

const app = express();

// Middleware configuration loaded from keycloak.json file.

// disable `X-Powered-By` header that reveals information about the server
app.disable("x-powered-by");

// set security HTTP headers
// app.use(helmet());

// parse json request body
app.use(express.json());

// parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// app.use(keycloak.protect());
app.use(express.static("uploadFolder"));
// enable cors
// app.use(cors());
if (process.env.CORS_ENABLED == "Y") {
  app.use(
    cors({
      origin: [process.env.CORS_DOMAIN, 'https://greentrack-gt.gtbharat.in/auth'], // Allow only specific origin
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"], // Allowed methods
      allowedHeaders: [
        "Content-Type",
        "Accept",
        "Host",
        "Access-Control-Allow-Origin",
        "Authorization",
      ], // Allowed custom headers
      credentials: true, // Allow credentials
    })
  );
}

// app.options('*', cors());
app.use(cookieParser(process.env.COOKIE_SECRET_STRING));

//performance logging using morgan and winston

morgan.
  token
  (
    'userId'
    ,
    (req) =>
    (req.user ? req.user.userId :
      'anonymous'
    ));
morgan.
  token
  (
    'companyId'
    ,
    (req) =>
    (req.user ? req.user.companyId :
      'unknown'
    ));
morgan.token('client-ip', (req) => req.headers['x-forwarded-for'] || req.connection.remoteAddress);
morgan.token('hostname', (req) => req.hostname);

app.use(
  morgan(
    '[method: :method] [url: :url] [status: :status] [response_content_length: :res[content-length]] [response-time: :response-time ms] [userId: :userId] [companyId: :companyId] [clientIp: :client-ip] [hostname: :hostname]'
    ,
    {
      stream: {
        // Configure Morgan to use our custom logger with the http severity
        write: (message) => logger.http(message.trim()),
      },
      skip() {
        return process.env.NODE_ENV === "test1";
      },
    }
  )
);

// handle bad json format
app.use(badJsonHandler);

// version 2 api routes
app.get("/testing", (req, res) => {
  const httpsAgent = new https.Agent({
    rejectUnauthorized: false
  });

  const BLOCKCHAIN_URL = process.env.BLOCKCHAIN_URL;
  console.log("BLOCKCHAIN_URL is ", BLOCKCHAIN_URL)
  axios.get(`${BLOCKCHAIN_URL}/getquery`, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
    },
    httpsAgent: httpsAgent
  })
    .then((response) => {
      console.log("Blockchain", response)
    }).catch((err) => {
      logger.error(err)
    })
})
app.use("/v2", v2Routes);

// handle 404 not found error
app.use(notFoundHandler);

// catch all errors
app.use(errorHandler);

export default app;
