import axios from "axios";
import { IP, PORT} from "@env";
import * as WebBrowser from 'expo-web-browser';

const URL= `http://${IP}:${PORT}`;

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

export const githubApi = async()=>{
    try {
        // const result = await axios.get(`${URL}/auth/github`);
        const result = await WebBrowser.openAuthSessionAsync(`${URL}/auth/github`); 
        return result.data;
    } catch (error) {
        console.error(error);
    }
};