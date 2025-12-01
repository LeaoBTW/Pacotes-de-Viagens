import axios from "axios";
import { IP, PORT } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";

const URL = `http://${IP}:${PORT}`;

const getAuthToken = async () => {
    return await AsyncStorage.getItem("@acessToken");
};

export const getWallet = async () => {
    const token = await getAuthToken();
    try {
        const result = await axios.get(`${URL}/carteira`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return result.data;
    } catch (error) {
        console.error(error);
    }
};

export const getStatement = async () => {
    const token = await getAuthToken();
    try {
        const result = await axios.get(`${URL}/carteira/extrato`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return result.data;
    } catch (error) {
        console.error(error);
    }
};

export const depositApi = async (amount) => {
    const token = await getAuthToken();
    try {
        const result = await axios.post( `${URL}/carteira/depositar`, { amount }, { headers: { Authorization: `Bearer ${token}` }, }
        );
                    console.log("Service:"+result);
        return result.data;
    } catch (error) {
        console.error(error);
    }
};
