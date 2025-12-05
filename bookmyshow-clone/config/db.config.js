require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('bookmyshowclone_db', 'postgres', 'postgres', {
  host: 'localhost',
  dialect: 'postgres',
  logging: false,
  define: {
    freezeTableName: true,
    timestamps: true,
    underscored: true,
  },
});

module.exports = sequelize;
