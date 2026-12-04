import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ChatMessage = sequelize.define('ChatMessage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  conversation_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'chat_conversations', key: 'id' },
    onDelete: 'CASCADE'
  },
  external_id: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Meta message id (mid)'
  },
  direction: {
    type: DataTypes.ENUM('in', 'out'),
    allowNull: false
  },
  text: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  attachments: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of { type, url }'
  },
  sent_at: {
    type: DataTypes.DATE,
    allowNull: false
  }
}, {
  tableName: 'chat_messages',
  charset: 'utf8mb4',
  collate: 'utf8mb4_unicode_ci',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    { unique: true, fields: ['external_id'] },
    { fields: ['conversation_id', 'sent_at'] }
  ]
});

export default ChatMessage;
