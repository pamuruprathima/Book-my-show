const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/db.config');
const Movie = require('./movie.model');
const Theatre = require('./theatre.model');

class Show extends Model {}

Show.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  movie_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  theatre_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  show_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  show_time: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false,
  },
  language: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  format: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  }
}, {
  sequelize,
  modelName: 'Show',
  tableName: 'shows',
  timestamps: false,
});

// Associations
Show.belongsTo(Movie, { foreignKey: 'movie_id', as: 'movie' });
Show.belongsTo(Theatre, { foreignKey: 'theatre_id', as: 'theatre' });
Movie.hasMany(Show, { foreignKey: 'movie_id', as: 'shows' });
Theatre.hasMany(Show, { foreignKey: 'theatre_id', as: 'shows' });
module.exports = Show;
