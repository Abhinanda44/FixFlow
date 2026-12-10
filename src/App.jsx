import { WorkspaceProvider } from "./context/WorkspaceContext.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";
import "./App.css";

export default function App() {
  return (
    <WorkspaceProvider>
      <AppRoutes />
    </WorkspaceProvider>
  );
}
