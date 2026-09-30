
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Trash2,
  Plus,
  Minus,
  CheckCircle,
  Building2,
  Package,
  MapPin,
  Star,
  Loader2,
} from "lucide-react";

const API_URL = "http://10.186.66.19:8000";

export default function DonationCart({
  items,
  setItems,
  refreshDonations,
}) {
  const { t } = useTranslation();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [packaging, setPackaging] = useState([]);
  const [assignedDonationIds, setAssignedDonationIds] =
    useState([]);

  const donor = JSON.parse(
    localStorage.getItem("donor") || "null"
  );

  const donorId = donor?.donor_id || donor?.id;

  // =====================================================
  // UPDATE QUANTITY
  // =====================================================

  const updateQuantity = (index, value) => {
    const updated = [...items];

    updated[index] = {
      ...updated[index],
      quantity: Math.max(
        1,
        Number(updated[index].quantity || 1) + value
      ),
    };

    setItems(updated);
  };

  // =====================================================
  // UPDATE CONDITION
  // =====================================================

  const updateCondition = (index, value) => {
    const updated = [...items];

    updated[index] = {
      ...updated[index],
      condition: value,
    };

    setItems(updated);
  };

  // =====================================================
  // REMOVE ITEM
  // =====================================================

  const removeItem = (index) => {
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
  };

  // =====================================================
  // DONATE ITEMS
  // =====================================================

  const donateItems = async () => {
    if (!donorId) {
      setMessage(`❌ ${t("pleaseLoginAgain")}`);
      return;
    }

    if (!items || items.length === 0) {
      setMessage(`❌ ${t("noItemsDetected")}`);
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      setRecommendations([]);
      setPackaging([]);

      const recommendationList = [];
      const packagingList = [];

      // =================================================
      // PROCESS EVERY DETECTED ITEM
      // =================================================

      for (const item of items) {
        console.log("PROCESSING DONATION ITEM:", item);

        // =================================================
        // STEP 1: CREATE DONATION
        // =================================================

        const donationResponse = await fetch(
          `${API_URL}/donation/create`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              donor_id: Number(donorId),

              item_name:
                item.name ||
                item.item,

              quantity: Number(
                item.quantity || 1
              ),

              condition:
                item.condition || "Good",
            }),
          }
        );

        const donationText =
          await donationResponse.text();

        console.log(
          "DONATION CREATE STATUS:",
          donationResponse.status
        );

        console.log(
          "DONATION CREATE RESPONSE:",
          donationText
        );

        let donation;

        try {
          donation = JSON.parse(donationText);
        } catch {
          throw new Error(
            "Invalid donation response from server"
          );
        }

        if (!donationResponse.ok) {
          throw new Error(
            donation?.detail ||
              t("donationFailed")
          );
        }

        console.log(
          "CREATED DONATION:",
          donation
        );

        // =================================================
        // STEP 2: GET NGO MATCHING
        // =================================================

        console.log(
          `GETTING NGO MATCHES FOR DONATION ${donation.id}`
        );

        const matchResponse = await fetch(
          `${API_URL}/match/${donation.id}`
        );

        const matchText =
          await matchResponse.text();

        console.log(
          "MATCH STATUS:",
          matchResponse.status
        );

        console.log(
          "MATCH RESPONSE:",
          matchText
        );

        let matchData;

        try {
          matchData = JSON.parse(matchText);
        } catch {
          matchData = {};
        }

        if (!matchResponse.ok) {
          console.log(
            "MATCH API ERROR:",
            matchData
          );

          throw new Error(
            matchData?.detail ||
              "Unable to find NGO matches"
          );
        }

        // =================================================
        // EXTRACT NGO MATCHES
        // =================================================

        let matches = [];

        if (Array.isArray(matchData)) {
          matches = matchData;
        } else if (
          Array.isArray(matchData.matches)
        ) {
          matches = matchData.matches;
        } else if (
          Array.isArray(
            matchData.recommendations
          )
        ) {
          matches =
            matchData.recommendations;
        } else if (
          Array.isArray(matchData.data)
        ) {
          matches = matchData.data;
        }

        console.log(
          "NGO MATCHES:",
          matches
        );

        // =================================================
        // STEP 3: PACKAGING CHECKLIST
        // =================================================

        let checklist = [];

        try {
          const packagingResponse =
            await fetch(
              `${API_URL}/donation/packaging/${donation.id}`
            );

          const packagingText =
            await packagingResponse.text();

          console.log(
            "PACKAGING STATUS:",
            packagingResponse.status
          );

          console.log(
            "PACKAGING RESPONSE:",
            packagingText
          );

          if (packagingResponse.ok) {
            const packagingData =
              JSON.parse(packagingText);

            checklist =
              Array.isArray(
                packagingData?.checklist
              )
                ? packagingData.checklist
                : [];
          }
        } catch (error) {
          console.log(
            "PACKAGING ERROR:",
            error
          );

          checklist = [];
        }

        // =================================================
        // SAVE RESULT
        // =================================================

        recommendationList.push({
          donation,
          ngos: matches,
          packaging: checklist,
        });

        packagingList.push({
          donationId: donation.id,
          item: donation.item_name,
          checklist,
        });
      }

      // =================================================
      // UPDATE UI
      // =================================================

      console.log(
        "FINAL NGO RECOMMENDATIONS:",
        recommendationList
      );

      setRecommendations(
        recommendationList
      );

      setPackaging(packagingList);

      if (
        recommendationList.some(
          (item) =>
            item.ngos &&
            item.ngos.length > 0
        )
      ) {
        setMessage(
          `🎯 ${t(
            "donationSubmitted"
          )} — ${t(
            "selectNGOMessage"
          )}`
        );
      } else {
        setMessage(
          `✅ ${t(
            "donationSubmitted"
          )} — No matching NGOs found yet.`
        );
      }

      // Clear cart after successful submission
      setItems([]);

      if (refreshDonations) {
        refreshDonations();
      }
    } catch (error) {
      console.log(
        "DONATION / MATCH ERROR:",
        error
      );

      setMessage(
        `❌ ${
          error?.message ||
          t("donationFailed")
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // SELECT NGO
  // =====================================================

  const selectNGO = async (
    donationId,
    ngoId
  ) => {
    if (!donationId || !ngoId) {
      setMessage(
        "❌ Invalid donation or NGO."
      );
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      console.log(
        "SELECTING NGO:",
        {
          donationId,
          ngoId,
        }
      );

      // Make sure IDs are numbers
      const numericDonationId =
        Number(donationId);

      const numericNgoId =
        Number(ngoId);

      // =================================================
      // FIRST ATTEMPT
      // Send ngo_id as QUERY PARAMETER
      // =================================================

      let response = await fetch(
        `${API_URL}/donation/update/${numericDonationId}?ngo_id=${numericNgoId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
        }
      );

      let text = await response.text();

      console.log(
        "NGO SELECT FIRST STATUS:",
        response.status
      );

      console.log(
        "NGO SELECT FIRST RESPONSE:",
        text
      );

      // =================================================
      // IF 422:
      // RETRY WITH JSON BODY
      // =================================================

      if (response.status === 422) {
        console.log(
          "422 RECEIVED. RETRYING WITH JSON BODY..."
        );

        response = await fetch(
          `${API_URL}/donation/update/${numericDonationId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              ngo_id: numericNgoId,
            }),
          }
        );

        text = await response.text();

        console.log(
          "NGO SELECT RETRY STATUS:",
          response.status
        );

        console.log(
          "NGO SELECT RETRY RESPONSE:",
          text
        );
      }

      // =================================================
      // PARSE RESPONSE
      // =================================================

      let data = {};

      try {
        data = JSON.parse(text);
      } catch {
        data = {};
      }

      // =================================================
      // HANDLE ERROR
      // =================================================

      if (!response.ok) {
        let errorMessage =
          t("ngoSelectionFailed");

        if (Array.isArray(data?.detail)) {
          errorMessage =
            data.detail
              .map(
                (error) =>
                  error?.msg ||
                  "Invalid request"
              )
              .join(", ");
        } else if (
          typeof data?.detail === "string"
        ) {
          errorMessage =
            data.detail;
        }

        throw new Error(
          errorMessage
        );
      }

      // =================================================
      // SUCCESS
      // =================================================

      console.log(
        "NGO SELECTED SUCCESSFULLY:",
        data
      );

      setAssignedDonationIds(
        (previous) => {
          if (
            previous.includes(
              numericDonationId
            )
          ) {
            return previous;
          }

          return [
            ...previous,
            numericDonationId,
          ];
        }
      );

      setRecommendations(
        (previous) =>
          previous.map(
            (result) =>
              Number(
                result.donation.id
              ) ===
              numericDonationId
                ? {
                    ...result,
                    selectedNGO:
                      numericNgoId,
                  }
                : result
          )
      );

      setMessage(
        `🎉 ${t(
          "ngoSelectedSuccessfully"
        )}`
      );

      if (refreshDonations) {
        refreshDonations();
      }
    } catch (error) {
      console.log(
        "SELECT NGO ERROR:",
        error
      );

      setMessage(
        `❌ ${
          error?.message ||
          t("ngoSelectionFailed")
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="w-full">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="flex items-center gap-3 mb-6">
        <CheckCircle
          className="text-green-600"
          size={32}
        />

        <h2 className="text-2xl font-bold">
          {t("donationCart")}
        </h2>
      </div>

      {/* =================================================
          MESSAGE
      ================================================= */}

      {message && (
        <div
          className={`p-4 rounded-xl mb-5 text-center font-bold ${
            message.startsWith("❌")
              ? "bg-red-100 text-red-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* =================================================
          DETECTED ITEMS
      ================================================= */}

      {items.length === 0 ? (
        <p className="text-gray-500 text-center py-6">
          {t("noItemsDetected")}
        </p>
      ) : (
        <>
          <div className="space-y-5">

            {items.map(
              (item, index) => (
                <div
                  key={index}
                  className="bg-green-50 rounded-2xl border p-5"
                >

                  <div className="flex justify-between items-center">

                    <h3 className="text-xl font-bold">
                      {item.name ||
                        item.item}
                    </h3>

                    <button
                      onClick={() =>
                        removeItem(index)
                      }
                      disabled={loading}
                      type="button"
                    >
                      <Trash2
                        className="text-red-500"
                      />
                    </button>

                  </div>

                  {/* AI CONFIDENCE */}

                  <p className="mt-3 text-green-700 font-bold">
                    {t("aiConfidence")}{" "}
                    {Math.round(
                      (item.confidence || 0) *
                        100
                    )}
                    %
                  </p>

                  {/* QUANTITY */}

                  <div className="flex justify-between items-center mt-4 bg-white rounded-xl p-3">

                    <button
                      onClick={() =>
                        updateQuantity(
                          index,
                          -1
                        )
                      }
                      disabled={loading}
                      type="button"
                    >
                      <Minus />
                    </button>

                    <span className="font-bold">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        updateQuantity(
                          index,
                          1
                        )
                      }
                      disabled={loading}
                      type="button"
                    >
                      <Plus />
                    </button>

                  </div>

                  {/* CONDITION */}

                  <select
                    value={
                      item.condition ||
                      "Good"
                    }
                    onChange={(e) =>
                      updateCondition(
                        index,
                        e.target.value
                      )
                    }
                    disabled={loading}
                    className="mt-4 w-full border rounded-xl p-3"
                  >
                    <option value="Good">
                      {t("good")}
                    </option>

                    <option value="Fair">
                      {t("fair")}
                    </option>

                    <option value="Poor">
                      {t("poor")}
                    </option>
                  </select>

                </div>
              )
            )}

          </div>

          {/* =================================================
              DONATE BUTTON
          ================================================= */}

          <button
            onClick={donateItems}
            disabled={loading}
            type="button"
            className="mt-6 w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2
                  className="animate-spin"
                  size={20}
                />

                Finding matching NGOs...
              </>
            ) : (
              t("donateItems")
            )}
          </button>

        </>
      )}

      {/* =================================================
          NGO RECOMMENDATIONS
      ================================================= */}

      {recommendations.length > 0 && (
        <div className="mt-10">

          <div className="flex items-center gap-3 mb-6">

            <Building2
              className="text-blue-600"
              size={30}
            />

            <div>

              <h2 className="text-2xl font-bold text-blue-700">
                🎯{" "}
                {t(
                  "recommendedNGOs"
                )}
              </h2>

              <p className="text-gray-500 text-sm">
                NGOs matched based on
                your donated item
              </p>

            </div>

          </div>

          {recommendations.map(
            (result, index) => (
              <div
                key={index}
                className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8"
              >

                {/* =================================================
                    DONATION TITLE
                ================================================= */}

                <div className="flex items-center gap-3 mb-5">

                  <Package
                    className="text-blue-600"
                    size={25}
                  />

                  <h3 className="text-xl font-bold">
                    {
                      result.donation
                        .item_name
                    }
                  </h3>

                  <span className="ml-auto bg-white px-3 py-1 rounded-full text-sm font-semibold">
                    Qty:{" "}
                    {
                      result.donation
                        .quantity
                    }
                  </span>

                </div>

                {/* =================================================
                    NGO MATCHING RESULT
                ================================================= */}

                {result.ngos.length === 0 ? (
                  <div className="bg-white rounded-xl p-5 border">

                    <p className="text-gray-600 font-semibold">
                      No NGO currently needs
                      this item.
                    </p>

                    <p className="text-gray-500 text-sm mt-2">
                      Your donation has been
                      submitted successfully.
                    </p>

                  </div>
                ) : (
                  <>
                    <div className="mb-4">

                      <h4 className="font-bold text-lg text-blue-800">
                        🏆 Best NGO Matches
                      </h4>

                      <p className="text-sm text-gray-500">
                        Select an NGO to assign
                        your donation.
                      </p>

                    </div>

                    {result.ngos.map(
                      (ngo, i) => {

                        const ngoId =
                          ngo.ngo_id ||
                          ngo.id;

                        const selected =
                          Number(
                            result.selectedNGO
                          ) ===
                          Number(ngoId);

                        return (
                          <div
                            key={i}
                            className={`bg-white rounded-2xl border p-5 mb-4 ${
                              selected
                                ? "border-green-500 bg-green-50"
                                : "border-gray-200"
                            }`}
                          >

                            <div className="flex justify-between items-start gap-4">

                              <div className="flex-1">

                                <h4 className="text-lg font-bold flex items-center gap-2">

                                  <Building2
                                    size={21}
                                    className="text-blue-600"
                                  />

                                  {ngo.ngo_name ||
                                    ngo.name ||
                                    "NGO"}

                                </h4>

                                {/* MATCH SCORE */}

                                <div className="flex items-center gap-2 mt-3">

                                  <Star
                                    size={17}
                                    className="text-yellow-500"
                                  />

                                  <strong>
                                    {t(
                                      "matchScore"
                                    )}
                                    :
                                  </strong>

                                  <span className="font-bold text-blue-700">
                                    {Number(
                                      ngo.match_score ||
                                        ngo.score ||
                                        0
                                    ).toFixed(
                                      0
                                    )}
                                    %
                                  </span>

                                </div>

                                {/* DISTANCE */}

                                <div className="flex items-center gap-2 mt-2">

                                  <MapPin
                                    size={17}
                                    className="text-gray-500"
                                  />

                                  <strong>
                                    {t(
                                      "distance"
                                    )}
                                    :
                                  </strong>

                                  <span>
                                    {ngo.distance_km !==
                                      null &&
                                    ngo.distance_km !==
                                      undefined
                                      ? `${ngo.distance_km} ${t(
                                          "km"
                                        )}`
                                      : t(
                                          "locationUnavailable"
                                        )}
                                  </span>

                                </div>

                              </div>

                              {/* SELECT BUTTON */}

                              {selected ||
                              assignedDonationIds.includes(
                                Number(
                                  result.donation.id
                                )
                              ) ? (
                                <button
                                  disabled
                                  type="button"
                                  className="bg-gray-400 text-white px-5 py-2 rounded-xl font-bold"
                                >
                                  ✓{" "}
                                  {t(
                                    "selected"
                                  )}
                                </button>
                              ) : (
                                <button
                                  onClick={() =>
                                    selectNGO(
                                      result
                                        .donation
                                        .id,
                                      ngoId
                                    )
                                  }
                                  disabled={
                                    loading
                                  }
                                  type="button"
                                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-5 py-2 rounded-xl font-bold"
                                >
                                  {t(
                                    "donateToThisNGO"
                                  )}
                                </button>
                              )}

                            </div>

                            {/* WHY RECOMMENDED */}

                            {ngo.reasons &&
                              ngo.reasons.length >
                                0 && (
                                <div className="mt-5 bg-gray-50 rounded-xl p-4">

                                  <p className="font-semibold mb-2">
                                    💡{" "}
                                    {t(
                                      "whyRecommended"
                                    )}
                                  </p>

                                  <ul className="list-disc ml-6 space-y-1">

                                    {ngo.reasons.map(
                                      (
                                        reason,
                                        k
                                      ) => (
                                        <li
                                          key={
                                            k
                                          }
                                          className="text-sm text-gray-700"
                                        >
                                          {reason}
                                        </li>
                                      )
                                    )}

                                  </ul>

                                </div>
                              )}

                          </div>
                        );
                      }
                    )}

                  </>
                )}

                {/* =================================================
                    PACKAGING CHECKLIST
                ================================================= */}

                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-6">

                  <div className="flex items-center gap-2 mb-3">

                    <Package
                      className="text-yellow-600"
                    />

                    <h4 className="font-bold">
                      {t(
                        "packagingChecklist"
                      )}
                    </h4>

                  </div>

                  {result.packaging.length ===
                  0 ? (
                    <p className="text-gray-500">
                      {t(
                        "noInstructionsAvailable"
                      )}
                    </p>
                  ) : (
                    <ul className="list-disc ml-6 space-y-1">

                      {result.packaging.map(
                        (
                          step,
                          i
                        ) => (
                          <li key={i}>
                            {step}
                          </li>
                        )
                      )}

                    </ul>
                  )}

                </div>

              </div>
            )
          )}

        </div>
      )}

    </div>
  );
}

