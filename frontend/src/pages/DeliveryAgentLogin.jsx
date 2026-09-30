
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { loginAgent } from "../api/agentApi";

export default function DeliveryAgentLogin() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  // =====================================================
  // LOGIN
  // =====================================================

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert(
        t("enterEmailPassword") ||
          "Please enter email and password."
      );

      return;
    }

    try {
      setLoading(true);

      // loginAgent sends email/password
      // as JSON to the FastAPI backend.

      const agent = await loginAgent(
        email.trim(),
        password
      );

      console.log(
        "DELIVERY AGENT LOGIN:",
        agent
      );

      // =================================================
      // SAVE AGENT DATA
      // =================================================

      localStorage.setItem(
        "agent",
        JSON.stringify(agent)
      );

      // Keep a separate ID for easy access
      localStorage.setItem(
        "agent_id",
        String(
          agent.agent_id ??
            agent.id
        )
      );

      // Also keep the complete object under
      // deliveryAgent for compatibility
      // with other agent components.

      localStorage.setItem(
        "deliveryAgent",
        JSON.stringify(agent)
      );

      // =================================================
      // SUCCESS
      // =================================================

      alert(
        agent.message ||
          t("loginSuccess") ||
          "Login successful."
      );

      navigate("/agent-dashboard");

    } catch (err) {
      console.log(
        "DELIVERY AGENT LOGIN ERROR:",
        err
      );

      alert(
        err?.message ||
          t("loginFailed") ||
          "Login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div
      className="
        min-h-screen
        flex
        justify-center
        items-center
        bg-green-100
        px-4
      "
    >
      <div
        className="
          bg-white
          shadow-xl
          rounded-xl
          p-8
          w-full
          max-w-[420px]
        "
      >

        {/* =================================================
            BACK BUTTON
        ================================================= */}

        <button
          type="button"
          onClick={() => navigate("/")}
          className="
            mb-5
            flex
            items-center
            gap-2
            text-green-700
            hover:text-green-900
            font-semibold
          "
        >
          ← {t("back") || "Back"}
        </button>

        {/* =================================================
            TITLE
        ================================================= */}

        <h2
          className="
            text-3xl
            font-bold
            text-center
            text-green-700
            mb-6
          "
        >
          {t("deliveryAgentLogin") ||
            "Delivery Agent Login"}
        </h2>

        {/* =================================================
            SUBTITLE
        ================================================= */}

        <p
          className="
            text-center
            text-gray-500
            mb-5
          "
        >
          {t("aiDonationSystem") ||
            "AI Donation Management System"}
        </p>

        {/* =================================================
            FORM
        ================================================= */}

        <form
          onSubmit={handleLogin}
          className="space-y-5"
        >

          {/* =================================================
              EMAIL
          ================================================= */}

          <div>
            <label
              className="
                block
                font-semibold
                text-gray-700
              "
            >
              {t("email") || "Email"}
            </label>

            <input
              type="email"
              className="
                w-full
                border
                border-gray-300
                rounded-lg
                p-3
                mt-2
                outline-none
                focus:ring-2
                focus:ring-green-500
              "
              placeholder={
                t("email") || "Email"
              }
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              autoComplete="email"
              disabled={loading}
            />
          </div>

          {/* =================================================
              PASSWORD
          ================================================= */}

          <div>
            <label
              className="
                block
                font-semibold
                text-gray-700
              "
            >
              {t("password") ||
                "Password"}
            </label>

            <input
              type="password"
              className="
                w-full
                border
                border-gray-300
                rounded-lg
                p-3
                mt-2
                outline-none
                focus:ring-2
                focus:ring-green-500
              "
              placeholder={
                t("password") ||
                "Password"
              }
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              autoComplete="current-password"
              disabled={loading}
            />
          </div>

          {/* =================================================
              LOGIN BUTTON
          ================================================= */}

          <button
            type="submit"
            disabled={loading}
            className="
              w-full
              bg-green-700
              hover:bg-green-800
              disabled:bg-green-300
              disabled:cursor-not-allowed
              text-white
              p-3
              rounded-lg
              font-bold
              transition
            "
          >
            {loading
              ? t("loggingIn") ||
                "Logging in..."
              : t("login") ||
                "Login"}
          </button>

        </form>
      </div>
    </div>
  );
}

