
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { getAllAgents } from "../api/agentApi";

export default function PickupScheduler({
  donationId,
  refresh,
}) {
  const { t } = useTranslation();

  // =====================================================
  // STATE
  // =====================================================

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");

  const [message, setMessage] = useState("");
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [scheduling, setScheduling] = useState(false);

  // =====================================================
  // LOAD DELIVERY AGENTS
  // =====================================================

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      setLoadingAgents(true);

      const data = await getAllAgents();

      // -------------------------------------------------
      // Only show available agents
      // -------------------------------------------------

      const availableAgents = Array.isArray(data)
        ? data.filter(
            (agent) =>
              agent.is_available !== false
          )
        : [];

      setAgents(availableAgents);
    } catch (error) {
      console.log(
        "LOAD DELIVERY AGENTS ERROR:",
        error
      );

      setMessage(
        t("serverError") ||
          "Unable to load delivery agents."
      );
    } finally {
      setLoadingAgents(false);
    }
  };

  // =====================================================
  // SCHEDULE PICKUP
  // =====================================================

  const schedulePickup = async () => {
    // ---------------------------------------------------
    // Prevent double click
    // ---------------------------------------------------

    if (scheduling) {
      return;
    }

    // ---------------------------------------------------
    // Validation
    // ---------------------------------------------------

    if (!date || !time || !selectedAgent) {
      alert(
        t("selectDateTimeAgent") ||
          "Please select pickup date, time and delivery agent."
      );

      return;
    }

    try {
      setScheduling(true);
      setMessage("");

      // -------------------------------------------------
      // BACKEND ENDPOINT
      //
      // PUT /donation/schedule/{donation_id}
      //
      // Query:
      // pickup_date
      // pickup_time
      // delivery_agent_id
      // -------------------------------------------------

      const response = await fetch(
        `http://127.0.0.1:8000/donation/schedule/${donationId}?pickup_date=${encodeURIComponent(
          date
        )}&pickup_time=${encodeURIComponent(
          time
        )}&delivery_agent_id=${encodeURIComponent(
          selectedAgent
        )}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      console.log(
        "SCHEDULE PICKUP RESPONSE:",
        data
      );

      // -------------------------------------------------
      // ERROR
      // -------------------------------------------------

      if (!response.ok) {
        setMessage(
          data.detail ||
            t("pickupScheduleFailed") ||
            "Unable to schedule pickup."
        );

        return;
      }

      // -------------------------------------------------
      // SUCCESS
      // -------------------------------------------------

      setMessage(
        t("pickupScheduledSuccess") ||
          "Pickup scheduled successfully."
      );

      // -------------------------------------------------
      // RESET FORM
      // -------------------------------------------------

      setDate("");
      setTime("");
      setSelectedAgent("");

      // -------------------------------------------------
      // REFRESH DONATIONS
      // -------------------------------------------------

      if (refresh) {
        await refresh();
      }
    } catch (error) {
      console.log(
        "SCHEDULE PICKUP ERROR:",
        error
      );

      setMessage(
        t("serverError") ||
          "Server error. Please try again."
      );
    } finally {
      setScheduling(false);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div
      className="
        bg-blue-50
        rounded-xl
        border
        p-6
        mt-6
      "
    >
      {/* =================================================
          TITLE
      ================================================= */}

      <h2
        className="
          text-2xl
          font-bold
          text-blue-700
          mb-5
        "
      >
        {t("schedulePickup")}
      </h2>

      {/* =================================================
          DONATION ID
      ================================================= */}

      <div
        className="
          bg-white
          border
          rounded-lg
          p-3
          mb-5
        "
      >
        <p className="text-sm text-gray-500">
          Donation ID
        </p>

        <p className="font-bold text-blue-700">
          #{donationId}
        </p>
      </div>

      <div className="grid gap-4">

        {/* =================================================
            PICKUP DATE
        ================================================= */}

        <div>
          <label
            className="
              block
              font-semibold
              mb-2
            "
          >
            {t("pickupDate")}
          </label>

          <input
            type="date"
            value={date}
            min={
              new Date()
                .toISOString()
                .split("T")[0]
            }
            onChange={(e) =>
              setDate(e.target.value)
            }
            className="
              border
              rounded-lg
              p-3
              w-full
              bg-white
            "
          />
        </div>

        {/* =================================================
            PICKUP TIME
        ================================================= */}

        <div>
          <label
            className="
              block
              font-semibold
              mb-2
            "
          >
            {t("pickupTime")}
          </label>

          <input
            type="time"
            value={time}
            onChange={(e) =>
              setTime(e.target.value)
            }
            className="
              border
              rounded-lg
              p-3
              w-full
              bg-white
            "
          />
        </div>

        {/* =================================================
            DELIVERY AGENT
        ================================================= */}

        <div>
          <label
            className="
              block
              font-semibold
              mb-2
            "
          >
            {t("deliveryAgent")}
          </label>

          {loadingAgents ? (
            <p className="text-gray-500">
              Loading delivery agents...
            </p>
          ) : agents.length === 0 ? (
            <div
              className="
                bg-yellow-50
                border
                border-yellow-300
                rounded-lg
                p-3
                text-yellow-800
              "
            >
              No delivery agents are currently
              available.
            </div>
          ) : (
            <select
              value={selectedAgent}
              onChange={(e) =>
                setSelectedAgent(e.target.value)
              }
              className="
                border
                rounded-lg
                p-3
                w-full
                bg-white
              "
            >
              <option value="">
                {t("selectDeliveryAgent")}
              </option>

              {agents.map((agent) => (
                <option
                  key={agent.id}
                  value={agent.id}
                >
                  {agent.full_name}
                  {agent.phone
                    ? ` - ${agent.phone}`
                    : ""}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* =================================================
            SELECTED AGENT PREVIEW
        ================================================= */}

        {selectedAgent && (
          <div
            className="
              bg-white
              border
              border-blue-200
              rounded-lg
              p-4
            "
          >
            {(() => {
              const agent = agents.find(
                (item) =>
                  String(item.id) ===
                  String(selectedAgent)
              );

              if (!agent) return null;

              return (
                <>
                  <p
                    className="
                      font-bold
                      text-blue-700
                      mb-2
                    "
                  >
                    🚚 Selected Delivery Agent
                  </p>

                  <p className="text-sm">
                    <b>Name:</b>{" "}
                    {agent.full_name || "N/A"}
                  </p>

                  <p className="text-sm">
                    <b>Phone:</b>{" "}
                    {agent.phone || "N/A"}
                  </p>

                  <p className="text-sm">
                    <b>Email:</b>{" "}
                    {agent.email || "N/A"}
                  </p>
                </>
              );
            })()}
          </div>
        )}

        {/* =================================================
            CONFIRM BUTTON
        ================================================= */}

        <button
          onClick={schedulePickup}
          disabled={
            scheduling ||
            loadingAgents ||
            agents.length === 0
          }
          className="
            bg-blue-600
            hover:bg-blue-700
            disabled:bg-gray-400
            disabled:cursor-not-allowed
            text-white
            rounded-lg
            p-3
            font-semibold
          "
        >
          {scheduling
            ? "Scheduling..."
            : t("confirmPickup")}
        </button>
      </div>

      {/* =================================================
          RESULT MESSAGE
      ================================================= */}

      {message && (
        <p
          className="
            mt-4
            font-semibold
            text-green-700
          "
        >
          {message}
        </p>
      )}
    </div>
  );
}

