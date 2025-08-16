import express from 'express';
import { ApolloServer } from 'apollo-server-express';
import http from 'http';
import typeDefs from './schema.js';
import resolvers from './resolvers.js';
import models from './models.js';
import sequelize from './db.js';
import jwt from 'jsonwebtoken';
import cors from 'cors';

const app = express();
app.use(cors());

const getUser = (req) => {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    try {
      return jwt.verify(auth.replace('Bearer ', ''), 'SECRET_KEY');
    } catch {
      return null;
    }
  }
  return null;
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: async ({ req, connection }) => {
    let user = null;
    if (req) user = getUser(req);
    return { user, models };
  },
});

await server.start();
server.applyMiddleware({ app });

const httpServer = http.createServer(app);

sequelize.sync().then(() => {
  httpServer.listen({ port: 4000 }, () => {
    console.log(`🚀 Server ready at http://localhost:4000${server.graphqlPath}`);
  });
});
