import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";
import Question from "../models/Question";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_change_me";

export const resolvers = {
  Query: {
    me: async (_parent: any, _args: any, context: any) => {
      return context.user || null;
    },
    questions: async () => {
      return Question.find();
    },
    question: async (_parent: unknown, { id }: { id: string }) => {
      const question = await Question.findById(id);
      if (!question) {
        throw new Error("Question not found");
      }
      return question;
    },
  },
  Mutation: {
    register: async (
      _parent: any,
      args: { username: string; email: string; password: string },
    ) => {
      const existing = await User.findOne({ email: args.email }).lean();
      if (existing) {
        throw new Error("Email already in use");
      }

      const passwordHash = bcrypt.hashSync(args.password, 10);
      const user = await User.create({
        username: args.username.trim(),
        email: args.email.trim().toLowerCase(),
        password: passwordHash,
      });

      const token = jwt.sign(
        { id: user._id.toString(), username: user.username, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      return {
        token,
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
        },
      };
    },

    login: async (_parent: any, args: any) => {
      const email = args.email.trim().toLowerCase();

      const user = await User.findOne({ email });

      if (!user) {
        throw new Error("Invalid credentials");
      }

      const valid = bcrypt.compareSync(args.password, user.password);

      if (!valid) {
        throw new Error("Invalid credentials");
      }

      const token = jwt.sign(
        { id: user._id.toString(), username: user.username, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      return {
        token,
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
        },
      };
    },
    createQuestion: async (
      _parent: any,
      { title, body }: { title: string; body: string },
      context: any,
    ) => {
      // 1. Authentication check
      if (!context.user) {
        throw new Error("Not authenticated");
      }

      // 2. Create question using logged-in user info
      const question = await Question.create({
        title,
        body,
        createdBy: context.user.username, // from JWT
        userId: context.user.id, // from JWT
      });

      return question;
    },

    createAnswer: async (
      _parent: any,
      { questionId, body }: { questionId: string; body: string },
      context: any,
    ) => {
      // 🔐 Authentication guard (JWT required)
      if (!context.user) {
        throw new Error("Authentication required");
      }

      // Extra safety: ensure JWT contains user info
      if (!context.user.id || !context.user.username) {
        throw new Error("Invalid authentication token");
      }

      // Find question
      const question = await Question.findById(questionId);

      if (!question) {
        throw new Error("Question not found");
      }

      // Build answer object (matches answerSchema)
      const newAnswer = {
        body,
        createdBy: context.user.username,
        userId: context.user.id,
      };

      // Push answer to embedded array
      question.answers.push(newAnswer);

      // Save question (persists answer)
      await question.save();

      // Return newly added answer
      return question.answers[question.answers.length - 1];
    },
  },
};
