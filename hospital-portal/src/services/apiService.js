const API_BASE_URL = "http://localhost:8000";
 // Or your actual API port

/**
 * Submits patient details for an eligibility check.
 * @param {object} eligibilityPayload - The patient and service details.
 * @returns {Promise<object>} A promise that resolves with the API response.
 */
export const submitEligibilityCheck = async (eligibilityPayload) => {
  console.log("POST /eligibility_check with payload:", JSON.stringify(eligibilityPayload, null, 2));

  try {
    const response = await fetch(`${API_BASE_URL}/eligibility_check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eligibilityPayload),
    });

    if (!response.ok) {
      // Handle HTTP errors like 4xx or 5xx
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error submitting eligibility check:", error);
    throw error; // Re-throw the error to be handled by the calling code
  }
};


/**
 * Submits documents for pre-authorization.
 * @param {object} preAuthPayload - The pre-authorization details.
 * @returns {Promise<object>} A promise that resolves with the API response.
 */
export const submitPreAuthorization = async (preAuthPayload) => {
  // The request is to send memberId instead of eligibilityRequestId.
  // We will transform the payload here.
  const { eligibilityRequestId, ...rest } = preAuthPayload;
  const payloadToSend = {
    RequestId: eligibilityRequestId, // Assuming eligibilityRequestId holds the memberId
    ...rest,
  };
  console.log("POST /pre_auth with payload:", JSON.stringify(payloadToSend, null, 2));

  try {
    const response = await fetch(`${API_BASE_URL}/pre_auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payloadToSend),
    });

    if (!response.ok) {
      // Handle HTTP errors like 4xx or 5xx
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error submitting pre-authorization:", error);
    throw error; // Re-throw the error to be handled by the calling code
  }
};
/**
 * Fetch request details (eligibility + documents)
 */
export const getRequestDetails = async (requestId) => {
  console.log("GET /request/" + requestId);

  try {
    const response = await fetch(`${API_BASE_URL}/request/${requestId}`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // ⭐ IMPORTANT: Ensure BACKEND returns { documents: [...] }
    return {
      documents: data.documents || []
    };

  } catch (error) {
    console.error("Error fetching request details:", error);
    throw error;
  }
};


