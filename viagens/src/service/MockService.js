import axios from "axios";
import { IP, PORT } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";

const URL = `http://${IP}:${PORT}`;

const getAuthToken = async () => {
    return await AsyncStorage.getItem("@acessToken");
};

export const getAllPackages = async () => {
    const token = await getAuthToken();
    try {
        const response = await axios.get(
            `${URL}/mock/packages`,
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data || [];
    } catch (error) {
        console.error("Erro ao buscar pacotes:", error.response?.data || error.message);
        return [];
    }
};

export const getRandomPackages = async (count = 5) => {
    const token = await getAuthToken();
    try {
        const response = await axios.get(
            `${URL}/mock/packages/random`,
            {
                params: { count },
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data || [];
    } catch (error) {
        console.error("Erro ao buscar pacotes aleatórios:", error.response?.data || error.message);
        return [];
    }
};

export const getPackageById = async (id) => {
    const token = await getAuthToken();
    try {
        const response = await axios.get(
            `${URL}/mock/packages/${id}`,
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar pacote:", error.response?.data || error.message);
        return null;
    }
};

export const searchPackages = async (query) => {
    const token = await getAuthToken();
    try {
        const response = await axios.get(
            `${URL}/mock/packages/search/${query}`,
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data || [];
    } catch (error) {
        console.error("Erro ao buscar pacotes:", error.response?.data || error.message);
        return [];
    }
};

export const getPackagesByPriceRange = async (minPrice, maxPrice) => {
    const token = await getAuthToken();
    try {
        const response = await axios.get(
            `${URL}/mock/packages/price/${minPrice}/${maxPrice}`,
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data || [];
    } catch (error) {
        console.error("Erro ao buscar pacotes por preço:", error.response?.data || error.message);
        return [];
    }
};


export const purchaseMockPackage = async ({ destination, price, paymentMethod, milesToUse }) => {
    const token = await getAuthToken();
    try {
        const response = await axios.post(
            `${URL}/mock/packages/purchase`,
            {
                destination,
                price,
                paymentMethod,
                milesToUse,
            },
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Erro ao processar compra:", error.response?.data || error.message);
        return { error: error.response?.data?.message || "Erro ao processar a compra" };
    }
};
