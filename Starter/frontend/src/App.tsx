import { useMemo, useState } from "react";
import { useQuery, useMutation } from "@apollo/client";

import {
  GET_QUESTIONS,
  GET_QUESTION_BY_ID,
  LOGIN,
  REGISTER,
  CREATE_QUESTION,
  CREATE_ANSWER,
} from "./graphql";

/* ================= TYPES ================= */

interface Answer {
  id: string;
  body: string;
  createdBy: string;
}

interface Question {
  id: string;
  title: string;
  body: string;
  createdBy: string;
  answers?: Answer[];
}

interface QuestionsResponse {
  questions: Question[];
}

interface QuestionResponse {
  question: Question | null;
}

interface LoginResponse {
  login: {
    token: string;
    user: {
      id: string;
      username: string;
      email: string;
    };
  };
}

interface RegisterResponse {
  register: {
    token: string;
    user: {
      id: string;
      username: string;
      email: string;
    };
  };
}

interface CreateQuestionResponse {
  createQuestion: Question;
}

interface CreateAnswerResponse {
  createAnswer: Answer;
}

/* ================= DEFAULT STATE ================= */

const defaultAuth = { username: "", email: "", password: "" };
const defaultQuestion = { title: "", body: "" };

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [authForm, setAuthForm] = useState(defaultAuth);
  const [isRegister, setIsRegister] = useState(false);
  const [selectedQuestionId, setSelectedQuestionId] = useState("");
  const [questionForm, setQuestionForm] = useState(defaultQuestion);
  const [answerBody, setAnswerBody] = useState("");
  const [status, setStatus] = useState("Welcome to Stack Eleven.");

  /* ================= QUERIES ================= */

  const { data: questionsData, refetch: refetchQuestions } =
    useQuery<QuestionsResponse>(GET_QUESTIONS);

  const { data: questionData, refetch: refetchQuestion } =
    useQuery<QuestionResponse>(GET_QUESTION_BY_ID, {
      variables: { id: selectedQuestionId },
      skip: !selectedQuestionId,
    });

  const questions = questionsData?.questions ?? [];
  const selected = questionData?.question ?? null;

  /* ================= MUTATIONS ================= */

  const [login, { error }] = useMutation<LoginResponse>(LOGIN);
  const [register] = useMutation<RegisterResponse>(REGISTER);

  const [createQuestion] =
    useMutation<CreateQuestionResponse>(CREATE_QUESTION);

  const [createAnswer] =
    useMutation<CreateAnswerResponse>(CREATE_ANSWER);

  /* ================= AUTH ================= */

  const handleAuthSubmit: React.FormEventHandler<HTMLFormElement> = async (
    event
  ) => {
    event.preventDefault();

    if (isRegister) {
      const { data } = await register({ variables: authForm });

      if (data?.register?.token) {
        localStorage.setItem("token", data.register.token);
        localStorage.setItem("user", JSON.stringify(data.register.user));

        setToken(data.register.token);
        setUser(data.register.user);

        setStatus("Registered. You can now sign in.");
        setIsRegister(false);
      } else {
        setStatus("Registration failed.");
      }
      return;
    }

  const { data } = await login({
  variables: {
    email: authForm.email,
    password: authForm.password,
  },
});

    if (!data?.login?.token) {
      setStatus("Login failed");
      return;
    }

    localStorage.setItem("token", data.login.token);
    localStorage.setItem("user", JSON.stringify(data.login.user));

    setToken(data.login.token);
    setUser(data.login.user);
    setStatus(`Signed in as ${data.login.user.username}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setStatus("Signed out.");
  };

  /* ================= CREATE QUESTION ================= */

  const handleQuestionSubmit: React.FormEventHandler<HTMLFormElement> = async (
    event
  ) => {
    event.preventDefault();

    const { data } = await createQuestion({
      variables: questionForm,
    });

    if (!data?.createQuestion) {
      setStatus("Failed to create question.");
      return;
    }

    setQuestionForm(defaultQuestion);
    setSelectedQuestionId(data.createQuestion.id);
    setStatus("Question created.");

    await refetchQuestions();
  };

  /* ================= CREATE ANSWER ================= */

  const handleAnswerSubmit: React.FormEventHandler<HTMLFormElement> = async (
    event
  ) => {
    event.preventDefault();

    if (!selectedQuestionId) {
      setStatus("Pick a question before posting an answer.");
      return;
    }

    const { data } = await createAnswer({
      variables: { questionId: selectedQuestionId, body: answerBody },
    });

    if (!data?.createAnswer) {
      setStatus("Failed to post answer.");
      return;
    }

    setAnswerBody("");
    setStatus("Answer posted.");

    await refetchQuestion();
    await refetchQuestions();
  };

  /* ================= UI ================= */

  return (
    <main className="app">
      <h1>Stack Eleven (GraphQL)</h1>
      <p className="status">{status}</p>

      <section className="card">
        <h2>{isRegister ? "Register" : "Login"}</h2>
        <form onSubmit={handleAuthSubmit} className="stack">
          {isRegister && (
            <input
              placeholder="Username"
              value={authForm.username}
              onChange={(e) =>
                setAuthForm({ ...authForm, username: e.target.value })
              }
            />
          )}
          <input
            placeholder="Email"
            value={authForm.email}
            onChange={(e) =>
              setAuthForm({ ...authForm, email: e.target.value })
            }
          />
          <input
            type="password"
            placeholder="Password"
            value={authForm.password}
            onChange={(e) =>
              setAuthForm({ ...authForm, password: e.target.value })
            }
          />
          <button type="submit">
            {isRegister ? "Create Account" : "Sign In"}
          </button>
        </form>

        {error && <p className="error">{error.message}</p>}


        <button onClick={() => setIsRegister((value) => !value)}>
          {isRegister ? "Switch to Login" : "Switch to Register"}
        </button>

        {token && (
          <div>
            <span>Logged in as {user?.username}</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}
      </section>

      <section className="card">
      <h2>Create Question</h2>
      <form onSubmit={handleQuestionSubmit} className="stack">
        <input
        placeholder="Question title"
        value={questionForm.title}
        onChange={(e) =>
        setQuestionForm({ ...questionForm, title: e.target.value })
      }
      />
      <textarea
        rows={4}
        placeholder="Question details"
        value={questionForm.body}
        onChange={(e) =>
        setQuestionForm({ ...questionForm, body: e.target.value })
      }
      />
      <button type="submit" disabled={!token}>
         Post Question
      </button>
      </form>
      </section>

      <section className="card">
        <h2>Questions</h2>
        <ul>
          {questions.map((question) => (
            <li key={question.id}>
              <button onClick={() => setSelectedQuestionId(question.id)}>
                {question.title} • by {question.createdBy}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Selected Question</h2>
        {!selected && <p>Select a question to view details.</p>}
        {selected && (
          <>
            <h3>{selected.title}</h3>
            <p>{selected.body}</p>
            <p>Asked by: {selected.createdBy}</p>

            <h4>Answers</h4>
            <ul>
              {(selected.answers || []).map((answer) => (
                <li key={answer.id}>
                  {answer.body} — {answer.createdBy}
                </li>
              ))}
            </ul>

            <form onSubmit={handleAnswerSubmit} className="stack">
              <textarea
                rows={3}
                placeholder="Write your answer"
                value={answerBody}
                onChange={(e) => setAnswerBody(e.target.value)}
              />
              <button type="submit" disabled={!token}>
                Post Answer
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}

export default App;