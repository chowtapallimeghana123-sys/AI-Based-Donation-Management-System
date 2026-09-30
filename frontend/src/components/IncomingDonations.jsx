import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import Notifications from "./Notifications";
import PickupScheduler from "./PickupScheduler";

import {
  CheckCircle,
  Search,
  Package,
  Calendar,
  Trash2,
} from "lucide-react";

// =====================================================
// BACKEND URL
// =====================================================

const API_URL = "http://127.0.0.1:8000";

export default function IncomingDonations() {
  const { t } = useTranslation();

  // =====================================================
  // STATE
  // =====================================================

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [matchResult, setMatchResult] = useState(null);
  const [selectedDonation, setSelectedDonation] =
    useState(null);

  const [checklist, setChecklist] = useState(null);

  const [acceptingId, setAcceptingId] =
    useState(null);

  const [acknowledgingId, setAcknowledgingId] =
    useState(null);

  // =====================================================
  // NGO
  // =====================================================

  const ngo = JSON.parse(
    localStorage.getItem("ngo") || "null"
  );

  const ngoId =
    ngo?.ngo_id ??
    ngo?.id;

  // =====================================================
  // STATUS STAGES
  // =====================================================

  const stages = [
    {
      key: "Submitted",
      label: "submitted",
    },
    {
      key: "Matched",
      label: "matched",
    },
    {
      key: "Packaging Notified",
      label: "packagingNotified",
    },
    {
      key: "Pickup Scheduled",
      label: "pickupScheduled",
    },
    {
      key: "Collected",
      label: "collected",
    },
    {
      key: "Delivered",
      label: "delivered",
    },
    {
      key: "Acknowledged",
      label: "acknowledged",
    },
  ];

  // =====================================================
  // NORMALIZE STATUS
  //
  // This is important because backend may return:
  //
  // Delivered
  // delivered
  // DELIVERED
  // " Delivered "
  //
  // =====================================================

  const normalizeStatus = (status) => {
    return String(status || "")
      .trim()
      .toLowerCase();
  };

  // =====================================================
  // LOAD DONATIONS
  // =====================================================

  const fetchDonations = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/donation/all`
      );

      const data = await response.json();

      console.log(
        "DONATION ALL RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(
          data.detail ||
            "Failed to load donations"
        );
      }

      setDonations(
        Array.isArray(data)
          ? data
          : []
      );
    } catch (error) {
      console.log(
        "LOAD DONATIONS ERROR:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    fetchDonations();
  }, []);

  // =====================================================
  // DELETE DONATION
  // =====================================================

  const deleteDonation = async (id) => {
    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this donation?"
      );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/donation/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.detail ||
            "Unable to delete donation"
        );

        return;
      }

      setDonations((previous) =>
        previous.filter(
          (donation) =>
            donation.id !== id
        )
      );
    } catch (error) {
      console.log(
        "DELETE DONATION ERROR:",
        error
      );

      alert(
        "Unable to delete donation."
      );
    }
  };

  // =====================================================
  // AI MATCH
  // =====================================================

  const findMatch = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/match/${id}`
      );

      const data = await response.json();

      console.log(
        "AI MATCH RESPONSE:",
        data
      );

      if (!response.ok) {
        alert(
          data.detail ||
            "Unable to find matching NGOs"
        );

        return;
      }

      setMatchResult(data);
    } catch (error) {
      console.log(
        "AI MATCH ERROR:",
        error
      );

      alert(
        "Unable to connect to matching service."
      );
    }
  };

  // =====================================================
  // ACCEPT / SELECT NGO
  // =====================================================

  const acceptDonation = async (id) => {
    if (acceptingId === id) {
      return;
    }

    const donation = donations.find(
      (item) => item.id === id
    );

    if (!donation) {
      alert("Donation not found.");
      return;
    }

    const status =
      normalizeStatus(
        donation.status
      );

    // ---------------------------------------------------
    // CANCELLED
    // ---------------------------------------------------

    if (status === "cancelled") {
      alert(
        "This donation has already been cancelled."
      );

      return;
    }

    // ---------------------------------------------------
    // ALREADY MATCHED
    // ---------------------------------------------------

    if (
      [
        "matched",
        "packaging notified",
        "pickup scheduled",
        "collected",
        "delivered",
        "acknowledged",
      ].includes(status)
    ) {
      alert(
        "This donation has already been selected."
      );

      return;
    }

    // ---------------------------------------------------
    // NGO CHECK
    // ---------------------------------------------------

    if (!ngoId) {
      alert(
        "NGO information not found. Please login again."
      );

      return;
    }

    try {
      setAcceptingId(id);

      const response = await fetch(
        `${API_URL}/donation/${id}/accept?ngo_id=${encodeURIComponent(
          ngoId
        )}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
        }
      );

      const data = await response.json();

      console.log(
        "ACCEPT DONATION RESPONSE:",
        data
      );

      if (!response.ok) {
        alert(
          data.detail ||
            "Unable to accept donation"
        );

        return;
      }

      alert(
        `Donation #${
          data.donation_id ??
          donation.donation_number ??
          donation.id
        } has been successfully matched with ${
          data.ngo_name ||
          "the NGO"
        }.\n\nPlease schedule pickup next.`
      );

      await fetchDonations();
    } catch (error) {
      console.log(
        "ACCEPT DONATION ERROR:",
        error
      );

      alert(
        error?.message ||
          "Failed to select donation."
      );
    } finally {
      setAcceptingId(null);
    }
  };

  // =====================================================
  // MARK PACKAGING NOTIFIED
  // =====================================================

  const notifyPackaging = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/donation/${id}/packaging`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      console.log(
        "PACKAGING RESPONSE:",
        data
      );

      if (!response.ok) {
        alert(
          data.detail ||
            "Unable to send packaging notification."
        );

        return;
      }

      alert(
        t("packagingNotificationSent") ||
          "Packaging notification sent successfully."
      );

      await fetchDonations();
    } catch (error) {
      console.log(
        "PACKAGING NOTIFICATION ERROR:",
        error
      );

      alert(
        "Unable to send packaging notification."
      );
    }
  };

  // =====================================================
  // MARK COLLECTED
  // =====================================================

  const markCollected = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/donation/${id}/collect`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      console.log(
        "COLLECT RESPONSE:",
        data
      );

      if (!response.ok) {
        alert(
          data.detail ||
            "Unable to mark donation as collected"
        );

        return;
      }

      alert(
        t(
          "donationCollectedSuccess"
        ) ||
          "Donation collected successfully."
      );

      await fetchDonations();
    } catch (error) {
      console.log(
        "COLLECT DONATION ERROR:",
        error
      );

      alert(
        "Unable to collect donation."
      );
    }
  };

  // =====================================================
  // MARK DELIVERED
  // =====================================================

  const markDelivered = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/donation/${id}/deliver`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      console.log(
        "DELIVER RESPONSE:",
        data
      );

      if (!response.ok) {
        alert(
          data.detail ||
            "Unable to mark donation as delivered"
        );

        return;
      }

      alert(
        t(
          "donationDeliveredSuccess"
        ) ||
          "Donation delivered successfully."
      );

      await fetchDonations();
    } catch (error) {
      console.log(
        "DELIVER DONATION ERROR:",
        error
      );

      alert(
        "Unable to deliver donation."
      );
    }
  };

  // =====================================================
  // ACKNOWLEDGE DONATION
  //
  // Backend:
  //
  // PUT /donation/{donation_id}/acknowledge
  //
  // =====================================================

  const acknowledgeDonation = async (id) => {
    if (acknowledgingId === id) {
      return;
    }

    try {
      setAcknowledgingId(id);

      console.log(
        "ACKNOWLEDGING DONATION:",
        id
      );

      const response = await fetch(
        `${API_URL}/donation/${id}/acknowledge`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
        }
      );

      const data = await response.json();

      console.log(
        "ACKNOWLEDGE RESPONSE:",
        data
      );

      if (!response.ok) {
        alert(
          data.detail ||
            "Unable to acknowledge donation"
        );

        return;
      }

      alert(
        t("donationCompleted") ||
          "Donation acknowledged successfully."
      );

      // Refresh from backend
      await fetchDonations();
    } catch (error) {
      console.log(
        "ACKNOWLEDGE DONATION ERROR:",
        error
      );

      alert(
        error?.message ||
          "Unable to acknowledge donation."
      );
    } finally {
      setAcknowledgingId(null);
    }
  };

  // =====================================================
  // PACKAGING CHECKLIST
  // =====================================================

  const getChecklist = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/donation/packaging/${id}`
      );

      const data = await response.json();

      console.log(
        "PACKAGING CHECKLIST:",
        data
      );

      if (!response.ok) {
        alert(
          data.detail ||
            "Unable to load packaging checklist"
        );

        return;
      }

      setChecklist(data);
    } catch (error) {
      console.log(
        "PACKAGING CHECKLIST ERROR:",
        error
      );

      alert(
        "Unable to load packaging checklist."
      );
    }
  };

  // =====================================================
  // CLOSE CHECKLIST
  // =====================================================

  const closeChecklist = () => {
    setChecklist(null);
  };

  // =====================================================
  // CLOSE AI MATCH
  // =====================================================

  const closeMatch = () => {
    setMatchResult(null);
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div
      className="
        bg-white
        shadow
        rounded-xl
        p-6
        mt-8
      "
    >
      {/* =================================================
          TITLE
      ================================================= */}

      <h2
        className="
          text-2xl
          font-bold
          text-green-700
          mb-6
        "
      >
        {t("incomingDonations")}
      </h2>

      {/* =================================================
          DONATIONS
      ================================================= */}

      {loading ? (
        <p className="text-gray-500">
          {t("loadingDonations")}
        </p>
      ) : donations.length === 0 ? (
        <p className="text-gray-500">
          {t("noDonationsAvailable")}
        </p>
      ) : (
        <div
          className="
            grid
            md:grid-cols-2
            gap-6
          "
        >
          {donations.map((d) => {
            const normalizedStatus =
              normalizeStatus(
                d.status
              );

            const currentIndex =
              stages.findIndex(
                (stage) =>
                  normalizeStatus(
                    stage.key
                  ) ===
                  normalizedStatus
              );

            const isCancelled =
              normalizedStatus ===
              "cancelled";

            const isDelivered =
              normalizedStatus ===
              "delivered";

            const isAcknowledged =
              normalizedStatus ===
              "acknowledged";

            return (
              <div
                key={d.id}
                className={`
                  relative
                  border
                  rounded-xl
                  p-5
                  shadow
                  ${
                    isCancelled
                      ? "border-red-300 bg-red-50"
                      : "bg-white"
                  }
                `}
              >
                {/* =================================================
                    DELETE
                ================================================= */}

                <button
                  onClick={() =>
                    deleteDonation(
                      d.id
                    )
                  }
                  className="
                    absolute
                    top-3
                    right-3
                    text-red-600
                    hover:text-red-800
                  "
                  title="Delete Donation"
                >
                  <Trash2 size={22} />
                </button>

                {/* =================================================
                    ITEM
                ================================================= */}

                <h3
                  className="
                    text-xl
                    font-bold
                    text-green-700
                    pr-8
                  "
                >
                  {d.item_name}
                </h3>

                {/* =================================================
                    DONATION ID
                ================================================= */}

                <p
                  className="
                    mt-1
                    text-sm
                    text-gray-500
                  "
                >
                  <b>Donation ID:</b>{" "}
                  #
                  {d.donation_number ??
                    d.donation_id ??
                    d.id}
                </p>

                {/* =================================================
                    QUANTITY
                ================================================= */}

                <p className="mt-3">
                  <b>
                    {t("quantity")}:
                  </b>{" "}
                  {d.quantity}
                </p>

                {/* =================================================
                    CONDITION
                ================================================= */}

                <p>
                  <b>
                    {t("condition")}:
                  </b>{" "}
                  {d.condition}
                </p>

                {/* =================================================
                    DONOR
                ================================================= */}

                <p>
                  <b>Donor ID:</b>{" "}
                  {d.donor_id}
                </p>

                {/* =================================================
                    STATUS
                ================================================= */}

                <p>
                  <b>{t("status")}:</b>{" "}
                  <span
                    className={`
                      font-bold
                      ${
                        isCancelled
                          ? "text-red-700"
                          : isAcknowledged
                          ? "text-green-700"
                          : "text-blue-700"
                      }
                    `}
                  >
                    {isCancelled
                      ? "Cancelled"
                      : isAcknowledged
                      ? "Acknowledged"
                      : t(
                          stages.find(
                            (item) =>
                              normalizeStatus(
                                item.key
                              ) ===
                              normalizedStatus
                          )?.label ||
                            d.status
                        )}
                  </span>
                </p>

                {/* =================================================
                    CANCELLATION INFORMATION
                ================================================= */}

                {isCancelled && (
                  <div
                    className="
                      mt-3
                      bg-red-100
                      border
                      border-red-300
                      rounded-lg
                      p-3
                    "
                  >
                    <p
                      className="
                        font-bold
                        text-red-700
                      "
                    >
                      Donation Cancelled
                    </p>

                    {d.cancellation_reason && (
                      <p
                        className="
                          text-sm
                          mt-1
                          text-red-800
                        "
                      >
                        <b>Reason:</b>{" "}
                        {
                          d.cancellation_reason
                        }
                      </p>
                    )}

                    {d.cancelled_at && (
                      <p
                        className="
                          text-sm
                          text-red-800
                        "
                      >
                        <b>
                          Cancelled At:
                        </b>{" "}
                        {
                          d.cancelled_at
                        }
                      </p>
                    )}
                  </div>
                )}

                {/* =================================================
                    ACCEPTED NGO
                ================================================= */}

                {d.accepted_ngo_name && (
                  <p
                    className="
                      mt-2
                      text-green-700
                    "
                  >
                    <b>
                      {t(
                        "acceptedNGO"
                      )}
                      :
                    </b>{" "}
                    {
                      d.accepted_ngo_name
                    }
                  </p>
                )}

                {/* =================================================
                    DELIVERY AGENT
                ================================================= */}

                {d.delivery_agent_id && (
                  <div
                    className="
                      mt-3
                      bg-blue-50
                      border
                      border-blue-200
                      rounded-lg
                      p-3
                    "
                  >
                    <p
                      className="
                        font-bold
                        text-blue-700
                      "
                    >
                      🚚 Delivery Agent
                    </p>

                    <p className="text-sm mt-1">
                      <b>Name:</b>{" "}
                      {d.delivery_agent_name ||
                        "N/A"}
                    </p>

                    <p className="text-sm">
                      <b>Phone:</b>{" "}
                      {d.delivery_agent_phone ||
                        "N/A"}
                    </p>

                    <p className="text-sm">
                      <b>Email:</b>{" "}
                      {d.delivery_agent_email ||
                        "N/A"}
                    </p>
                  </div>
                )}

                {/* =================================================
                    PICKUP
                ================================================= */}

                {d.pickup_date && (
                  <div
                    className="
                      mt-3
                      bg-purple-50
                      border
                      border-purple-200
                      rounded-lg
                      p-3
                    "
                  >
                    <p
                      className="
                        font-bold
                        text-purple-700
                      "
                    >
                      📅 Pickup Scheduled
                    </p>

                    <p
                      className="
                        text-sm
                        mt-1
                      "
                    >
                      <b>Date:</b>{" "}
                      {d.pickup_date}
                    </p>

                    <p className="text-sm">
                      <b>Time:</b>{" "}
                      {d.pickup_time ||
                        "N/A"}
                    </p>
                  </div>
                )}

                {/* =================================================
                    STATUS TRACKER
                ================================================= */}

                {!isCancelled && (
                  <div className="mt-5">
                    <h4
                      className="
                        font-semibold
                        mb-2
                      "
                    >
                      {t(
                        "donationProgress"
                      )}
                    </h4>

                    {stages.map(
                      (
                        stage,
                        index
                      ) => {
                        const completed =
                          currentIndex >=
                          index;

                        return (
                          <div
                            key={
                              stage.key
                            }
                            className={
                              completed
                                ? "text-green-600 font-semibold text-sm"
                                : "text-gray-400 text-sm"
                            }
                          >
                            {completed
                              ? "✔"
                              : "○"}{" "}
                            {t(
                              stage.label
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                )}

                {/* =================================================
                    ACTION BUTTONS
                ================================================= */}

                {!isCancelled && (
                  <div
                    className="
                      flex
                      flex-wrap
                      gap-2
                      mt-5
                    "
                  >
                    {/* =============================================
                        AI MATCH
                    ============================================= */}

                    {!isAcknowledged && (
                      <button
                        onClick={() =>
                          findMatch(
                            d.id
                          )
                        }
                        className="
                          bg-green-600
                          hover:bg-green-700
                          text-white
                          px-4
                          py-2
                          rounded-lg
                          flex
                          items-center
                          gap-2
                        "
                      >
                        <Search
                          size={16}
                        />

                        {t(
                          "aiMatch"
                        )}
                      </button>
                    )}

                    {/* =============================================
                        ACCEPT / SELECT NGO
                    ============================================= */}

                    {normalizedStatus ===
                      "submitted" && (
                      <button
                        onClick={() =>
                          acceptDonation(
                            d.id
                          )
                        }
                        disabled={
                          acceptingId ===
                          d.id
                        }
                        className="
                          bg-blue-600
                          hover:bg-blue-700
                          disabled:bg-gray-400
                          disabled:cursor-not-allowed
                          text-white
                          px-4
                          py-2
                          rounded-lg
                          flex
                          items-center
                          gap-2
                        "
                      >
                        <CheckCircle
                          size={16}
                        />

                        {acceptingId ===
                        d.id
                          ? "Accepting..."
                          : t(
                              "accept"
                            )}
                      </button>
                    )}

                    {/* =============================================
                        PACKAGING
                    ============================================= */}

                    {(
                      normalizedStatus ===
                        "matched" ||
                      normalizedStatus ===
                        "packaging notified"
                    ) && (
                      <>
                        {normalizedStatus ===
                          "matched" && (
                          <button
                            onClick={() =>
                              notifyPackaging(
                                d.id
                              )
                            }
                            className="
                              bg-orange-600
                              hover:bg-orange-700
                              text-white
                              px-4
                              py-2
                              rounded-lg
                              flex
                              items-center
                              gap-2
                            "
                          >
                            <Package
                              size={16}
                            />

                            {t(
                              "notifyPackaging"
                            ) ||
                              "Notify Packaging"}
                          </button>
                        )}

                        <button
                          onClick={() =>
                            getChecklist(
                              d.id
                            )
                          }
                          className="
                            bg-orange-500
                            hover:bg-orange-600
                            text-white
                            px-4
                            py-2
                            rounded-lg
                            flex
                            items-center
                            gap-2
                          "
                        >
                          <Package
                            size={16}
                          />

                          {t(
                            "packaging"
                          )}
                        </button>
                      </>
                    )}

                    {/* =============================================
                        PICKUP - MATCHED
                    ============================================= */}

                    {normalizedStatus ===
                      "matched" && (
                      <button
                        onClick={() =>
                          setSelectedDonation(
                            d
                          )
                        }
                        className="
                          bg-purple-600
                          hover:bg-purple-700
                          text-white
                          px-4
                          py-2
                          rounded-lg
                          flex
                          items-center
                          gap-2
                        "
                      >
                        <Calendar
                          size={16}
                        />

                        {t("pickup")}
                      </button>
                    )}

                    {/* =============================================
                        PICKUP - PACKAGING NOTIFIED
                    ============================================= */}

                    {normalizedStatus ===
                      "packaging notified" && (
                      <button
                        onClick={() =>
                          setSelectedDonation(
                            d
                          )
                        }
                        className="
                          bg-purple-600
                          hover:bg-purple-700
                          text-white
                          px-4
                          py-2
                          rounded-lg
                          flex
                          items-center
                          gap-2
                        "
                      >
                        <Calendar
                          size={16}
                        />

                        {t("pickup")}
                      </button>
                    )}

                    {/* =============================================
                        COLLECT
                    ============================================= */}

                    {normalizedStatus ===
                      "pickup scheduled" && (
                      <button
                        onClick={() =>
                          markCollected(
                            d.id
                          )
                        }
                        className="
                          bg-yellow-600
                          hover:bg-yellow-700
                          text-white
                          px-4
                          py-2
                          rounded-lg
                        "
                      >
                        📦{" "}
                        {t(
                          "markCollected"
                        )}
                      </button>
                    )}

                    {/* =============================================
                        DELIVER
                    ============================================= */}

                    {normalizedStatus ===
                      "collected" && (
                      <button
                        onClick={() =>
                          markDelivered(
                            d.id
                          )
                        }
                        className="
                          bg-indigo-600
                          hover:bg-indigo-700
                          text-white
                          px-4
                          py-2
                          rounded-lg
                        "
                      >
                        🚚{" "}
                        {t(
                          "markDelivered"
                        )}
                      </button>
                    )}

                    {/* =============================================
                        ACKNOWLEDGE
                        
                        IMPORTANT:
                        We use normalizedStatus here.
                        
                        Therefore all of these work:
                        
                        Delivered
                        delivered
                        DELIVERED
                        " Delivered "
                    ============================================= */}

                    {isDelivered && (
                      <button
                        onClick={() =>
                          acknowledgeDonation(
                            d.id
                          )
                        }
                        disabled={
                          acknowledgingId ===
                          d.id
                        }
                        className="
                          bg-green-700
                          hover:bg-green-800
                          disabled:bg-gray-400
                          disabled:cursor-not-allowed
                          text-white
                          px-4
                          py-2
                          rounded-lg
                          font-semibold
                          flex
                          items-center
                          gap-2
                        "
                      >
                        {acknowledgingId ===
                        d.id
                          ? "Acknowledging..."
                          : "✅ " +
                            (t(
                              "acknowledge"
                            ) ||
                              "Acknowledge")}
                      </button>
                    )}

                    {/* =============================================
                        ALREADY ACKNOWLEDGED
                    ============================================= */}

                    {isAcknowledged && (
                      <div
                        className="
                          bg-green-100
                          border
                          border-green-300
                          text-green-800
                          px-4
                          py-2
                          rounded-lg
                          font-semibold
                          flex
                          items-center
                          gap-2
                        "
                      >
                        ✅{" "}
                        {t(
                          "acknowledged"
                        ) ||
                          "Acknowledged"}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* =====================================================
          MANUAL PICKUP SCHEDULER
      ===================================================== */}

      {selectedDonation && (
        <div className="mt-8">
          <PickupScheduler
            donationId={
              selectedDonation.id
            }
            refresh={async () => {
              setSelectedDonation(
                null
              );

              await fetchDonations();
            }}
          />
        </div>
      )}

      {/* =====================================================
          PACKAGING CHECKLIST
      ===================================================== */}

      {checklist && (
        <div
          className="
            mt-8
            bg-orange-50
            border
            border-orange-200
            rounded-xl
            p-5
          "
        >
          <div
            className="
              flex
              justify-between
              items-center
              mb-3
            "
          >
            <h3
              className="
                text-xl
                font-bold
                text-orange-700
              "
            >
              {t(
                "packagingChecklist"
              )}
            </h3>

            <button
              onClick={
                closeChecklist
              }
              className="
                text-gray-500
                hover:text-red-600
                font-bold
                text-xl
              "
            >
              ×
            </button>
          </div>

          <p className="mb-4">
            <strong>
              {t("item")}:
            </strong>{" "}
            {checklist.item_name}
          </p>

          <div className="space-y-2">
            {checklist.checklist?.map(
              (item, index) => (
                <div
                  key={index}
                  className="
                    bg-white
                    border
                    rounded-lg
                    p-3
                  "
                >
                  ✅ {item}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* =====================================================
          AI MATCH RESULT
      ===================================================== */}

      {matchResult && (
        <div
          className="
            mt-8
            bg-green-50
            border
            border-green-200
            rounded-xl
            p-5
          "
        >
          <div
            className="
              flex
              justify-between
              items-center
              mb-4
            "
          >
            <h3
              className="
                text-xl
                font-bold
                text-green-700
              "
            >
              {t(
                "aiMatchResult"
              )}
            </h3>

            <button
              onClick={closeMatch}
              className="
                text-gray-500
                hover:text-red-600
                font-bold
                text-xl
              "
            >
              ×
            </button>
          </div>

          <p>
            <strong>
              {t("donation")}:
            </strong>{" "}
            {matchResult.donation}
          </p>

          {matchResult.matches
            ?.length > 0 ? (
            matchResult.matches.map(
              (ngo, index) => (
                <div
                  key={index}
                  className="
                    bg-white
                    border
                    rounded-lg
                    p-4
                    mt-4
                  "
                >
                  <h4
                    className="
                      font-bold
                      text-green-700
                      text-lg
                    "
                  >
                    {ngo.ngo_name}
                  </h4>

                  <p>
                    <b>
                      {t(
                        "itemNeeded"
                      )}
                      :
                    </b>{" "}
                    {ngo.item_needed}
                  </p>

                  <p>
                    <b>
                      {t(
                        "requiredQuantity"
                      )}
                      :
                    </b>{" "}
                    {
                      ngo.required_quantity
                    }
                  </p>

                  <p>
                    <b>
                      {t(
                        "priority"
                      )}
                      :
                    </b>{" "}
                    {ngo.priority
                      ? t(
                          ngo.priority.toLowerCase()
                        )
                      : "-"}
                  </p>

                  <p>
                    <b>
                      {t(
                        "matchScore"
                      )}
                      :
                    </b>{" "}
                    {ngo.match_score}%
                  </p>
                </div>
              )
            )
          ) : (
            <p className="mt-3">
              {t(
                "noMatchingNGOs"
              )}
            </p>
          )}
        </div>
      )}

      {/* =====================================================
          NOTIFICATIONS
      ===================================================== */}

      <Notifications />
    </div>
  );
}