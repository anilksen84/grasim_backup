import express from 'express';
import 'express-async-errors';
// import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import morgan from 'morgan';
import { fileURLToPath } from 'url';
import { badJsonHandler, notFoundHandler, errorHandler } from './middlewares/index.js';
import { logger } from './config/logger.js';
import v2Routes from './routes/v2/index.js';

const app = express();;

// disable `X-Powered-By` header that reveals information about the server
app.disable('x-powered-by');

// set security HTTP headers
// app.use(helmet());

// parse json request body
app.use(express.json());

// parse urlencoded request body
app.use(express.urlencoded({ extended: true }));
app.use(express.static('uploadFolder'))
// enable cors
//app.use(cors());
app.use(cors({
  origin: ['http://localhost:3000', 'https://kind-flower-0b089e700.5.azurestaticapps.net/'], // Allow only specific origin
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'], // Allowed methods
  allowedHeaders: ['Content-Type', 'Accept', 'Host', 'Access-Control-Allow-Origin', 'Authorization'], // Allowed custom headers
  credentials: true, // Allow credentials
}));
//app.options('*', cors());
app.use(cookieParser(process.env.COOKIE_SECRET_STRING))

//performance logging using morgan and winston
app.use(morgan(
  '[method: :method] [url: :url] [status: :status] [response_content_length: :res[content-length]] [response-time: :response-time ms]',
  {
    stream: {
      // Configure Morgan to use our custom logger with the http severity
      write: (message) => logger.http(message.trim()),
    },
    skip() {
      return process.env.NODE_ENV === "test1"
    },
  }
))

// handle bad json format
app.use(badJsonHandler);


// version 2 api routes
app.use('/v2', v2Routes);

// handle 404 not found error
app.use(notFoundHandler);

// catch all errors
app.use(errorHandler);


export default app;
