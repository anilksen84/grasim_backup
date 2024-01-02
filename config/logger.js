import { createLogger, format, transports } from "winston";
const { combine, timestamp, printf, align, errors } = format;

/** TO Set NODE_ENV */
const { NODE_ENV, JSON_LOG = 'false' } = process.env;

/** --- Set Log Format like [timestamp serviity:message||stack_tarce] --- **/
const logFormat = printf(({level, message, timestamp, stack, filepath})=> {
  if(filepath !== undefined)
  { const parts = filepath.split(/[\\/]/);
    filepath =  `${parts[parts.length - 2]}/${parts.pop()}`;
  }
  return filepath !== undefined ? `[${timestamp}] ${level}: ${stack || message} [${filepath}] `:`[${timestamp}] ${level}: ${stack || message}`;
});

/** --- Set Log Transport to Console, a combined log file (logs of all level from info) 
 * and an error file (which logs only those whose severity-level is error) --- **/
const setTrasnsport = () => [new transports.Console(), 
    new transports.File({filename: 'combined.log',}),
    new transports.File({filename: 'errors.log',level:'error'})]

/** --- Creating Logger object for logging --- **/
const logger = createLogger({
  level: "info", // logging level is set to info: 2
  format: combine(
      timestamp(),
      align(),
      errors({ stack: true }), //capture stacktrace
      logFormat
  ),
  silent: (NODE_ENV === 'developemnt'),
  defaultMeta: {service: 'my-service'},
  transports: setTrasnsport(), // seeting transport to define where the logs needs to be looged into
  exceptionHandlers: [new transports.File({ filename: 'exception.log' })], // to log uncaught exceptions
  rejectionHandlers: [new transports.File({ filename: 'rejections.log' })], // to log uncaught promise rejections
});

export { logger };