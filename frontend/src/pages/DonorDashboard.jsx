
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import CameraSection from "../components/CameraSection";
import Notifications from "../components/Notifications";
import DonationCard from "../components/DonationCard";

import { getDonorDonations } from "../api/api";

const API_URL = "http://127.0.0.1:8000";

export default function DonorDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  // =====================================================
  // DONOR SESSION
  // =====================================================

  const donor = JSON.parse(
    localStorage.getItem("donor") || "null"
  );

  const donorId =
    donor?.donor_id ||
    donor?.id;

  // =====================================================
  // STATES
  // =====================================================

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [latitude, setLatitude] = useState(
    donor?.latitude || null
  );

  const [longitude, setLongitude] = useState(
    donor?.longitude || null
  );

  const [locationStatus, setLocationStatus] =
    useState("");

  // =====================================================
  // FETCH DONATIONS
  // =====================================================

  const fetchDonations = async () => {
    if (!donorId) {
      return;
    }

    try {
      setLoading(true);

      const data =
        await getDonorDonations(donorId);

      setDonations(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.log(
        "FETCH DONATIONS ERROR:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // UPDATE DONOR LOCATION
  // =====================================================

  const updateLocation = () => {
    if (!donorId) {
      return;
    }

    if (!navigator.geolocation) {
      setLocationStatus(
        t("geoNotSupported")
      );
      return;
    }

    setLocationStatus(
      t("loading")
    );

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat =
          position.coords.latitude;

        const lng =
          position.coords.longitude;

        setLatitude(lat);
        setLongitude(lng);

        try {
          const response =
            await fetch(
              `${API_URL}/donor/location/${donorId}`,
              {
                method: "PUT",

                headers: {
                  "Content-Type":
                    "application/json",
                },

                body: JSON.stringify({
                  address:
                    donor?.address || "",

                  latitude: lat,

                  longitude: lng,
                }),
              }
            );

          const data =
            await response.json();

          if (!response.ok) {
            throw new Error(
              data?.detail ||
                t("locationUpdateFailed")
            );
          }

          setLocationStatus(
            "✅ " +
              t("locationShared")
          );

          // Update local donor session
          const updatedDonor = {
            ...donor,
            latitude: lat,
            longitude: lng,
          };

          localStorage.setItem(
            "donor",
            JSON.stringify(updatedDonor)
          );
        } catch (error) {
          console.log(
            "LOCATION UPDATE ERROR:",
            error
          );

          setLocationStatus(
            t("locationUpdateFailed")
          );
        }
      },

      (error) => {
        console.log(
          "GEOLOCATION ERROR:",
          error
        );

        setLocationStatus(
          t("locationDenied")
        );
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    const storedDonor =
      localStorage.getItem("donor");

    if (!storedDonor) {
      navigate("/donor-auth", {
        replace: true,
      });

      return;
    }

    fetchDonations();
    updateLocation();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {
    localStorage.removeItem("donor");

    navigate("/", {
      replace: true,
    });
  };

  // =====================================================
  // BACK TO DASHBOARD
  // =====================================================
  // Use this function from donor sub-pages.
  // Do NOT send the donor to donor-auth when
  // navigating back from Analytics / Notifications etc.

  const goToDashboard = () => {
    navigate("/donor-dashboard");
  };

  // =====================================================
  // NO DONOR
  // =====================================================

  if (!donor || !donorId) {
    return null;
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-screen bg-gray-100">

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          bg-blue-700
          text-white
          p-6
          flex
          justify-between
          items-center
        "
      >
        <div>
          <h1
            className="
              text-3xl
              font-bold
            "
          >
            {t("donorDashboard")}
          </h1>

          <p className="text-blue-100">
            {t("donorSubtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="
            bg-white
            text-blue-700
            px-5
            py-2
            rounded-lg
            font-bold
            hover:bg-blue-50
          "
        >
          {t("logout")}
        </button>
      </div>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <div
        className="
          max-w-6xl
          mx-auto
          p-8
        "
      >

        {/* =================================================
            PROFILE
        ================================================= */}

        <div
          className="
            bg-white
            rounded-xl
            shadow
            p-6
            mb-8
          "
        >
          <h2
            className="
              text-2xl
              font-bold
              text-blue-700
            "
          >
            {t("welcome")},{" "}
            {donor?.full_name}
          </h2>

          <p className="mt-3">
            <b>{t("email")}:</b>{" "}
            {donor?.email || "-"}
          </p>

          <p>
            <b>{t("phone")}:</b>{" "}
            {donor?.phone || "-"}
          </p>

          <p>
            <b>{t("address")}:</b>{" "}
            {donor?.address || "-"}
          </p>

          <hr className="my-4" />

          {/* =================================================
              LIVE LOCATION
          ================================================= */}

          <h3
            className="
              font-bold
              text-lg
              mb-2
            "
          >
            {t("liveLocation")}
          </h3>

          <p>
            <b>
              {t("latitude")}:
            </b>{" "}
            {latitude !== null &&
            latitude !== undefined
              ? latitude.toFixed(6)
              : t("loading")}
          </p>

          <p>
            <b>
              {t("longitude")}:
            </b>{" "}
            {longitude !== null &&
            longitude !== undefined
              ? longitude.toFixed(6)
              : t("loading")}
          </p>

          {locationStatus && (
            <p
              className="
                text-green-700
                mt-3
              "
            >
              {locationStatus}
            </p>
          )}

          <button
            type="button"
            onClick={updateLocation}
            className="
              mt-4
              bg-green-600
              text-white
              px-5
              py-2
              rounded-lg
              hover:bg-green-700
            "
          >
            {t("refreshLocation")}
          </button>
        </div>

        {/* =================================================
            DONOR NAVIGATION
        ================================================= */}

        <div
          className="
            bg-white
            rounded-xl
            shadow
            p-6
            mb-8
          "
        >
          <h2
            className="
              text-xl
              font-bold
              text-blue-700
              mb-4
            "
          >
            {t("donorDashboard")}
          </h2>

          <div className="flex flex-wrap gap-3">

            {/* Dashboard */}
            <button
              type="button"
              onClick={goToDashboard}
              className="
                bg-blue-600
                text-white
                px-5
                py-2
                rounded-lg
                hover:bg-blue-700
              "
            >
              🏠 {t("donorDashboard")}
            </button>

          </div>
        </div>

        {/* =================================================
            CAMERA / DONATE ITEMS
        ================================================= */}

        <div
          className="
            bg-white
            rounded-xl
            shadow
            p-6
            mb-8
          "
        >
          <h2
            className="
              text-2xl
              font-bold
              text-green-700
              mb-5
            "
          >
            {t("donateItems")}
          </h2>

          <CameraSection
            refreshDonations={
              fetchDonations
            }
          />
        </div>

        {/* =================================================
            MY DONATIONS
        ================================================= */}

        <div
          className="
            bg-white
            rounded-xl
            shadow
            p-6
            mb-8
          "
        >
          <h2
            className="
              text-2xl
              font-bold
              mb-6
            "
          >
            {t("myDonations")}
          </h2>

          {loading ? (
            <p>
              {t("loadingDonations")}
            </p>
          ) : donations.length === 0 ? (
            <p className="text-gray-500">
              {t("noDonations")}
            </p>
          ) : (
            <div
              className="
                grid
                md:grid-cols-2
                gap-6
              "
            >
              {donations.map(
                (donation) => (
                  <DonationCard
                    key={donation.id}
                    donation={donation}
                    refreshDonations={
                      fetchDonations
                    }
                    isDonor={true}
                    isNGO={false}
                  />
                )
              )}
            </div>
          )}
        </div>

        {/* =================================================
            NOTIFICATIONS
        ================================================= */}

        <div
          className="
            bg-white
            rounded-xl
            shadow
            p-6
            mb-8
          "
        >
          <Notifications />
        </div>

      </div>
    </div>
  );
}

