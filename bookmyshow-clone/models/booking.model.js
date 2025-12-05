const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/db.config');
const User = require('./user.model');
const Show = require('./show.model');

class Booking extends Model {}

Booking.init({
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
  show_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'shows', key: 'id' }
  },
  seat_ids: {
    type: DataTypes.JSON, // store booked seat IDs as JSON array
    allowNull: false
  },
  booking_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.STRING(50),
    defaultValue: 'pending'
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
  modelName: 'Booking',
  tableName: 'bookings',
  timestamps: false
});

// Associations
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Booking.belongsTo(Show, { foreignKey: 'show_id', as: 'show' });

User.hasMany(Booking, { foreignKey: 'user_id', as: 'bookings' });
Show.hasMany(Booking, { foreignKey: 'show_id', as: 'bookings' });

module.exports = Booking;
