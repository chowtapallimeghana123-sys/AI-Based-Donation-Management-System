const API_URL = "http://127.0.0.1:8000";

// =======================================
// Get Delivery Agent Live Location
// =======================================

export async function getAgentLocation(donationId) {

  try {

    const response = await fetch(
      `${API_URL}/tracking/${donationId}`
    );

    const data = await response.json();

    if (!response.ok) {

      throw new Error(
        data.detail || "Unable to fetch tracking data"
      );

    }

    return data;

  }

  catch (error) {

    console.error(
      "Tracking Error:",
      error
    );

    throw error;

  }

}

// =======================================
// Update Delivery Agent GPS
// =======================================

export async function updateAgentGPS(

  agentId,
  latitude,
  longitude

) {

  try {

    const response = await fetch(

      `${API_URL}/agent/location/${agentId}`,

      {

        method: "PUT",

        headers: {

          "Content-Type": "application/json"

        },

        body: JSON.stringify({

          latitude,

          longitude

        })

      }

    );

    const data = await response.json();

    if (!response.ok) {

      throw new Error(
        data.detail || "Unable to update GPS"
      );

    }

    return data;

  }

  catch (error) {

    console.error(
      "GPS Update Error:",
      error
    );

    throw error;

  }

}