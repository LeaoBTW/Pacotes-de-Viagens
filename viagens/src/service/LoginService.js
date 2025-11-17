import api from "./api";
import { IP } from "@env";

const URL= `http://${IP}:8901`;

export const loginApi = async(login, password) =>{
    try {
        const result = await api.post(`${URL}/auth/login`,{
            login, password 
        });
        return result.data;
    } catch (error) {
        console.error(error);
    }
};
export const refreshTokenApi = async(refreshToken) =>{
    try {
        const result = await api.post(`${URL}/auth/refresh`,{
            refreshToken
        });
        return result.data;
    } catch (error) {
        console.error(error);
    }
};