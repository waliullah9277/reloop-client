"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function AuthTestPage() {
  const [name, setName] = useState("ReLoop Tester");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setLoading(true);
    setResult("");

    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
      });

      if (error) {
        setResult(error.message);
        return;
      }

      setResult("Registration successful! Now test login.");
    } catch (error) {
      setResult(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setResult("");

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setResult(error.message);
        return;
      }

      setResult("Login successful!");
    } catch (error) {
      setResult(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const testBackend = async () => {
    setLoading(true);
    setResult("");

    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        setResult(error?.message || "Could not retrieve JWT token");
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/me`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        },
      );

      const responseData = await response.json();

      setResult(
        JSON.stringify(
          {
            status: response.status,
            response: responseData,
          },
          null,
          2,
        ),
      );
    } catch (error) {
      setResult(error instanceof Error ? error.message : "Backend test failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-stone-100 p-6">
      <div className="mx-auto max-w-md rounded-2xl bg-white p-8 shadow">
        <h1 className="mb-2 text-2xl font-bold text-green-900">
          ReLoop Auth Test
        </h1>

        <p className="mb-6 text-sm text-gray-500">
          Test registration, login and JWT verification.
        </p>

        <div className="space-y-4">
          <input
            className="w-full rounded-lg border p-3"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            className="w-full rounded-lg border p-3"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="w-full rounded-lg border p-3"
            type="password"
            placeholder="Password (minimum 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleRegister}
            disabled={loading}
            className="w-full rounded-lg bg-green-800 p-3 text-white disabled:opacity-50"
          >
            Register
          </button>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full rounded-lg bg-lime-600 p-3 text-white disabled:opacity-50"
          >
            Login
          </button>

          <button
            onClick={testBackend}
            disabled={loading}
            className="w-full rounded-lg bg-gray-900 p-3 text-white disabled:opacity-50"
          >
            Test Protected Backend API
          </button>
        </div>

        {result && (
          <pre className="mt-6 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-100 p-4 text-sm">
            {result}
          </pre>
        )}
      </div>
    </main>
  );
}
