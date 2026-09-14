import { useState } from "react";
import "./Login.css";

function Login({ onLogin, onDemoMode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");

    if (!email.trim() || !password.trim()) {
      setError(
        "Please enter your email and password."
      );
      return;
    }

    const cleanEmail =
      email.trim().toLowerCase();

    /* =====================================================
       ADMIN LOGIN
    ===================================================== */

    if (
      cleanEmail ===
        "admin@campusconnect.com" &&
      password === "Admin@123"
    ) {
      const adminUser = {
        name: "Admin",
        email: "admin@campusconnect.com",
        role: "admin",
        demo: false,
      };

      localStorage.setItem(
        "campusconnect_user",
        JSON.stringify(adminUser)
      );

      onLogin(adminUser);

      return;
    }

    /* =====================================================
       STUDENT LOGIN
    ===================================================== */

    const studentUser = {
      name:
        cleanEmail ===
        "student@demo.com"
          ? "Demo Student"
          : cleanEmail.split("@")[0],

      email: cleanEmail,

      role: "student",

      demo:
        cleanEmail ===
        "student@demo.com",
    };

    localStorage.setItem(
      "campusconnect_user",
      JSON.stringify(studentUser)
    );

    onLogin(studentUser);
  };

  const handleDemoClick = () => {
    setError("");

    onDemoMode();
  };

  return (
    <div className="login-page">

      <div className="login-card">

        {/* =================================================
            LOGO
        ================================================= */}

        <img
          src="/aman.jpg"
          alt="Aman"
          className="login-logo-image"
        />

        {/* =================================================
            TITLE
        ================================================= */}

        <h1>
          CampusConnect
        </h1>

        <p className="login-subtitle">
          Your campus.
          <br />
          One connected experience.
        </p>

        {/* =================================================
            LOGIN FORM
        ================================================= */}

        <form
          onSubmit={handleSubmit}
          className="login-form"
        >

          <label>
            Email
          </label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) =>
              setEmail(
                event.target.value
              )
            }
          />

          <label>
            Password
          </label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) =>
              setPassword(
                event.target.value
              )
            }
          />

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-btn"
          >
            Login
          </button>

        </form>

        {/* =================================================
            DEMO MODE
        ================================================= */}

        <div className="demo-divider">

          <span>
            OR
          </span>

        </div>

        <button
          type="button"
          className="demo-mode-btn"
          onClick={handleDemoClick}
        >
          🎬 Try Demo Mode
        </button>

        <p className="demo-description">
          Launch a pre-filled CampusConnect
          demonstration instantly.
        </p>

        {/* =================================================
            DEMO CREDENTIALS
        ================================================= */}

        <div className="demo-info">

          <div className="demo-info-title">
            Demo Accounts
          </div>

          <div className="demo-account">
            <strong>
              Student
            </strong>

            <span>
              student@demo.com
            </span>

            <span>
              student123
            </span>
          </div>

          <div className="demo-account">
            <strong>
              Admin
            </strong>

            <span>
              admin@campusconnect.com
            </span>

            <span>
              Admin@123
            </span>
          </div>

        </div>

        <p className="login-footer">
          CampusConnect • Hackathon Demo
        </p>

      </div>

    </div>
  );
}

export default Login;