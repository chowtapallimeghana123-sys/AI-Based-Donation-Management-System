import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  CheckCircle,
  Clock,
  Package,
  Truck,
  Home,
  HandHeart,
  Bot,
  MapPin,
  Calendar,
  User,
  Building2,
  Trash2
} from "lucide-react";

export default function DonationCard({
  donation,
  refreshDonations,
  isNGO = false,
  isDonor = true
}) {
  const { t } = useTranslation();

  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [message, setMessage] = useState("");

  // ==========================
  // Donation Stages
  // ==========================

  const stages = [
    {
      key: "Submitted",
      label: t("submitted")
    },
    {
      key: "Matched",
      label: t("matched")
    },
    {
      key: "Packaging Notified",
      label: t("packagingNotified")
    },
    {
      key: "Pickup Scheduled",
      label: t("pickupScheduled")
    },
    {
      key: "Collected",
      label: t("collected")
    },
    {
      key: "Delivered",
      label: t("delivered")
    },
    {
      key: "Acknowledged",
      label: t("acknowledged")
    }
  ];

  // ==========================
  // Stage Icons
  // ==========================

  const stageIcons = {
    Submitted: <CheckCircle size={18} />,
    Matched: <Bot size={18} />,
    "Packaging Notified": <Package size={18} />,
    "Pickup Scheduled": <Calendar size={18} />,
    Collected: <Truck size={18} />,
    Delivered: <Home size={18} />,
    Acknowledged: <HandHeart size={18} />
  };

  // ==========================
  // Current Stage
  // ==========================

  const currentStage = stages.findIndex(
    (stage) => stage.key === donation.status
  );

  // ==========================
  // Update Donation Status
  // ==========================

  const updateStatus = async (endpoint) => {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `http://127.0.0.1:8000${endpoint}`,
        {
          method: "PUT"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || t("serverError")
        );
      }

      setMessage(t("statusUpdated"));

      if (refreshDonations) {
        refreshDonations();
      }
    } catch (error) {
      console.log(error);

      setMessage(
        error.message || t("serverError")
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // Delete Donation
  // ==========================

  const deleteDonation = async () => {
    const confirmed = window.confirm(
      t("deleteDonationConfirmation")
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleteLoading(true);
      setMessage("");

      const response = await fetch(
        `http://127.0.0.1:8000/donation/${donation.id}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || t("deleteDonationFailed")
        );
      }

      setMessage(t("donationDeleted"));

      if (refreshDonations) {
        refreshDonations();
      }
    } catch (error) {
      console.log(error);

      setMessage(
        error.message || t("deleteDonationFailed")
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  // ==========================
  // RETURN UI
  // ==========================

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border">

      {/* ==========================
          Success / Error Message
      ========================== */}

      {message && (
        <div className="mb-4 bg-green-100 text-green-700 p-3 rounded-xl font-semibold">
          {message}
        </div>
      )}

      {/* ==========================
          HEADER
      ========================== */}

      <div className="flex justify-between items-start">

        {/* Donation Name */}

        <div>
          <h2 className="text-2xl font-bold text-green-700">
            {donation.item_name}
          </h2>

          <p className="text-gray-500">
            ID : {donation.id}
          </p>
        </div>

        {/* Right Side Icons */}

        <div className="flex items-center gap-3">

          {/* Package Icon */}

          <Package
            size={38}
            className="text-green-600"
          />

          {/* Delete Donation */}

          {isDonor && (
            <button
              type="button"
              onClick={deleteDonation}
              disabled={deleteLoading}
              title={t("deleteDonation")}
              aria-label={t("deleteDonation")}
              className="
                p-2
                rounded-lg
                text-red-500
                hover:text-red-700
                hover:bg-red-50
                transition
                disabled:opacity-50
                disabled:cursor-not-allowed
              "
            >
              <Trash2 size={25} />
            </button>
          )}

        </div>

      </div>

      {/* ==========================
          DONATION DETAILS
      ========================== */}

      <div className="grid md:grid-cols-2 gap-4 mt-6">

        {/* Quantity */}

        <div className="bg-green-50 rounded-xl p-4">

          <strong>
            {t("quantity")}:
          </strong>{" "}

          {donation.quantity}

        </div>

        {/* Condition */}

        <div className="bg-green-50 rounded-xl p-4">

          <strong>
            {t("condition")}:
          </strong>{" "}

          {t(
            donation.condition?.toLowerCase()
          )}

        </div>

        {/* Status */}

        <div className="bg-green-50 rounded-xl p-4">

          <strong>
            {t("status")}:
          </strong>{" "}

          {stages.find(
            (stage) =>
              stage.key === donation.status
          )?.label || donation.status}

        </div>

        {/* Accepted NGO */}

        {donation.accepted_ngo_name && (
          <div className="bg-green-50 rounded-xl p-4">

            <div className="flex items-center gap-2">

              <Building2 size={18} />

              <strong>
                {t("acceptedNGO")}:
              </strong>

              <span>
                {donation.accepted_ngo_name}
              </span>

            </div>

          </div>
        )}

      </div>

      {/* ==========================
          AI MATCH
      ========================== */}

      {donation.match_score !== null &&
        donation.match_score !== undefined && (
          <div className="mt-6">

            <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-semibold">

              🤖 {t("aiMatch")} :{" "}

              {donation.match_score}%

            </span>

          </div>
        )}

      {/* ==========================
          NGO ACTION BUTTONS
      ========================== */}

      {isNGO && (
        <div className="flex flex-wrap gap-3 mt-6">

          {/* Accept */}

          {donation.status === "Matched" && (
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                updateStatus(
                  `/donation/${donation.id}/accept`
                )
              }
              className="
                bg-green-600
                hover:bg-green-700
                text-white
                px-5
                py-2
                rounded-xl
                disabled:opacity-50
              "
            >
              {t("accept")}
            </button>
          )}

          {/* Schedule Pickup */}

          {donation.status === "Accepted" && (
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                updateStatus(
                  `/donation/schedule/${donation.id}`
                )
              }
              className="
                bg-blue-600
                hover:bg-blue-700
                text-white
                px-5
                py-2
                rounded-xl
                disabled:opacity-50
              "
            >
              {t("pickup")}
            </button>
          )}

          {/* Mark Collected */}

          {donation.status === "Pickup Scheduled" && (
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                updateStatus(
                  `/donation/${donation.id}/collect`
                )
              }
              className="
                bg-orange-600
                hover:bg-orange-700
                text-white
                px-5
                py-2
                rounded-xl
                disabled:opacity-50
              "
            >
              📦 {t("markCollected")}
            </button>
          )}

          {/* Deliver */}

          {donation.status === "Collected" && (
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                updateStatus(
                  `/donation/${donation.id}/deliver`
                )
              }
              className="
                bg-purple-600
                hover:bg-purple-700
                text-white
                px-5
                py-2
                rounded-xl
                disabled:opacity-50
              "
            >
              {t("deliver")}
            </button>
          )}

          {/* Acknowledge */}

          {donation.status === "Delivered" && (
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                updateStatus(
                  `/donation/${donation.id}/acknowledge`
                )
              }
              className="
                bg-green-700
                hover:bg-green-800
                text-white
                px-5
                py-2
                rounded-xl
                disabled:opacity-50
              "
            >
              {t("acknowledge")}
            </button>
          )}

        </div>
      )}

      {/* ==========================
          DONATION PROGRESS
      ========================== */}

      <div className="mt-8">

        <h3 className="text-xl font-bold mb-4">
          {t("donationProgress")}
        </h3>

        <div className="space-y-3">

          {stages.map((stage, index) => {

            const completed =
              index <= currentStage;

            return (
              <div
                key={stage.key}
                className={`
                  flex
                  items-center
                  gap-3
                  p-3
                  rounded-xl
                  ${
                    completed
                      ? "bg-green-50"
                      : "bg-gray-100"
                  }
                `}
              >

                {/* Completed / Pending Icon */}

                <div
                  className={
                    completed
                      ? "text-green-600"
                      : "text-gray-400"
                  }
                >
                  {completed ? (
                    <CheckCircle size={20} />
                  ) : (
                    <Clock size={20} />
                  )}
                </div>

                {/* Stage Icon + Translation */}

                <div className="flex items-center gap-2">

                  {stageIcons[stage.key]}

                  <span
                    className={
                      completed
                        ? "font-semibold text-green-700"
                        : "text-gray-500"
                    }
                  >
                    {stage.label}
                  </span>

                </div>

              </div>
            );
          })}

        </div>

      </div>

      {/* ==========================
          PICKUP INFORMATION
      ========================== */}

      {donation.pickup_date && (
        <div className="mt-8 bg-blue-50 rounded-2xl p-5">

          <h3 className="text-lg font-bold mb-4">
            {t("pickupDetails")}
          </h3>

          <div className="space-y-2">

            {/* Pickup Date */}

            <p className="flex items-center gap-2">

              <Calendar size={18} />

              <strong>
                {t("pickupDate")}:
              </strong>

              {donation.pickup_date}

            </p>

            {/* Pickup Time */}

            {donation.pickup_time && (
              <p className="flex items-center gap-2">

                <Clock size={18} />

                <strong>
                  {t("pickupTime")}:
                </strong>

                {donation.pickup_time}

              </p>
            )}

          </div>

        </div>
      )}

      {/* ==========================
          DONOR DETAILS - NGO VIEW
      ========================== */}

      {isNGO && donation.donor_name && (
        <div className="mt-8 bg-gray-50 rounded-2xl p-5">

          <h3 className="text-lg font-bold mb-4">
            {t("donorDetails")}
          </h3>

          <div className="space-y-2">

            {/* Donor Name */}

            <p className="flex items-center gap-2">

              <User size={18} />

              <strong>
                {t("name")}:
              </strong>

              {donation.donor_name}

            </p>

            {/* Donor Phone */}

            {donation.donor_phone && (
              <p>

                <strong>
                  {t("phone")}:
                </strong>{" "}

                {donation.donor_phone}

              </p>
            )}

            {/* Donor Address */}

            {donation.donor_address && (
              <p className="flex items-start gap-2">

                <MapPin size={18} />

                <span>

                  <strong>
                    {t("address")}:
                  </strong>{" "}

                  {donation.donor_address}

                </span>

              </p>
            )}

          </div>

        </div>
      )}

    </div>
  );
}