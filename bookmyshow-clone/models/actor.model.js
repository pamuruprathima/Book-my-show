const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/db.config');
const Movie = require('./movie.model');

class Actor extends Model {}

Actor.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  gender: {
    type: DataTypes.STRING(10)
  },
  movie_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'movies', key: 'id' }
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  sequelize,
  modelName: 'Actor',
  tableName: 'actors',
  timestamps: false
});

// Associations
Actor.belongsTo(Movie, { foreignKey: 'movie_id', as: 'movie' });
Movie.hasMany(Actor, { foreignKey: 'movie_id', as: 'actors' });

module.exports = Actor;
