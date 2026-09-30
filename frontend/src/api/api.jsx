
// =====================================
// BACKEND API URL
// =====================================

const API_URL = "http://10.186.66.19:8000";


// =====================================
// HELPER: READ RESPONSE SAFELY
// =====================================

async function readResponse(response) {
  const text = await response.text();

  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {
      detail: text || "Unknown server response",
    };
  }

  if (!response.ok) {
    throw new Error(
      data.detail ||
      data.error ||
      `Request failed with status ${response.status}`
    );
  }

  return data;
}


// =====================================
// AI OBJECT DETECTION
// =====================================

export async function detectObjects(file) {
  console.log("=================================");
  console.log("START AI DETECTION");
  console.log("API:", `${API_URL}/ai/detect`);
  console.log("FILE:", file);
  console.log("=================================");

  if (!file) {
    throw new Error("No image file selected");
  }

  const formData = new FormData();

  formData.append("file", file);

  try {
    const response = await fetch(
      `${API_URL}/ai/detect`,
      {
        method: "POST",
        body: formData,
      }
    );

    console.log("AI STATUS:", response.status);

    const data = await readResponse(response);

    console.log("AI RESPONSE:", data);
    console.log("=================================");

    return data;

  } catch (error) {
    console.error("=================================");
    console.error("AI DETECTION ERROR:", error);
    console.error("=================================");

    throw error;
  }
}


// =====================================
// CREATE DONATION
// =====================================

export async function createDonation(donationData) {
  console.log("=================================");
  console.log("CREATE DONATION");
  console.log("API:", `${API_URL}/donation/create`);
  console.log("DATA:", donationData);
  console.log("=================================");

  try {
    const response = await fetch(
      `${API_URL}/donation/create`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(donationData),
      }
    );

    console.log(
      "DONATION STATUS:",
      response.status
    );

    const data = await readResponse(response);

    console.log(
      "DONATION RESPONSE:",
      data
    );

    return data;

  } catch (error) {
    console.error(
      "CREATE DONATION ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// GET NGO MATCHES
// =====================================

export async function getMatches(donationId) {
  console.log(
    "GET NGO MATCHES:",
    donationId
  );

  try {
    const response = await fetch(
      `${API_URL}/match/${donationId}`
    );

    const data = await readResponse(response);

    console.log(
      "MATCH RESPONSE:",
      data
    );

    return data;

  } catch (error) {
    console.error(
      "MATCH ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// GET DONOR DONATIONS
// =====================================

export async function getDonorDonations(donorId) {
  console.log(
    "GET DONOR DONATIONS:",
    donorId
  );

  try {
    const response = await fetch(
      `${API_URL}/donation/donor/${donorId}`
    );

    const data = await readResponse(response);

    console.log(
      "DONOR DONATIONS:",
      data
    );

    return data;

  } catch (error) {
    console.error(
      "FETCH DONATIONS ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// DELIVERY AGENT REGISTER
// =====================================

export async function registerDeliveryAgent(agent) {
  console.log(
    "REGISTER DELIVERY AGENT:",
    agent
  );

  try {
    const url =
      `${API_URL}/agent/register` +
      `?full_name=${encodeURIComponent(
        agent.full_name
      )}` +
      `&email=${encodeURIComponent(
        agent.email
      )}` +
      `&phone=${encodeURIComponent(
        agent.phone
      )}` +
      `&password=${encodeURIComponent(
        agent.password
      )}`;

    const response = await fetch(
      url,
      {
        method: "POST",
      }
    );

    const data =
      await readResponse(response);

    console.log(
      "AGENT REGISTER RESPONSE:",
      data
    );

    return data;

  } catch (error) {
    console.error(
      "AGENT REGISTRATION ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// DELIVERY AGENT LOGIN
// =====================================

export async function loginDeliveryAgent(
  email,
  password
) {
  console.log(
    "LOGIN DELIVERY AGENT:",
    email
  );

  try {
    const url =
      `${API_URL}/agent/login` +
      `?email=${encodeURIComponent(
        email
      )}` +
      `&password=${encodeURIComponent(
        password
      )}`;

    const response = await fetch(
      url,
      {
        method: "POST",
      }
    );

    const data =
      await readResponse(response);

    console.log(
      "AGENT LOGIN RESPONSE:",
      data
    );

    return data;

  } catch (error) {
    console.error(
      "AGENT LOGIN ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// GET DELIVERY AGENT
// =====================================

export async function getDeliveryAgent(agentId) {
  console.log(
    "GET DELIVERY AGENT:",
    agentId
  );

  try {
    const response = await fetch(
      `${API_URL}/agent/${agentId}`
    );

    const data =
      await readResponse(response);

    console.log(
      "AGENT PROFILE:",
      data
    );

    return data;

  } catch (error) {
    console.error(
      "GET AGENT ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// GET DONOR NOTIFICATIONS
// =====================================

export async function getDonorNotifications(
  donorId
) {
  try {
    const response = await fetch(
      `${API_URL}/notification/donor/${donorId}`
    );

    return await readResponse(response);

  } catch (error) {
    console.error(
      "GET DONOR NOTIFICATIONS ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// GET NGO NOTIFICATIONS
// =====================================

export async function getNgoNotifications(
  ngoId
) {
  try {
    const response = await fetch(
      `${API_URL}/notification/ngo/${ngoId}`
    );

    return await readResponse(response);

  } catch (error) {
    console.error(
      "GET NGO NOTIFICATIONS ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// GET AGENT NOTIFICATIONS
// =====================================

export async function getAgentNotifications(
  agentId
) {
  try {
    const response = await fetch(
      `${API_URL}/notification/agent/${agentId}`
    );

    return await readResponse(response);

  } catch (error) {
    console.error(
      "GET AGENT NOTIFICATIONS ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// MARK NOTIFICATION AS READ
// =====================================

export async function markNotificationRead(
  notificationId
) {
  try {
    const response = await fetch(
      `${API_URL}/notification/${notificationId}/read`,
      {
        method: "PUT",
      }
    );

    return await readResponse(response);

  } catch (error) {
    console.error(
      "MARK NOTIFICATION READ ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// DELETE NOTIFICATION
// =====================================

export async function deleteNotification(
  notificationId
) {
  try {
    const response = await fetch(
      `${API_URL}/notification/${notificationId}`,
      {
        method: "DELETE",
      }
    );

    return await readResponse(response);

  } catch (error) {
    console.error(
      "DELETE NOTIFICATION ERROR:",
      error
    );

    throw error;
  }
}


// =====================================
// EXPORT API URL
// =====================================

export { API_URL };

