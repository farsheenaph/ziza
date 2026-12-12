import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

export async function uploadCsv(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post("/campaign/upload", formData);
  return response.data;
}

export async function sendTestEmail(payload) {
  const response = await api.post("/campaign/test-email", payload);
  return response.data;
}

export async function startCampaign(payload) {
  const response = await api.post("/campaign/send", payload);
  return response.data;
}

export async function getCampaignStatus(campaignId) {
  const response = await api.get(`/campaign/status/${campaignId}`);
  return response.data;
}
