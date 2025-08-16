import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PubSub } from 'graphql-subscriptions';

const pubsub = new PubSub();

const resolvers = {
  Query: {
    me: async (_, __, { user, models }) => {
      if (!user) throw new Error('Not authenticated');
      return await models.User.findByPk(user.id);
    },
    chats: async (_, __, { user, models }) => {
      if (!user) throw new Error('Not authenticated');
      return await models.Chat.findAll({ where: { userId: user.id } });
    },
    messages: async (_, { chatId }, { user, models }) => {
      if (!user) throw new Error('Not authenticated');
      const chat = await models.Chat.findByPk(chatId);
      if (!chat || chat.userId !== user.id) throw new Error('Forbidden');
      return await models.Message.findAll({ where: { chatId }, order: [['createdAt', 'ASC']] });
    },
  },
  Mutation: {
    signUp: async (_, { email, password }, { models }) => {
      const hash = await bcrypt.hash(password, 10);
      const user = await models.User.create({ email, password: hash });
      const token = jwt.sign({ id: user.id, email: user.email }, 'SECRET_KEY');
      return { token, user };
    },
    signIn: async (_, { email, password }, { models }) => {
      const user = await models.User.findOne({ where: { email } });
      if (!user) throw new Error('No user');
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) throw new Error('Invalid password');
      const token = jwt.sign({ id: user.id, email: user.email }, 'SECRET_KEY');
      return { token, user };
    },
    createChat: async (_, __, { user, models }) => {
      if (!user) throw new Error('Not authenticated');
      return await models.Chat.create({ userId: user.id });
    },
    sendMessage: async (_, { chatId, content }, { user, models }) => {
      if (!user) throw new Error('Not authenticated');
      const chat = await models.Chat.findByPk(chatId);
      if (!chat || chat.userId !== user.id) throw new Error('Forbidden');
      const message = await models.Message.create({ chatId, sender: 'user', content });
      pubsub.publish('MESSAGE_ADDED', { messageAdded: message, chatId });
      // Simulate bot reply
      setTimeout(async () => {
        const botMsg = await models.Message.create({ chatId, sender: 'bot', content: 'Bot reply: ' + content });
        pubsub.publish('MESSAGE_ADDED', { messageAdded: botMsg, chatId });
      }, 1000);
      return message;
    },
    sendFriendMessage: async (_, { chatId, content }, { user, models }) => {
      if (!user) throw new Error('Not authenticated');
      const chat = await models.Chat.findByPk(chatId);
      if (!chat || chat.userId !== user.id) throw new Error('Forbidden');
      const message = await models.Message.create({ chatId, sender: 'friend', content });
      pubsub.publish('MESSAGE_ADDED', { messageAdded: message, chatId });
      return message;
    },
  },
  Subscription: {
    messageAdded: {
      subscribe: (_, { chatId }) => pubsub.asyncIterator(['MESSAGE_ADDED']),
      resolve: (payload, args) => (payload.chatId == args.chatId ? payload.messageAdded : null),
    },
  },
  Chat: {
    messages: async (chat, _, { models }) => {
      return await models.Message.findAll({ where: { chatId: chat.id }, order: [['createdAt', 'ASC']] });
    },
  },
};

export default resolvers;
