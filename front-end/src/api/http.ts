import axios from "axios";

const API_URL_BASE = "http://localhost:8003";
//"http://localhost:8003";
//import.meta.env.VITE_API_URL;

export const Request = axios.create({
  baseURL: API_URL_BASE,
});
