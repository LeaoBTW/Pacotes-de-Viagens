import axios from "axios";

const AMADEUS_API_KEY = process.env.AMADEUS_API_KEY || "";
const AMADEUS_API_SECRET = process.env.AMADEUS_API_SECRET || "";
const AMADEUS_BASE_URL = "https://test.api.amadeus.com";

let cachedToken = null;
let tokenExpiry = null;

export const getAmadeusToken = async () => {
    if (cachedToken && tokenExpiry && Date.now() < tokenExpiry) {
        return cachedToken;
    }

    try {
        const response = await axios.post(
            `${AMADEUS_BASE_URL}/v1/security/oauth2/token`,
            new URLSearchParams({
                grant_type: "client_credentials",
                client_id: AMADEUS_API_KEY,
                client_secret: AMADEUS_API_SECRET,
            }),
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
            }
        );

        cachedToken = response.data.access_token;
        tokenExpiry = Date.now() + (response.data.expires_in - 60) * 1000;
        
        return cachedToken;
    } catch (error) {
        console.error("Erro ao obter token Amadeus:", error.response?.data || error.message);
        throw new Error("Falha na autenticação com Amadeus");
    }
};

export const searchFlightOffers = async ({ origin, destination, departureDate, returnDate, adults = 1 }) => {
    try {
        const token = await getAmadeusToken();
        
        const params = {
            originLocationCode: origin,
            destinationLocationCode: destination,
            departureDate,
            adults,
            max: 10,
        };

        if (returnDate) {
            params.returnDate = returnDate;
        }

        const response = await axios.get(`${AMADEUS_BASE_URL}/v2/shopping/flight-offers`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params,
        });

        return response.data.data || [];
    } catch (error) {
        console.error("Erro ao buscar voos:", error.response?.data || error.message);
        return [];
    }
};

export const searchHotelsByCity = async ({ cityCode }) => {
    try {
        const token = await getAmadeusToken();

        const response = await axios.get(`${AMADEUS_BASE_URL}/v1/reference-data/locations/hotels/by-city`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                cityCode,
            },
        });

        return response.data.data || [];
    } catch (error) {
        console.error("Erro ao buscar hotéis:", error.response?.data || error.message);
        return [];
    }
};

