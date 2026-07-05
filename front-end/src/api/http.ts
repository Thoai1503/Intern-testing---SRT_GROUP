import axios from "axios";

const API_URL_BASE = import.meta.env.API_URL;

export const Request = axios.create({
  baseURL: API_URL_BASE,
});
