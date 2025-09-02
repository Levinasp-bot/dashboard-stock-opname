import { useState, useEffect } from "react";
import {
  signInWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "../firebaseConfig";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";

// 🎨 Warna utama
const primaryColor = "#0066B3";

// Container utama
const Container = styled.div`
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, ${primaryColor}, #005599, #003366);
  padding: 20px;
`;

// Card login
const Card = styled.div`
  background: white;
  padding: 40px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  width: 100%;
  max-width: 420px;
`;

// Judul
const Title = styled.h1`
  text-align: center;
  color: ${primaryColor};
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 8px;
`;

// Subjudul
const Subtitle = styled.p`
  text-align: center;
  color: #666;
  font-size: 14px;
  margin-bottom: 24px;
`;

// Input
const Input = styled.input`
  width: 100%;
  padding: 12px 14px;
  margin-top: 8px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-size: 14px;
  &:focus {
    outline: none;
    border-color: ${primaryColor};
    box-shadow: 0 0 0 2px rgba(0,102,179,0.2);
  }
`;

// Label
const Label = styled.label`
  font-size: 14px;
  color: #444;
  font-weight: 500;
`;

// Button
const Button = styled.button`
  width: 100%;
  margin-top: 20px;
  padding: 12px;
  background: ${primaryColor};
  color: white;
  font-size: 15px;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  &:hover {
    background: #005599;
    transform: scale(1.02);
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

// Error box
const ErrorBox = styled.div`
  background: #ffe5e5;
  color: #d8000c;
  font-size: 13px;
  padding: 10px;
  border-radius: 8px;
  margin-bottom: 16px;
  text-align: center;
`;

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 🔥 Auto-redirect kalau sudah login
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate("/input");
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await setPersistence(auth, browserLocalPersistence); // simpan sesi di localStorage
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/input");
    } catch (err) {
      setError("Email atau password salah!");
    }
    setLoading(false);
  };

  return (
    <Container>
      <Card>
        <Title>Dashboard Stok Opname</Title>
        <Subtitle>Silakan login untuk melanjutkan</Subtitle>

        {error && <ErrorBox>{error}</ErrorBox>}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: "16px" }}>
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="Masukkan email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: "16px" }}>
            <Label>Password</Label>
            <Input
              type="password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? "Loading..." : "Login"}
          </Button>
        </form>

        <Subtitle style={{ marginTop: "20px" }}>
          Belum punya akun?{" "}
          <a
            href="https://wa.me/6289697301893" 
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: primaryColor, fontWeight: "600", textDecoration: "none" }}
          >
            Hubungi admin
          </a>
        </Subtitle>

      </Card>
    </Container>
  );
}
