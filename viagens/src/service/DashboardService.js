import axios from "axios";
import { IP, PORT } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";

const URL = `http://${IP}:${PORT}`;

const getAuthToken = async () => {
    return await AsyncStorage.getItem("@acessToken");
};

export const getDashboardStats = async (period = 'all') => {
    const token = await getAuthToken();
    try {
        const params = period !== 'all' ? { period } : {};
        const response = await axios.get(
            `${URL}/dashboard/stats`,
            {
                params,
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Erro ao buscar estatísticas:", error.response?.data || error.message);
        return null;
    }
};
