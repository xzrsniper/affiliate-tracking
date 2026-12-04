import User from './User.js';
import Link from './Link.js';
import Click from './Click.js';
import Conversion from './Conversion.js';
import Website from './Website.js';
import PageContent from './PageContent.js';
import PageStructure from './PageStructure.js';
import TrackerVerification from './TrackerVerification.js';
import LinkClick from './LinkClick.js';
import BlogPost from './BlogPost.js';
import BlogPostUniqueView from './BlogPostUniqueView.js';
import LinkVariant from './LinkVariant.js';
import ChatAccount from './ChatAccount.js';
import ChatConversation from './ChatConversation.js';
import ChatMessage from './ChatMessage.js';

// Define Associations

// User -> Links (One-to-Many)
User.hasMany(Link, {
  foreignKey: 'user_id',
  as: 'links',
  onDelete: 'CASCADE'
});
Link.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

Link.hasMany(LinkVariant, { foreignKey: 'link_id', as: 'variants', onDelete: 'CASCADE' });
LinkVariant.belongsTo(Link, { foreignKey: 'link_id', as: 'link' });

Click.belongsTo(LinkVariant, { foreignKey: 'variant_id', as: 'variant' });
LinkVariant.hasMany(Click, { foreignKey: 'variant_id', as: 'clicks' });

// Link -> Clicks (One-to-Many)
Link.hasMany(Click, {
  foreignKey: 'link_id',
  as: 'clicks',
  onDelete: 'CASCADE'
});
Click.belongsTo(Link, {
  foreignKey: 'link_id',
  as: 'link'
});

// Link -> Conversions (One-to-Many)
Link.hasMany(Conversion, {
  foreignKey: 'link_id',
  as: 'conversions',
  onDelete: 'CASCADE'
});
Conversion.belongsTo(Link, {
  foreignKey: 'link_id',
  as: 'link'
});

// Link -> LinkClicks (auto-event tracking on client site)
Link.hasMany(LinkClick, { foreignKey: 'link_id', as: 'linkClicks', onDelete: 'SET NULL' });
LinkClick.belongsTo(Link, { foreignKey: 'link_id', as: 'link' });

// User -> Websites (One-to-Many)
User.hasMany(Website, {
  foreignKey: 'user_id',
  as: 'websites',
  onDelete: 'CASCADE'
});
Website.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

User.hasMany(ChatAccount, { foreignKey: 'user_id', as: 'chatAccounts', onDelete: 'CASCADE' });
ChatAccount.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
ChatAccount.hasMany(ChatConversation, { foreignKey: 'account_id', as: 'conversations', onDelete: 'CASCADE' });
ChatConversation.belongsTo(ChatAccount, { foreignKey: 'account_id', as: 'account' });
ChatConversation.hasMany(ChatMessage, { foreignKey: 'conversation_id', as: 'messages', onDelete: 'CASCADE' });
ChatMessage.belongsTo(ChatConversation, { foreignKey: 'conversation_id', as: 'conversation' });

// Export all models
export {
  User,
  Link,
  Click,
  Conversion,
  Website,
  PageContent,
  PageStructure,
  TrackerVerification,
  LinkClick,
  BlogPost,
  LinkVariant,
  BlogPostUniqueView,
  ChatAccount,
  ChatConversation,
  ChatMessage
};

export default {
  User,
  Link,
  Click,
  Conversion,
  Website,
  PageContent,
  PageStructure,
  TrackerVerification,
  LinkClick,
  BlogPost,
  LinkVariant,
  BlogPostUniqueView,
  ChatAccount,
  ChatConversation,
  ChatMessage
};
