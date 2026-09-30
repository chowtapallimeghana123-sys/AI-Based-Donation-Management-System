
const API_URL = "http://127.0.0.1:8000";

// =====================================================
// AGENT LOGIN
// Backend:
// POST /agent/login
// Body:
// {
//   "email": "...",
//   "password": "..."
// }
// =====================================================

export async function loginAgent(
  email,
  password
) {
  const response = await fetch(
    `${API_URL}/agent/login`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email: email.trim(),
        password: password,
      }),
    }
  );

  const data = await response.json();

  console.log(
    "AGENT LOGIN RESPONSE:",
    data
  );

  if (!response.ok) {
    throw new Error(
      data.detail || "Login Failed"
    );
  }

  return data;
}


// =====================================================
// AGENT REGISTER
// Backend:
// POST /agent/register
//
// Body:
// {
//   "full_name": "...",
//   "email": "...",
//   "phone": "...",
//   "password": "..."
// }
// =====================================================

export async function registerAgent(
  agent
) {
  const response = await fetch(
    `${API_URL}/agent/register`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        full_name:
          agent.full_name,

        email:
          agent.email,

        phone:
          agent.phone,

        password:
          agent.password,
      }),
    }
  );

  const data =
    await response.json();

  console.log(
    "AGENT REGISTER RESPONSE:",
    data
  );

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Registration Failed"
    );
  }

  return data;
}


// =====================================================
// GET ALL AGENTS
// Backend:
// GET /agent/all
// =====================================================

export async function getAllAgents() {
  const response = await fetch(
    `${API_URL}/agent/all`
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Unable to fetch agents"
    );
  }

  return data;
}


// =====================================================
// GET AVAILABLE AGENTS
// Backend:
// GET /agent/available/all
// =====================================================

export async function getAvailableAgents() {
  const response = await fetch(
    `${API_URL}/agent/available/all`
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Unable to fetch available agents"
    );
  }

  return data;
}


// =====================================================
// ASSIGN AGENT
//
// Backend:
// PUT /agent/assign
//
// Body:
// {
//   "donation_id": 1,
//   "agent_id": 2
// }
// =====================================================

export async function assignAgent(
  donation_id,
  agent_id
) {
  const response = await fetch(
    `${API_URL}/agent/assign`,
    {
      method: "PUT",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        donation_id:
          Number(donation_id),

        agent_id:
          Number(agent_id),
      }),
    }
  );

  const data =
    await response.json();

  console.log(
    "ASSIGN AGENT RESPONSE:",
    data
  );

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Assignment Failed"
    );
  }

  return data;
}


// =====================================================
// GET AGENT PROFILE
// Backend:
// GET /agent/{agent_id}
// =====================================================

export async function getAgent(
  agentId
) {
  const response = await fetch(
    `${API_URL}/agent/${agentId}`
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Unable to fetch agent"
    );
  }

  return data;
}


// =====================================================
// UPDATE ONLINE / OFFLINE STATUS
//
// Backend:
// PUT /agent/{agent_id}/online
//
// Body:
// {
//   "is_online": true
// }
// =====================================================

export async function updateOnlineStatus(
  agentId,
  isOnline
) {
  const response = await fetch(
    `${API_URL}/agent/${agentId}/online`,
    {
      method: "PUT",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        is_online:
          Boolean(isOnline),
      }),
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Unable to update online status"
    );
  }

  return data;
}


// =====================================================
// UPDATE AGENT AVAILABILITY
//
// Backend:
// PUT /agent/{agent_id}/availability
//
// Body:
// {
//   "is_available": true
// }
// =====================================================

export async function updateAvailability(
  agentId,
  isAvailable
) {
  const response = await fetch(
    `${API_URL}/agent/${agentId}/availability`,
    {
      method: "PUT",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        is_available:
          Boolean(isAvailable),
      }),
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Unable to update availability"
    );
  }

  return data;
}


// =====================================================
// UPDATE LIVE LOCATION
//
// Backend:
// PUT /agent/{agent_id}/location
//
// Body:
// {
//   "latitude": 16.5062,
//   "longitude": 80.6480
// }
// =====================================================

export async function updateAgentLocation(
  agentId,
  latitude,
  longitude
) {
  const response = await fetch(
    `${API_URL}/agent/${agentId}/location`,
    {
      method: "PUT",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        latitude:
          Number(latitude),

        longitude:
          Number(longitude),
      }),
    }
  );

  const data =
    await response.json();

  console.log(
    "LOCATION UPDATE RESPONSE:",
    data
  );

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Location update failed"
    );
  }

  return data;
}


// =====================================================
// GET AGENT LIVE LOCATION
//
// Backend:
// GET /agent/{agent_id}/location
// =====================================================

export async function getAgentLocation(
  agentId
) {
  const response = await fetch(
    `${API_URL}/agent/${agentId}/location`
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Unable to fetch location"
    );
  }

  return data;
}


// =====================================================
// GET ASSIGNED DONATIONS
//
// Backend:
// GET /agent/{agent_id}/donations
// =====================================================

export async function getAgentDonations(
  agentId
) {
  const response = await fetch(
    `${API_URL}/agent/${agentId}/donations`
  );

  const data =
    await response.json();

  console.log(
    "AGENT DONATIONS RESPONSE:",
    data
  );

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Unable to fetch donations"
    );
  }

  return data;
}


// =====================================================
// GET DONOR LOCATION
//
// Backend:
// GET /agent/donation/{donation_id}/donor-location
// =====================================================

export async function getDonorLocation(
  donationId
) {
  const response = await fetch(
    `${API_URL}/agent/donation/${donationId}/donor-location`
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Unable to fetch donor location"
    );
  }

  return data;
}


// =====================================================
// COLLECT DONATION
//
// NOTE:
// Your current FastAPI agent router does NOT contain:
//
// PUT /agent/{agent_id}/collect/{donation_id}
//
// So this function is kept only if you add that
// endpoint later.
//
// Your existing donation router has:
//
// PUT /donation/{donation_id}/collect
// =====================================================

export async function collectDonation(
  agentId,
  donationId
) {
  const response = await fetch(
    `${API_URL}/donation/${donationId}/collect`,
    {
      method: "PUT",
    }
  );

  const data =
    await response.json();

  console.log(
    "COLLECT DONATION RESPONSE:",
    data
  );

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Collection failed"
    );
  }

  return data;
}


// =====================================================
// DELIVER DONATION
//
// Existing backend endpoint:
//
// PUT /donation/{donation_id}/deliver
// =====================================================

export async function deliverDonation(
  agentId,
  donationId
) {
  const response = await fetch(
    `${API_URL}/donation/${donationId}/deliver`,
    {
      method: "PUT",
    }
  );

  const data =
    await response.json();

  console.log(
    "DELIVER DONATION RESPONSE:",
    data
  );

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Delivery failed"
    );
  }

  return data;
}


// =====================================================
// AUTOMATIC ASSIGNMENT
//
// Backend:
// POST /agent/auto-assign
// =====================================================

export async function autoAssignDonations() {
  const response = await fetch(
    `${API_URL}/agent/auto-assign`,
    {
      method: "POST",
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
        "Automatic assignment failed"
    );
  }

  return data;
}

