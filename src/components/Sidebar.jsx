import { NavLink, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { useState } from "react";

// 🎨 Warna utama
const primaryColor = "#0066B3";

// Sidebar container
const SidebarContainer = styled.div`
  height: 100vh;
  width: 220px;
  background: ${primaryColor};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px 10px;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
  position: fixed;
  top: 0;
  left: ${(props) => (props.open ? "0" : "-240px")};
  transition: left 0.3s ease;
  z-index: 1000;
`;

// Tombol hamburger
const Hamburger = styled.button`
  position: fixed;
  top: 15px;
  left: 15px;
  background: white;
  border: none;
  border-radius: 6px;
  padding: 8px 10px;
  cursor: pointer;
  font-size: 20px;
  z-index: 1100;
`;

// Overlay gelap
const Overlay = styled.div`
  display: ${(props) => (props.open ? "block" : "none")};
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  z-index: 900;
`;

// Menu button
const MenuButton = styled(NavLink)`
  display: block;
  padding: 12px 16px;
  margin-bottom: 10px;
  background: white;
  color: ${primaryColor};
  font-weight: 600;
  border-radius: 8px;
  text-decoration: none;
  text-align: center;
  transition: all 0.2s ease;

  &.active {
    background: #e6f2fa;
    border: 2px solid white;
  }

  &:hover {
    background: #f0f8ff;
  }
`;

// Logout button
const LogoutButton = styled.button`
  margin-bottom: 40px; /* agak ke atas */
  padding: 12px 16px;
  background: white;
  color: ${primaryColor};
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  text-align: center;
  transition: all 0.2s ease;

  &:hover {
    background: #f0f8ff;
  }
`;

export default function Sidebar({ open, setOpen }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <>
      <Overlay open={open} onClick={() => setOpen(false)} />
      <Hamburger onClick={() => setOpen(!open)}>☰</Hamburger>

      <SidebarContainer open={open}>
        <div>
          <MenuButton to="/input" onClick={() => setOpen(false)}>
            Input
          </MenuButton>
          <MenuButton to="/dashboard" onClick={() => setOpen(false)}>
            Dashboard
          </MenuButton>
        </div>
        <LogoutButton onClick={handleLogout}>Logout</LogoutButton>
      </SidebarContainer>
    </>
  );
}