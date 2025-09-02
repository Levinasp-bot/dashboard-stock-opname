import { useState } from "react";
import Sidebar from "./Sidebar";
import styled from "styled-components";

const Content = styled.div`
  min-height: 100vh;
  width: 100%;
  background: #0066B3; /* background biru full */
  padding: 20px;
  transition: margin-left 0.3s ease;
  margin-left: ${(props) => (props.sidebarOpen ? "220px" : "0")};

  @media (max-width: 768px) {
    margin-left: 0; /* di mobile konten full */
  }
`;

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <Content sidebarOpen={sidebarOpen}>{children}</Content>
    </>
  );
}
