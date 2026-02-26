import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import jwt from "jsonwebtoken";
import { typeDefs } from "./schema/typeDefs.js";
import { resolvers } from "./schema/resolvers.js";
const JWT_SECRET = process.env.JWT_SECRET || "super_secret_change_me";

const PORT = process.env.PORT || 4000;
async function startServer() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/stack_eleven_rest';
  await mongoose.connect(mongoUri);
  console.log('📊 Connected to MongoDB:', mongoUri);

  const server = new ApolloServer({ typeDefs, resolvers, introspection: true });
  await server.start();

  const app = express();
  app.use(
    '/graphql',
    cors({
      origin: (origin:any, callback:any) => {
        if (!origin) return callback(null, true);
        const ok = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
        callback(null, ok);
      },
      credentials: true,
    }),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => {
        const auth = req.headers.authorization || '';
        if (!auth.startsWith('Bearer ')) {
          return {};
        }

        const token = auth.slice(7);
        try {
          const payload = jwt.verify(token, JWT_SECRET) as {
            id: string;
            username: string;
            email: string;
          };
          return {
            user: {
              id: payload.id,
              username: payload.username,
              email: payload.email,
            },
          };
        } catch {
          return {};
        }
      },
    })
  );

    app.listen(PORT, () => {
    console.log(`🚀 GraphQL ready at http://localhost:${PORT}/graphql`);
  });
}

startServer().catch((error) => {
  console.error('❌ Server failed to start:', error);
  process.exit(1);
});