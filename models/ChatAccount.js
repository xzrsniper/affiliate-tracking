import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ChatAccount = sequelize.define('ChatAccount', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
    onDelete: 'CASCADE'
  },
  platform: {
    type: DataTypes.ENUM('facebook', 'instagram'),
    allowNull: false
  },
  external_id: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: 'Facebook Page ID or Instagram professional account ID'
  },
  fb_user_id: {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: 'App-scoped Facebook user ID of the person who connected the account (for Meta data deletion requests)'
  },
  page_id: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: 'Facebook Page ID (facebook) or Instagram professional account ID (instagram_login)'
  },
  auth_type: {
    type: DataTypes.ENUM('facebook_page', 'instagram_login', 'instagram_unified'),
    allowNull: false,
    defaultValue: 'facebook_page',
    comment: 'facebook_page = Page token; instagram_login = IG User token; instagram_unified = Business Integration System User token'
  },
  token_expires_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Expiry of Instagram long-lived user token (~60 days); null for Page / Unified SUAT tokens'
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  username: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  picture_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  access_token: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Page access token, encrypted at rest'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  last_synced_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  last_error: {
    type: DataTypes.STRING(500),
    allowNull: true
  }
}, {
  tableName: 'chat_accounts',
  charset: 'utf8mb4',
  collate: 'utf8mb4_unicode_ci',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    { fields: ['user_id'] },
    { unique: true, fields: ['user_id', 'platform', 'external_id'] },
    { fields: ['platform', 'external_id'] },
    { fields: ['fb_user_id'] }
  ]
});

export default ChatAccount;
