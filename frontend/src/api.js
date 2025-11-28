import axios from "axios";

const api = axios.create({
  baseURL: `${BACKEND_BASE_URI}/api`
});

export default { api };
