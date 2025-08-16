import { gql } from 'apollo-server-express';

const typeDefs = gql`
  type User {
    id: ID!
    email: String!
  }

  type Chat {
    id: ID!
    userId: ID!
    messages: [Message!]!
  }

  type Message {
    id: ID!
    chatId: ID!
    sender: String!
    content: String!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User
    chats: [Chat!]!
    messages(chatId: ID!): [Message!]!
  }

  type Mutation {
    signUp(email: String!, password: String!): AuthPayload!
    signIn(email: String!, password: String!): AuthPayload!
    createChat: Chat!
    sendMessage(chatId: ID!, content: String!): Message!
    sendFriendMessage(chatId: ID!, content: String!): Message!
  }

  type Subscription {
    messageAdded(chatId: ID!): Message!
  }
`;

export default typeDefs;
