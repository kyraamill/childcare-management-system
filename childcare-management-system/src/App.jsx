
import { BrowserRouter, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/login-page";
import AdministratorPage from "./pages/administrator-page";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/administrator" element={<AdministratorPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
