
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";
  import { initializeApiServices } from './admin/api/initializeApi';
  import { ensureValidToken } from './admin/api/refreshToken';

  // Initialize generated OpenAPI client (sets BASE and TOKEN hooks)
  initializeApiServices();

  // Check and refresh token on app load if needed
  ensureValidToken().catch(console.error);

  createRoot(document.getElementById("root")!).render(<App />);
  