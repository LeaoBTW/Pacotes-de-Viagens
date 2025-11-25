import axios from "axios";
import { IP } from "@env";

const URL= `http://${IP}:8901`;

export {URL};

export const loginApi = async(login, password) =>{
    try {
        const result = await axios.post(`${URL}/auth/login`,{
            login, password 
        });
        return result.data;
    } catch (error) {
        console.error(error);
    }
};
export const refreshTokenApi = async(refreshToken) =>{
    try {
        const result = await axios.post(`${URL}/auth/refresh`,{
            refreshToken
        });
        return result.data;
    } catch (error) {
        console.error(error);
    }
};