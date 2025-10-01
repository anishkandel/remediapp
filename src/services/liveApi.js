import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "";
const MODE = (import.meta.env.VITE_API_MODE || "legacy").toLowerCase(); // "legacy" | "contract"
console.log("API Mode:", MODE);
console.log("Base URL:", BASE);


// Map endpoints based on mode
const PATHS = MODE === "legacy"
  ? {
      signup: "/create_user",
      login: "/get_user",
      listMeds: "/get_medication",     // expects ?userId=...
      upsertMed: "/update_medication", // use action: "create" | "update" | "delete"
      deleteUser: "/delete_user",
      checkInteractions: "/interactions"
      // no dedicated interactions endpoint provided yet; keep in-frontend checker for now
    }
  : {
      signup: "/auth/signup",
      login: "/auth/login",
      listMeds: "/medications",
      createMed: "/medications",
      deleteMed: (id) => `/medications/${id}`,
      checkInteractions: "/interactions/check",
      updateUser: "/users/me",
      changePassword: "/auth/change-password",
    };

const client = axios.create({
  baseURL: BASE,
  timeout: 15000,
  // withCredentials: false
});

client.interceptors.request.use((cfg) => {
  const saved = localStorage.getItem("remedi_user");
  if (saved) {
    const { token } = JSON.parse(saved);
    if (token) cfg.headers.Authorization = `Bearer ${token}`;
  }
  cfg.headers["Content-Type"] = "application/json";
  return cfg;
});

// Centralized error → readable message
function unwrap(err) {
  if (err.response) {
    const { status, data } = err.response;
    const msg = data?.message || data?.error || `HTTP ${status}`;
    throw new Error(msg);
  }
  if (err.request) throw new Error("Network Error (CORS or endpoint unreachable)");
  throw new Error(err.message || "Unknown error");
}

/* ===== Public API ===== */

// Auth
export async function signup({ name, email, password, phone }) {
  try {
    if (MODE === "legacy") {
      const { data } = await client.post(PATHS.signup, {
        Name: name,
        Email: email,
        Hash: password,
        PhoneNumber: phone
      });
      return {
        user: data.user || { id: data.id, name, email, phone },
        token: data.token || "mock-token",
      };
    } else {
      const { data } = await client.post(PATHS.signup, { name, email, password, phone });
      return data;
    }
  } catch (e) { unwrap(e); }
}


export async function login({ email, password }) {
  try {
    if (MODE === "legacy") {
      const { data } = await client.post(PATHS.login, {
        Email: email,
        Hash: password
      });
      return {
        user: data.user || { id: data.id, name: data.name, email, phone: data.phone },
        token: data.token || "mock-token",
      };
    } else {
      const { data } = await client.post(PATHS.login, { email, password });
      return data;
    }
  } catch (e) { unwrap(e); }
}


// Medications
export async function listMeds(userId) {
  try {
    if (MODE === "legacy") {
      const { data } = await client.get(PATHS.listMeds, { params: { userId } });
      return Array.isArray(data) ? data : (data.items || []);
    } else {
      const { data } = await client.get(PATHS.listMeds, { params: { userId } });
      return data;
    }
  } catch (e) { unwrap(e); }
}

export async function createMed(payload) {
  try {
    if (MODE === "legacy") {
      const { data } = await client.post(PATHS.upsertMed, { action: "create", ...payload });
      return data;
    } else {
      const { data } = await client.post(PATHS.createMed, payload);
      return data;
    }
  } catch (e) { unwrap(e); }
}

export async function deleteMed(id) {
  try {
    if (MODE === "legacy") {
      const { data } = await client.post(PATHS.upsertMed, { action: "delete", id });
      return data;
    } else {
      const path = typeof PATHS.deleteMed === "function" ? PATHS.deleteMed(id) : `${PATHS.deleteMed}/${id}`;
      const { data } = await client.delete(path);
      return data;
    }
  } catch (e) { unwrap(e); }
}


// In services/liveApi.js - replace the checkInteractions function
export async function checkInteractions(drugs) {
  // ✅ Don't call backend for single drug - need at least 2 for interactions
  if (!drugs || drugs.length < 2) {
    console.log('Skipping backend check - need at least 2 drugs');
    return fallbackInteractionCheck(drugs);
  }
  
  try {
    if (MODE === "legacy") {
      const { data } = await client.post(PATHS.checkInteractions, { drugs });
      console.log('Backend interactions response:', data);
      
      // Handle the ACTUAL backend response format
     // Handle the ACTUAL backend response format
      if (data.interaction) {
        return [{
          pair: [data.interaction.Drug_A, data.interaction.Drug_B],
          level: data.interaction.Level,
          description: `Interaction between ${data.interaction.Drug_A} and ${data.interaction.Drug_B}`
        }];
      } else if (data.message === "No interaction found") {
        return []; // No interactions
      }
    } else {
      const { data } = await client.post(PATHS.checkInteractions, { drugs });
      return data;
    }
  } catch (e) { 
    console.warn('Backend interaction check failed:', e.message);
    return fallbackInteractionCheck(drugs);
  }
}

// ✅ ADD THIS FUNCTION - fallback interaction checker
function fallbackInteractionCheck(drugs) {
  // You need to import your DDI data here
  const ddi = []; // Replace with your actual ddi_subset.json import
  
  const set = new Set((drugs||[]).map(d=>String(d).trim().toLowerCase()));
  const res = [];
  ddi.forEach(row=>{ 
    const [a,b]=row.pair; 
    if(set.has(a.toLowerCase()) && set.has(b.toLowerCase())) res.push(row); 
  });
  return res;
}

// Profile updates (contract mode only)
export async function updateUser(payload) {
  try {
    if (MODE === "legacy") throw new Error("updateUser not available on legacy API");
    const { data } = await client.patch(PATHS.updateUser, payload);
    return data;
  } catch (e) { unwrap(e); }
}

export async function changePassword({ currentPassword, newPassword }) {
  try {
    if (MODE === "legacy") throw new Error("changePassword not available on legacy API");
    const { data } = await client.post(PATHS.changePassword, { currentPassword, newPassword });
    return data;
  } catch (e) { unwrap(e); }
}
