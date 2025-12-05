const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/db.config');

class Promotion extends Model {}

Promotion.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT
  },
  discount_percent: {
    type: DataTypes.DECIMAL(5,2),
    allowNull: false,
    defaultValue: 0
  },
  valid_from: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  valid_to: {
    type: DataTypes.DATEONLY,
    allowNull: false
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
  modelName: 'Promotion',
  tableName: 'promotions',
  timestamps: false
});

module.exports = Promotion;