export const searchHotelOffers = async ({ hotelIds, checkInDate, checkOutDate, adults = 1 }) => {
    try {
        const token = await getAmadeusToken();

        const response = await axios.get(`${AMADEUS_BASE_URL}/v3/shopping/hotel-offers`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                hotelIds: hotelIds.join(","),
                checkInDate,
                checkOutDate,
                adults,
            },
        });

        return response.data.data || [];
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
    try {
        const [flights, hotels] = await Promise.all([
            searchFlightOffers({ origin, destination, departureDate, returnDate, adults }),
            searchHotelsByCity({ cityCode: destination }),
        ]);

        const hotelIds = hotels.slice(0, 5).map(h => h.hotelId);
        let hotelOffers = [];
        
        if (hotelIds.length > 0 && returnDate) {
            hotelOffers = await searchHotelOffers({
                hotelIds,
                checkInDate: departureDate,
                checkOutDate: returnDate,
                adults,
            });
        }

        const flightPrice = flights[0]?.price?.total ? parseFloat(flights[0].price.total) : 0;
        const hotelPrice = hotelOffers[0]?.offers?.[0]?.price?.total 
            ? parseFloat(hotelOffers[0].offers[0].price.total) 
            : 0;

        return {
            flights: flights.slice(0, 3),
            hotels: hotelOffers.slice(0, 3),
            totalPrice: flightPrice + hotelPrice,
            flightPrice,
            hotelPrice,
            currency: flights[0]?.price?.currency || "BRL",
        };
    } catch (error) {
        console.error("Erro ao criar cotação de pacote:", error);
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

export const searchFlightInspirations = async ({ origin, maxPrice, departureDate }) => {
    try {
        const token = await getAmadeusToken();

        const params = { origin };
        if (maxPrice) params.maxPrice = maxPrice;
        if (departureDate) params.departureDate = departureDate;

        const response = await axios.get(`${AMADEUS_BASE_URL}/v1/shopping/flight-destinations`, {
            headers: { Authorization: `Bearer ${token}` },
            params,
        });

        return response.data.data || [];
    } catch (error) {
        console.error("Erro ao buscar inspirações:", error.response?.data || error.message);
        return [];
    }
};

export const getReadyPackages = async ({ origin = "NCE", maxResults = 10 }) => {
    try {
        // Adiciona um intervalo de datas para a busca para aumentar a chance de encontrar resultados
        const departureDate = "2026-01-01,2026-12-31";
        const inspirations = await searchFlightInspirations({ origin, departureDate });

        if (!inspirations || inspirations.length === 0) {
            console.log("API não retornou resultados, usando dados mockados");
            return getMockPackages(maxResults);
        }

        const packages = inspirations.slice(0, maxResults).map((item, index) => {
            const flightPrice = parseFloat(item.price?.total || 0);
            const hotelPrice = flightPrice * 0.4;
            const totalPrice = flightPrice + hotelPrice;

            return {
                id: `pkg_${index + 1}`,
                origin: item.origin,
                destination: item.destination,
                destinationName: getDestinationName(item.destination),
                departureDate: item.departureDate,
                returnDate: item.returnDate,
                flightPrice: flightPrice,
                hotelPrice: hotelPrice,
                totalPrice: totalPrice,
                currency: item.price?.currency || "BRL",
                type: item.type || "flight",
            };
        });

        return packages;
    } catch (error) {
        console.error("Erro ao buscar pacotes prontos:", error);
        console.log("Usando dados mockados como fallback");
        return getMockPackages(maxResults);
    }
};

const getMockPackages = (maxResults = 10) => {
    const mockPackages = [
        {
            id: "pkg_1",
            origin: "GRU",
            destination: "JFK",
            destinationName: "Nova York",
            departureDate: "2025-02-15",
            returnDate: "2025-02-22",
            flightPrice: 1500.00,
            hotelPrice: 600.00,
            totalPrice: 2100.00,
            currency: "BRL",
            type: "flight",
        },
        {
            id: "pkg_2",
            origin: "GRU",
            destination: "MIA",
            destinationName: "Miami",
            departureDate: "2025-03-10",
            returnDate: "2025-03-17",
            flightPrice: 1200.00,
            hotelPrice: 480.00,
            totalPrice: 1680.00,
            currency: "BRL",
            type: "flight",
        },
        {
            id: "pkg_3",
            origin: "GRU",
            destination: "LIS",
            destinationName: "Lisboa",
            departureDate: "2025-04-05",
            returnDate: "2025-04-15",
            flightPrice: 2000.00,
            hotelPrice: 800.00,
            totalPrice: 2800.00,
            currency: "BRL",
            type: "flight",
        },
        {
            id: "pkg_4",
            origin: "GRU",
            destination: "BUE",
            destinationName: "Buenos Aires",
            departureDate: "2025-02-20",
            returnDate: "2025-02-25",
            flightPrice: 800.00,
            hotelPrice: 320.00,
            totalPrice: 1120.00,
            currency: "BRL",
            type: "flight",
        },
        {
            id: "pkg_5",
            origin: "GRU",
            destination: "CDG",
            destinationName: "Paris",
            departureDate: "2025-05-01",
            returnDate: "2025-05-10",
            flightPrice: 2500.00,
            hotelPrice: 1000.00,
            totalPrice: 3500.00,
            currency: "BRL",
            type: "flight",
        },
        {
            id: "pkg_6",
            origin: "GRU",
            destination: "CUN",
            destinationName: "Cancún",
            departureDate: "2025-03-15",
            returnDate: "2025-03-22",
            flightPrice: 1800.00,
            hotelPrice: 720.00,
            totalPrice: 2520.00,
            currency: "BRL",
            type: "flight",
        },
        {
            id: "pkg_7",
            origin: "GRU",
            destination: "MAD",
            destinationName: "Madrid",
            departureDate: "2025-04-20",
            returnDate: "2025-04-28",
            flightPrice: 2200.00,
            hotelPrice: 880.00,
            totalPrice: 3080.00,
            currency: "BRL",
            type: "flight",
        },
        {
            id: "pkg_8",
            origin: "GRU",
            destination: "SCL",
            destinationName: "Santiago",
            departureDate: "2025-03-05",
            returnDate: "2025-03-12",
            flightPrice: 900.00,
            hotelPrice: 360.00,
            totalPrice: 1260.00,
            currency: "BRL",
            type: "flight",
        },
        {
            id: "pkg_9",
            origin: "GRU",
            destination: "GIG",
            destinationName: "Rio de Janeiro",
            departureDate: "2025-02-10",
            returnDate: "2025-02-14",
            flightPrice: 400.00,
            hotelPrice: 160.00,
            totalPrice: 560.00,
            currency: "BRL",
            type: "flight",
        },
        {
            id: "pkg_10",
            origin: "GRU",
            destination: "SSA",
            destinationName: "Salvador",
            departureDate: "2025-03-01",
            returnDate: "2025-03-07",
            flightPrice: 600.00,
            hotelPrice: 240.00,
            totalPrice: 840.00,
            currency: "BRL",
            type: "flight",
        },
    ];

    return mockPackages.slice(0, maxResults);
};

const getDestinationName = (iataCode) => {
    const destinations = {
        GRU: "São Paulo", CGH: "São Paulo", GIG: "Rio de Janeiro", SDU: "Rio de Janeiro",
        BSB: "Brasília", SSA: "Salvador", FOR: "Fortaleza", REC: "Recife", MAO: "Manaus",
        CWB: "Curitiba", POA: "Porto Alegre", BEL: "Belém", VCP: "Campinas",
        CNF: "Belo Horizonte", FLN: "Florianópolis", JFK: "Nova York", LAX: "Los Angeles",
        MIA: "Miami", ORD: "Chicago", LHR: "Londres", CDG: "Paris", MAD: "Madrid",
        BCN: "Barcelona", LIS: "Lisboa", ROM: "Roma", BUE: "Buenos Aires", SCL: "Santiago",
        LIM: "Lima", BOG: "Bogotá", MEX: "Cidade do México", CUN: "Cancún", DXB: "Dubai",
        BKK: "Bangkok", TYO: "Tóquio", SYD: "Sydney",
    };
    return destinations[iataCode] || iataCode;
};
