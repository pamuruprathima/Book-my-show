const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/db.config');


class Seat extends Model {}

Seat.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  show_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'shows', key: 'id' }
  },
  seat_number: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  seat_type: {
    type: DataTypes.STRING(50),
    defaultValue: 'Regular'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'available' // 'available' or 'booked'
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
  modelName: 'Seat',
  tableName: 'seats',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['show_id', 'seat_number']
    }
  ]
});


module.exports = Seat;
