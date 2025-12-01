import axios from "axios";
import { IP, PORT } from "@env";
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

const URL= `http://${IP}:${PORT}`;
const APP_URL = Linking.createURL('/', {scheme: "myapp"})

export {URL};

export const loginApi = async(login, password) =>{
    
    try {
        const result = await axios.post(`${URL}/auth/login`,{
            login, password 
        });
                console.log(result);
        return result.data;
    } catch (error) {
        console.error(error);
    }
};

export const githubApi = async()=>{
    try {
        const authUrl = `${URL}/auth/github?redirect_uri=${encodeURIComponent(APP_URL)}`;
        const result = await WebBrowser.openAuthSessionAsync(authUrl);
        
        if (result.type === 'success') {
            const { queryParams } = Linking.parse(result.url);
            if (queryParams.token) {
                return { accessToken: queryParams.token };
            }
        }
        
        return null;
    } catch (error) {
        console.error("Erro no login com GitHub:", error);
        return null;
    }
};