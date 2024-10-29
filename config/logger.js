import { createLogger, format, transports } from "winston";
const { combine, timestamp, printf, align, errors, prettyPrint } = format;
import LogstashTransport from 'winston-logstash/lib/winston-logstash-latest.js'

/** TO Set NODE_ENV */
const { NODE_ENV, JSON_LOG = 'false', LOG_LEVEL, ERROR_LOGS_FILE, COMBINED_LOGS_FILE, EXCEPTION_LOGS_FILE, REJECTION_LOGS_FILE } = process.env;

/** logging levels */
const logLevels = { error: 0, warn: 1, info: 2, http: 3, verbose: 4, debug: 5, silly: 6 };

const logstashTransport = new LogstashTransport({
  port: process.env.LOGSTASH_PORT,
  node_name: process.env.LOGSTASH_NODE,
  host: process.env.LOGSTASH_HOST
})

logger.info("port ", {
  port: process.env.LOGSTASH_PORT,
  node_name: process.env.LOGSTASH_NODE,
  host: process.env.LOGSTASH_HOST
})

/** --- Set Log Format like [timestamp serviity:message||stack_tarce] [errorContext] [userId: user_id] --- **/
const logFormat = printf(({ level, message, timestamp, stack, errorContext }) => {
  if (errorContext !== undefined) {
    const parts = errorContext.split(/[\\/]/);
    errorContext = `${parts[parts.length - 2]}/${parts.pop()}`;
  }
  if (errorContext !== undefined) {
    return `[${timestamp}] ${level}: ${stack || message} [${errorContext}]`;
    // Use the below return statement to use the log in JSON format, commenting now because of single line logs.
    // return JSON.stringify({"timestamp": timestamp, "level": level, "message": JSON.stringify(stack || message, null, 2), "errorContext": errorContext}, null, 2);
  } else {
    return `[${timestamp}] ${level}: ${stack || message}`;
  }
});

/** --- Set Log Transport to Console, a combined log file (logs of all level from info) 
 * and an error file (which logs only those whose severity-level is error) --- **/
const setTrasnsport = () => [new transports.Console(),
new transports.File({ filename: COMBINED_LOGS_FILE, }), //combined logs
new transports.File({ filename: ERROR_LOGS_FILE, level: 'error' }),
  logstashTransport
]

/** --- Creating Logger object for logging --- **/
const logger = createLogger({
  // level: "http", // logging level is set to http
  level: logLevels[LOG_LEVEL] !== undefined ? LOG_LEVEL : 'http',
  format: combine(
    timestamp(),
    align(),
    errors({ stack: true }), //capture stacktrace
    logFormat

  ),
  silent: (NODE_ENV === 'test1'), //to pause logging in case of testing environment i.e. when NODE_ENV isset to "test"
  defaultMeta: { service: 'my-service' },
  transports: setTrasnsport(), // seeting transport to define where the logs needs to be looged into
  //exceptionHandlers: [new transports.File({ filename: EXCEPTION_LOGS_FILE })], // to log uncaught exceptions
  //rejectionHandlers: [new transports.File({ filename: REJECTION_LOGS_FILE })], // to log uncaught promise rejections
});

logger.on("error", (err) => {
  logger.info(err)
  logger.remove(logstashTransport)
  logger.info("Cannot connect with the Logstash Transport")
})

export { logger };