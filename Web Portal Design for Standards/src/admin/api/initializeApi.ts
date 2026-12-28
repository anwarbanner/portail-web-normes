import { OpenAPI } from './generated/core/OpenAPI';

export function initializeApiServices() {
  // Point generated service paths (which already include '/api/...') to the backend.
  // En prod/Docker : '' → URL relative → proxy Nginx vers le backend
  // En dev local  : définir VITE_API_BASE=http://localhost:8080 dans .env.local
  OpenAPI.BASE = import.meta.env.VITE_API_BASE ?? '';
  
  // Define how the token should be fetched for requests automatically
  OpenAPI.TOKEN = async () => {
    const raw = localStorage.getItem('adm_session');
    if (raw) {
      try {
        const session = JSON.parse(raw);
        return session?.token || '';
      } catch (e) {
        return '';
      }
    }
    return '';
  };
}
