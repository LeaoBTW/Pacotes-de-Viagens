import axios from "axios";
import { IP, PORT } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = `http://${IP}:${PORT}`;

const getAuthToken = async () => {
    return await AsyncStorage.getItem("@acessToken");
};

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use(async (config) => {
    const token = await getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});


async function getAll() {
  try {
    const response = await api.get('/packages');
    return response.data;
  } catch (error) {
    console.error("Erro ao buscar pacotes:", error);
    return [];
  }
}

async function getById(id) {
    try {
        const response = await api.get(`/packages/${id}`);
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar pacote:", error);
        return null;
    }
}

async function create(pkg) {
    try {
        const response = await api.post('/packages', pkg);
        return response.data;
    } catch (error) {
        console.error("Erro ao criar pacote:", error);
        return null;
    }
}

async function update(id, updates) {
    try {
        const response = await api.put(`/packages/${id}`, updates);
        return response.data;
    } catch (error) {
        console.error("Erro ao atualizar pacote:", error);
        return null;
    }
}

async function remove(id) {
    try {
        await api.delete(`/packages/${id}`);
        return true;
    } catch (error) {
        console.error("Erro ao remover pacote:", error);
        return false;
    }
}

async function purchase(purchaseDetails) {
    try {
        const response = await api.post('/packages/purchase', purchaseDetails);
        return response.data;
    } catch (error) {
        console.error("Erro ao comprar pacote:", error.response.data);
        return { error: error.response.data.message || "Erro ao processar a compra." };
    }
}

async function getHistory() {
    try {
        const response = await api.get('/history');
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar histórico:", error);
        return [];
    }
}

async function cancelPurchase(id) {
    try {
        const response = await api.post(`/history/cancel/${id}`);
        return response.data;
    } catch (error) {
        console.error("Erro ao cancelar compra:", error.response?.data);
        return { error: error.response?.data?.message || "Erro ao cancelar compra." };
    }
}

export default {
  getAll,
  getById,
  create,
  update,
  remove,
  purchase,
  getHistory,
  cancelPurchase,
};
