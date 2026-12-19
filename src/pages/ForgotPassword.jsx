import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Pill, Mail, Lock } from "lucide-react";
import "../styles/auth.css";

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [shownCode, setShownCode] = useState("");

  const users = JSON.parse(localStorage.getItem("users") || "[]");

  const handleSendCode = (e) => {
    e.preventDefault();

    const cleanEmail = email.trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      alert("No account found with this email. Please register first.");
      return;
    }

    const newCode = String(Math.floor(100000 + Math.random() * 900000));

    localStorage.setItem(
      "resetCode",
      JSON.stringify({
        email: user.email,
        code: newCode,
        expires: Date.now() + 15 * 60 * 1000,
      })
    );

    setShownCode(newCode);
    setStep(2);
  };

  const handleReset = (e) => {
    e.preventDefault();

    const saved = JSON.parse(localStorage.getItem("resetCode"));

    if (!saved || saved.code !== code.trim() || Date.now() > saved.expires) {
      alert("Invalid or expired code.");
      return;
    }

    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    const updatedUsers = users.map((u) =>
      u.email === saved.email ? { ...u, password: newPassword } : u
    );

    localStorage.setItem("users", JSON.stringify(updatedUsers));
    localStorage.removeItem("resetCode");

    alert("Password changed. Please login.");
    navigate("/login");
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-brand">
          <Pill size={30} />
          <h2>MediTrack</h2>
        </div>

        <h1>Forgot Password</h1>

        {step === 1 && (
          <form onSubmit={handleSendCode}>
            <p>Enter your registered email to get a reset code.</p>

            <label>Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={18} />
              <input
                type="email"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="auth-submit-button">
              Get Reset Code
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleReset}>
            <p>
              Your reset code is: <strong>{shownCode}</strong>
            </p>

            <label>Reset Code</label>
            <div className="auth-input-wrapper">
              <Lock size={18} />
              <input
                placeholder="6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>

            <label>New Password</label>
            <div className="auth-input-wrapper">
              <Lock size={18} />
              <input
                type="password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="auth-submit-button">
              Reset Password
            </button>
          </form>
        )}

        <p className="auth-switch">
          Remember your password? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;