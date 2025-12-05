const sequelize = require('../config/db.config');

const initUserModel = require('./user.model');
const initRoleModel = require('./role.model');
const initMovieModel = require('./movie.model');
const initTheatreModel = require('./theatre.model');
const initShowModel = require('./show.model');
const initBookingModel = require('./booking.model'); // if booking table exists

// Initialize models
const User = initUserModel(sequelize);
const Role = initRoleModel(sequelize);
const Movie = initMovieModel(sequelize);
const Theatre = initTheatreModel(sequelize);
const Show = initShowModel(sequelize);
const Booking = initBookingModel ? initBookingModel(sequelize) : null;

// Associations
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });

Show.belongsTo(Movie, { foreignKey: 'movie_id', as: 'movie' });
Show.belongsTo(Theatre, { foreignKey: 'theatre_id', as: 'theatre' });

Movie.hasMany(Show, { foreignKey: 'movie_id', as: 'shows' });
Theatre.hasMany(Show, { foreignKey: 'theatre_id', as: 'shows' });

// Booking associations (optional)
if (Booking) {
  Booking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  Booking.belongsTo(Show, { foreignKey: 'show_id', as: 'show' });

  User.hasMany(Booking, { foreignKey: 'user_id', as: 'bookings' });
  Show.hasMany(Booking, { foreignKey: 'show_id', as: 'bookings' });
}

const db = {
  sequelize,
  User,
  Role,
  Movie,
  Theatre,
  Show,
  Booking
};

module.exports = db;
