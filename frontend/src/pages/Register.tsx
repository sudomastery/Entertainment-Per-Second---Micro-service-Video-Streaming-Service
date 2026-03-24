import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";

export default function Register() {
  const { register } = useAuth();

  const [form, setForm] = useState({
    email: "",
    username: "",
    password: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await register({
        email: form.email,
        username: form.username,
        password: form.password,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="w-full max-w-sm bg-surface-elevated rounded-2xl p-8 border border-white/[0.08]">
        <h1 className="text-2xl font-bold text-white mb-6 text-center">Create account</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {(
            [
              { name: "email", label: "Email", type: "email", autoComplete: "email" },
              { name: "username", label: "Username", type: "text", autoComplete: "username" },
              { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
              { name: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" },
            ] as const
          ).map(({ name, label, type, autoComplete }) => (
            <label key={name} className="flex flex-col gap-1.5">
              <span className="text-xs text-white/50 font-medium">{label}</span>
              <input
                name={name}
                type={type}
                value={form[name]}
                onChange={handleChange}
                required
                autoComplete={autoComplete}
                className="bg-surface border border-white/[0.12] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-blue-500"
              />
            </label>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 bg-brand-red hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition"
          >
            {loading ? "Creating account…" : "Sign up"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-white/50">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-400 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
