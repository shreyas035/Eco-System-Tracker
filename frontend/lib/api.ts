import axios from 'axios';

const fastApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_FASTAPI_URL || 'http://localhost:8000',
});

export async function predictEmission(payload: Record<string, unknown>) {
  const response = await axios.post('/api/recommend', payload);
  return response.data;
}

export async function getRecommendations(payload: Record<string, unknown>) {
  const response = await axios.post('/api/recommend', payload);
  return response.data;
}

export { fastApi };

