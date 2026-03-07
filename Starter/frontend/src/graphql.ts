import { gql } from "@apollo/client";

export const ME_QUERY = gql`
  query Me {
    me {
      id
      username
      email
    }
  }
`;

export const GET_QUESTIONS = gql`
  query {
    questions {
      id
      title
      body
      createdBy
    }
  }
`;

export const GET_QUESTION_BY_ID = gql`
  query GetQuestion($id: ID!) {
    question(id: $id) {
      id
      title
      body
      createdBy
      answers {
        id
        body
        createdBy
      }
    }
  }
`;

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        username
        email
      }
    }
  }
`;

export const REGISTER = gql`
  mutation Register($username: String!, $email: String!, $password: String!) {
    register(username: $username, email: $email, password: $password) {
      token
      user {
        id
        username
        email
      }
    }
  }
`;

export const CREATE_QUESTION = gql`
  mutation CreateQuestion($title: String!, $body: String!) {
    createQuestion(title: $title, body: $body) {
      id
      title
      body
      createdBy
    }
  }
`;

export const CREATE_ANSWER = gql`
  mutation CreateAnswer($questionId: ID!, $body: String!) {
    createAnswer(questionId: $questionId, body: $body) {
      id
      body
      createdBy
    }
  }
`;
