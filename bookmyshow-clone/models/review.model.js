const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/db.config');
const User = require('./user.model');
const Movie = require('./movie.model');

class Review extends Model {}

Review.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' }
  },
  movie_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'movies', key: 'id' }
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  comment: {
    type: DataTypes.TEXT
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
  modelName: 'Review',
  tableName: 'reviews',
  timestamps: false
});

// Associations
Review.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Review.belongsTo(Movie, { foreignKey: 'movie_id', as: 'movie' });

User.hasMany(Review, { foreignKey: 'user_id', as: 'reviews' });
Movie.hasMany(Review, { foreignKey: 'movie_id', as: 'reviews' });

module.exports = Review;
