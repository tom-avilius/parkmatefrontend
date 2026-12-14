import { useState, type FormEvent } from "react";
import "./login.css";

export type UserRole = "Customer" | "Parking Owner";

export interface LoggedInUser {
  role: UserRole;
  email: string;
  fullName?: string;
}

interface LoginViewProps {
  onLogin: (nextUser: LoggedInUser) => void;
  onBackHome?: () => void;
}

export default function LoginView({ onLogin, onBackHome }: LoginViewProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [role, setRole] = useState<UserRole>("Customer");

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmedName = fullName.trim();

    onLogin({
      role,
      email: email.trim() || "driver@parkmate.app",
      fullName: mode === "signup" && trimmedName ? trimmedName : undefined,
    });
  };

  return (
    <section className="pm-auth" aria-labelledby="login-heading">
      <div className="pm-auth__card">
        <div className="pm-auth__top">
          <div className="pm-auth__pill">
            <span className="pm-auth__dot" aria-hidden="true" />
            <span>ParkMate Account Access</span>
          </div>

          <div className="pm-auth__mode-switch">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`pm-auth__mode-btn ${mode === "login" ? "pm-auth__mode-btn--active" : ""
                }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`pm-auth__mode-btn ${mode === "signup" ? "pm-auth__mode-btn--active" : ""
                }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        <h1 id="login-heading" className="pm-auth__title">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="pm-auth__subtitle">
          {mode === "login"
            ? "Sign in to manage bookings, extensions, and parking spaces."
            : "Register as a driver or parking owner to get started."}
        </p>

        <form onSubmit={handleSubmit} className="pm-auth__form">
          <div className="pm-auth__field">
            <span className="pm-auth__label">Account Role</span>
            <div className="pm-auth__role-grid">
              {(["Customer", "Parking Owner"] as const).map((item) => {
                const active = role === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRole(item)}
                    className={`pm-auth__role-btn ${active ? "pm-auth__role-btn--active" : ""
                      }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {mode === "signup" && (
            <label className="pm-auth__field">
              <span className="pm-auth__label">Full Name</span>
              <input
                type="text"
                required
                placeholder="Your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="pm-auth__input"
              />
            </label>
          )}

          <label className="pm-auth__field">
            <span className="pm-auth__label">Email</span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pm-auth__input"
            />
          </label>

          <label className="pm-auth__field">
            <span className="pm-auth__label">Password</span>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pm-auth__input"
            />
          </label>

          <div className="pm-auth__actions">
            <button type="submit" className="pm-auth__submit">
              {mode === "login" ? "Login" : "Sign Up"}
            </button>

            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="pm-auth__secondary"
              >
                Back
              </button>
            )}
          </div>
        </form>

        <p className="pm-auth__switch-copy">
          {mode === "login" ? (
            <>
              New to ParkMate?{" "}
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="pm-auth__inline-link"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="pm-auth__inline-link"
              >
                Login
              </button>
            </>
          )}
        </p>
      </div>
    </section>
  );
}
