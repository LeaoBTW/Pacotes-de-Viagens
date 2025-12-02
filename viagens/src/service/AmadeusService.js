import axios from "axios";
import { IP, PORT } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";

const URL = `http://${IP}:${PORT}`;

const getAuthToken = async () => {
    return await AsyncStorage.getItem("@acessToken");
};

export const searchFlightOffers = async ({ origin, destination, departureDate, returnDate, adults = 1 }) => {
    const token = await getAuthToken();
    try {
        const response = await axios.post(
            `${URL}/amadeus/flights`,
            {
                origin,
                destination,
                departureDate,
                returnDate,
                adults,
            },
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data || [];
    } catch (error) {
        console.error("Erro ao buscar voos:", error.response?.data || error.message);
        return [];
    }
};

export const searchHotelsByCity = async ({ cityCode }) => {
    const token = await getAuthToken();
    try {
        const response = await axios.post(
            `${URL}/amadeus/hotels`,
            { cityCode },
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data || [];
    } catch (error) {
        console.error("Erro ao buscar hotéis:", error.response?.data || error.message);
        return [];
    }
};

export const searchHotelOffers = async ({ hotelIds, checkInDate, checkOutDate, adults = 1 }) => {
    const token = await getAuthToken();
    try {
        const response = await axios.post(
            `${URL}/amadeus/hotel-offers`,
            {
                hotelIds,
                checkInDate,
                checkOutDate,
                adults,
            },
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data || [];
    } catch (error) {
        console.error("Erro ao buscar ofertas de hotéis:", error.response?.data || error.message);
        return [];
    }
};

export const getPackageQuote = async ({
    origin,
    destination,
    departureDate,
    returnDate,
    adults = 1,
}) => {
    const token = await getAuthToken();
    try {
        const response = await axios.post(
            `${URL}/amadeus/quote`,
            {
                origin,
                destination,
                departureDate,
                returnDate,
                adults,
            },
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Erro ao criar cotação de pacote:", error.response?.data || error.message);
        throw error;
    }
};

export const convertToMiles = (price) => {
    return Math.round(price * 10);
};

export const convertToCurrency = (miles) => {
    return miles / 10;
};

export const calculateMixedPayment = (totalPrice, milesToUse, availableMiles) => {
    const maxMilesToUse = Math.min(milesToUse, availableMiles);
    const moneyFromMiles = convertToCurrency(maxMilesToUse);
    const remainingMoney = Math.max(0, totalPrice - moneyFromMiles);

    return {
        milesToUse: maxMilesToUse,
        moneyToPay: remainingMoney,
        discount: moneyFromMiles,
    };
};

export const purchaseExternalPackage = async ({
    destination,
    totalPrice,
    paymentMethod,
    milesToUse,
    flightPrice,
    hotelPrice,
}) => {
    const token = await getAuthToken();
    try {
        const response = await axios.post(
            `${URL}/amadeus/purchase`,
            {
                destination,
                totalPrice,
                paymentMethod,
                milesToUse,
                flightPrice,
                hotelPrice,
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

/**
 * Busca pacotes de viagem prontos (sem precisar fazer busca)
 */
export const getReadyPackages = async ({ origin = "GRU", maxResults = 10 } = {}) => {
    const token = await getAuthToken();
    try {
        const response = await axios.get(
            `${URL}/amadeus/packages`,
            {
                params: { origin, maxResults },
                headers: { Authorization: `Bearer ${token}` },
            }
        );
        return response.data || [];
    } catch (error) {
        console.error("Erro ao buscar pacotes prontos:", error.response?.data || error.message);
        return [];
    }
};
