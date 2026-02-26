export const typeDefs = `#graphql
  type User {
    id: ID!
    username: String!
    email: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Question {
    id: ID!
    title: String!
    body: String!
    createdBy: String!
    answers: [Answer!]!
   }

   type Answer{
    id: ID!
    body: String!
    createdBy: String!
   }

  type Query{
    questions: [Question!]!
    question(id: ID!): Question
    me: User
  }

  type Mutation {
    register(username: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    createQuestion(title: String!, body: String!): Question!
    createAnswer(questionId: ID!, body: String!): Answer!
  }
`;
