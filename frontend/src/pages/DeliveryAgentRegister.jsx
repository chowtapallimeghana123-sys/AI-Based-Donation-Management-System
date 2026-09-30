const API_URL = "http://127.0.0.1:8000";


// =====================================
// AGENT LOGIN
// =====================================

export async function loginAgent(email, password) {

  const response = await fetch(
    `${API_URL}/agent/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
    {
      method: "POST",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Login Failed");
  }

  return data;
}


// =====================================
// REGISTER AGENT
// =====================================

export async function registerAgent(agent) {

  const response = await fetch(

    `${API_URL}/agent/register?full_name=${encodeURIComponent(agent.full_name)}&email=${encodeURIComponent(agent.email)}&phone=${encodeURIComponent(agent.phone)}&password=${encodeURIComponent(agent.password)}`,

    {
      method: "POST",
    }

  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Registration Failed");
  }

  return data;
}


// =====================================
// GET AGENT PROFILE
// =====================================

export async function getAgent(agentId) {

  const response = await fetch(
    `${API_URL}/agent/${agentId}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error("Unable to fetch agent");
  }

  return data;
}


// =====================================
// UPDATE AGENT LOCATION
// =====================================

export async function updateAgentLocation(
  agentId,
  latitude,
  longitude
) {

  const response = await fetch(

    `${API_URL}/agent/${agentId}/location?latitude=${latitude}&longitude=${longitude}`,

    {
      method: "PUT",
    }

  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Unable to update location");
  }

  return data;
}


// =====================================
// GET LIVE LOCATION
// =====================================

export async function getAgentLocation(agentId) {

  const response = await fetch(
    `${API_URL}/agent/${agentId}/location`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error("Unable to fetch live location");
  }

  return data;
}
function DeliveryAgentRegister(){

  return (

    <div>
      Delivery Agent Register
    </div>

  );

}


export default DeliveryAgentRegister;