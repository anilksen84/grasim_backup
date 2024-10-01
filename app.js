import express from "express";
import "express-async-errors";
// import helmet from 'helmet';
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import { fileURLToPath } from "url";
import {
  badJsonHandler,
  notFoundHandler,
  errorHandler,
} from "./middlewares/index.js";
import { logger } from "./config/logger.js";
import v2Routes from "./routes/v2/index.js";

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
      origin: [process.env.CORS_DOMAIN, 'https://localhost:8081'], // Allow only specific origin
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
app.
  use
  (
    morgan
      (
        function
          (tokens, req, res) {
          const
            logMessage =
              JSON
                .
                stringify
                ({
                  timestamp
                    :
                    new
                      Date
                      ().
                      toISOString
                      (),
                  level
                    :
                    'info'
                  ,
                  method
                    : tokens.
                      method
                      (req, res),
                  url
                    : tokens.
                      url
                      (req, res),
                  status
                    : tokens.
                      status
                      (req, res),
                  responseTime
                    : tokens[
                      'response-time'
                    ](req, res),
                  clientIp
                    : tokens[
                      'remote-addr'
                    ](req, res),
                  userId
                    : req.user ? req.user :
                      'anonymous'
                  // Add user ID if available
                });
          // Log with Winston
          logger.
            info
            (logMessage);
          return
          null;
          // Return null to prevent default Morgan logging
        }));
// handle bad json format
app.use(badJsonHandler);

// version 2 api routes
app.use("/v2", v2Routes);

// handle 404 not found error
app.use(notFoundHandler);

// catch all errors
app.use(errorHandler);

export default app;
