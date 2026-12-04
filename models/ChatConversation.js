import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ChatConversation = sequelize.define('ChatConversation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  account_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'chat_accounts', key: 'id' },
    onDelete: 'CASCADE'
  },
  external_id: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: 'Graph API conversation ID'
  },
  participant_id: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: 'PSID (Messenger) or IGSID (Instagram)'
  },
  participant_name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  participant_username: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  participant_picture: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  last_message_text: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  last_message_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  last_message_direction: {
    type: DataTypes.ENUM('in', 'out'),
    allowNull: true
  },
  last_inbound_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Last message from the customer; replies are allowed within 24h of it'
  },
  unread_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  messages_synced_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'chat_conversations',
  charset: 'utf8mb4',
  collate: 'utf8mb4_unicode_ci',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    { unique: true, fields: ['account_id', 'participant_id'] },
    { fields: ['user_id', 'last_message_at'] }
  ]
});

export default ChatConversation;
