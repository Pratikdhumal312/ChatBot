import { Sequelize } from 'sequelize';

// Use SQLite for easy local development. You can switch to Postgres/MySQL if needed.
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false,
});

export default sequelize;
