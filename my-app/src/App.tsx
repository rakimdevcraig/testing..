"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import {
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
} from "@clerk/clerk-react";

export default function App() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <p className="text-slate-600 dark:text-slate-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <header className="sticky top-0 z-10 bg-white dark:bg-slate-800 p-4 border-b border-slate-200 dark:border-slate-700 flex flex-row justify-between items-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
          to do list
        </h1>
        {isSignedIn && <UserButton />}
      </header>
      <main className="flex-1 p-8 flex flex-col">
        {isSignedIn ? <TodoList /> : <SignInForm />}
      </main>
    </div>
  );
}

function SignInForm() {
  return (
    <div className="flex flex-col gap-6 w-96 mx-auto mt-16 p-8 bg-white dark:bg-slate-800 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center text-slate-800 dark:text-slate-100">
        Welcome
      </h2>
      <p className="text-center text-slate-600 dark:text-slate-400">
        Sign in to manage your to-do list
      </p>
      <SignInButton mode="modal">
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
          Sign in
        </button>
      </SignInButton>
      <SignUpButton mode="modal">
        <button className="w-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-medium py-2 px-4 rounded-md transition-colors">
          Sign up
        </button>
      </SignUpButton>
    </div>
  );
}

function TodoList() {
  const todos = useQuery(api.myFunctions.listTodos) ?? [];
  const addTodo = useMutation(api.myFunctions.addTodo);
  const toggleTodo = useMutation(api.myFunctions.toggleTodo);
  const deleteTodo = useMutation(api.myFunctions.deleteTodo);
  const [newTodoText, setNewTodoText] = useState("");

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodoText.trim()) {
      await addTodo({ text: newTodoText.trim() });
      setNewTodoText("");
    }
  };

  const handleToggle = async (id: Id<"todos">) => {
    await toggleTodo({ id });
  };

  const handleDelete = async (id: Id<"todos">) => {
    await deleteTodo({ id });
  };

  const totalCount = todos.length;
  const completedCount = todos.filter((todo) => todo.completed).length;

  return (
    <div className="max-w-xl mx-auto w-full flex flex-col gap-6">
      {/* Add Todo Form */}
      <form onSubmit={handleAddTodo} className="flex gap-2">
        <input
          type="text"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors"
        >
          Add
        </button>
      </form>

      {/* Todo List */}
      <div className="flex flex-col gap-2">
        {todos.length === 0 ? (
          <p className="text-center text-slate-500 dark:text-slate-400 py-8">
            No tasks yet. Add one above!
          </p>
        ) : (
          todos.map((todo) => (
            <div
              key={todo._id}
              className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800 rounded-md shadow-sm border border-slate-200 dark:border-slate-700"
            >
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => handleToggle(todo._id)}
                className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span
                className={`flex-1 ${
                  todo.completed
                    ? "line-through text-slate-400 dark:text-slate-500"
                    : "text-slate-800 dark:text-slate-100"
                }`}
              >
                {todo.text}
              </span>
              <button
                onClick={() => handleDelete(todo._id)}
                className="p-1 text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors"
                aria-label="Delete task"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Counter */}
      <div className="text-left text-sm text-slate-600 dark:text-slate-400">
        {completedCount} of {totalCount} completed
      </div>
    </div>
  );
}
