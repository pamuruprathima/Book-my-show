const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/db.config');

class Theatre extends Model {}

Theatre.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  location: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  screens: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  contact_number: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  amenities: {
    type: DataTypes.TEXT, // or JSON if you want structured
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
  modelName: 'Theatre',
  tableName: 'theatres',
  timestamps: false,
});

module.exports = Theatre;
