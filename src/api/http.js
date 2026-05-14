import axios from "axios";
import { API_BASE_URL } from "@/config/env";

export const host = API_BASE_URL;
const http = axios.create({
    baseURL:host
})

http.interceptors.request.use((config)=>{
    const { intercept=true } = config;
    if(!intercept) return config;
    const token = localStorage.getItem("chatToken")
    if (token) config.headers.Authorization=`Bearer ${token}`;
    return config;
})

export default http
