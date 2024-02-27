import Sequelize from 'sequelize'
import dotenv from 'dotenv'
import * as pg from 'pg';
dotenv.config();

// Option 1: Passing a connection URI
const sequelize = new Sequelize(process.env.POSTGRES_STRING, {
  // dialectModule: pg,
  pool: {
    idle: 5000, // milliseconds
    evict: 20000, // milliseconds
  },
  logging: true
})// Example for postgres
console.log(process.env.POSTGRES_STRING);
sequelize
  .authenticate()
  .then(() => {
    console.log('Connection has been established successfully.');
  }).catch(err => {
    console.error('Unable to connect to the database:', err);
  });
export default sequelize