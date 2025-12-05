const { Sequelize, Op } = require('sequelize');
const sequelize = new Sequelize('postgres://postgres:postgres@localhost:5432/bookmyshowclone_db');

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;
db.Op = Op;

// Import models
db.Movie = require('./movie.model')(sequelize);

module.exports = db;
