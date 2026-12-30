
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LockKeyhole, UserRound, ArrowRight } from "lucide-react";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(username, password);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Invalid username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        <div className="text-center mb-10">
          <h1 className="text-4xl font-serif italic text-white">
            PharmaTrack
          </h1>
          <p className="text-sm text-silver/50 mt-3">
            MEDICINE MANAGEMENT SYSTEM
          </p>
        </div>

        <div className="glass rounded-2xl p-8">

          <div className="mb-8">
            <h2 className="text-2xl text-white font-medium">
              Welcome back
            </h2>
            <p className="text-sm text-silver/50 mt-2">
              Sign in to access your dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="text-xs text-silver/70 block mb-2">
                USERNAME
              </label>

              <div className="flex items-center border border-white/10 rounded-xl px-4">
                <UserRound size={18} className="text-silver/40" />

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full bg-transparent p-4 text-white outline-none text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-silver/70 block mb-2">
                PASSWORD
              </label>

              <div className="flex items-center border border-white/10 rounded-xl px-4">
                <LockKeyhole size={18} className="text-silver/40" />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent p-4 text-white outline-none text-sm"
                  required
                />
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full silver-btn rounded-xl py-4 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={17} />}
            </button>

          </form>
        </div>

        <p className="text-center text-xs text-silver/30 mt-8">
          PharmaTrack · Secure Inventory Management
        </p>

      </div>
    </div>
  );
}

export default Login;
