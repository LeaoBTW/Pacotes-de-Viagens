import axios from "axios";

const MOCK_API_URL = process.env.MOCK_API_URL || "http://localhost:3001";

export const getAllPackages = async () => {
    try {
        const response = await axios.get(`${MOCK_API_URL}/packages`);
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar pacotes:", error.message);
        return [];
    }
};

export const getPackageById = async (id) => {
    try {
        const response = await axios.get(`${MOCK_API_URL}/packages/${id}`);
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar pacote:", error.message);
        return null;
    }
};

export const getRandomPackages = async (count = 5) => {
    try {
        const response = await axios.get(`${MOCK_API_URL}/packages/random`, {
            params: { count }
        });
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar pacotes aleatórios:", error.message);
        return [];
    }
};

export const getRandomPackage = async () => {
    try {
        const response = await axios.get(`${MOCK_API_URL}/packages/random/1`);
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar pacote aleatório:", error.message);
        return null;
    }
};

export const searchPackages = async (query) => {
    try {
        const response = await axios.get(`${MOCK_API_URL}/packages`, {
            params: { q: query }
        });
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar pacotes:", error.message);
        return [];
    }
};

export const getPackagesByPriceRange = async (minPrice, maxPrice) => {
    try {
        const response = await axios.get(`${MOCK_API_URL}/packages`, {
            params: {
                price_gte: minPrice,
                price_lte: maxPrice
            }
        });
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar pacotes por preço:", error.message);
        return [];
    }
};
