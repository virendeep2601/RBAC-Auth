const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { v7: uuidv7 } = require('uuid');

const User = sequelize.define('User', {

  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: () => uuidv7()
  },

  name: {
    type: DataTypes.STRING,
    allowNull: false
  },

  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },

  password: {
    type: DataTypes.STRING,
    allowNull: false
  },

  role: {
    type: DataTypes.ENUM(
      'admin',
      'user'
    ),
    defaultValue: 'user'
  },

  twoFactorEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  tokenVersion: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },

  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  lastLogin: {
    type: DataTypes.DATE
  },

  passwordChangedAt: {
    type: DataTypes.DATE
  }

}, {
  timestamps: true,

  indexes: [
    {
      unique: true,
      fields: ['email']
    }
  ]
});

module.exports = User;