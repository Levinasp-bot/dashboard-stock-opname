import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import InputForm from "./pages/Input";
import Dashboard from "./pages/Dashboard";
import PrivateRoute from "./PrivateRoute";
import Layout from "./components/Layout"; // wrapper yg mengatur Sidebar + Content

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman Login */}
        <Route path="/" element={<Login />} />

        {/* Halaman Input */}
        <Route
          path="/input"
          element={
            <PrivateRoute>
              <Layout>
                <InputForm />
              </Layout>
            </PrivateRoute>
          }
        />

        {/* Halaman Dashboard */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
