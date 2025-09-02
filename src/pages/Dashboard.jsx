import { useEffect, useState } from "react";
import styled from "styled-components";
import { db } from "../firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const primaryColor = "#0066B3";

const Container = styled.div`
  padding: 20px;
  min-height: 100vh;
  background: #f5f7fa;
`;

const SummaryRow = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
`;

const SummaryCard = styled.div`
  flex: 1;
  min-width: 250px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
  text-align: center;
`;

const Title = styled.h2`
  font-size: 16px;
  font-weight: 600;
  color: #444;
  margin-bottom: 10px;
`;

const Value = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: ${primaryColor};
`;

const TableContainer = styled.div`
  flex: 1; /* ✅ isi tinggi penuh */
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.08);
  margin-bottom: 30px;
  overflow: auto;
  max-height: 400px;
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;

  th,
  td {
    border: 1px solid #ddd;
    padding: 8px 12px;
    text-align: left;
    font-size: 14px;
  }

  th {
    background: ${primaryColor};
    color: white;
    position: sticky;
    top: 0;
  }
`;

const BottomRow = styled.div`
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  align-items: stretch; /* ✅ bikin tinggi sama */
`;

const Wide = styled.div`
  flex: 2;
  min-width: 400px;
`;

const Narrow = styled.div`
  flex: 1;
  min-width: 300px;
`;

const Half = styled.div`
  flex: 1;
  min-width: 400px;
  display: flex;
  flex-direction: column;
`;

export default function Dashboard() {
  const [alat, setAlat] = useState([]);
  const [recap, setRecap] = useState([]);

  const totalAlat = alat.filter((a) => a.nama_alat).length;
  const totalTersedia = alat.filter(
    (a) => a.nama_alat && a.status === true
  ).length;
  const layak = alat.filter((a) => a.kondisi > 50).length;
  const tidakLayak = alat.filter((a) => a.kondisi <= 50).length;

  const pieData = [
    { name: "Layak", value: layak },
    { name: "Tidak Layak", value: tidakLayak },
  ];
  const COLORS = ["#4caf50", "#f44336"];

  // State untuk sorting
    const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

    // fungsi handle sort
    const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
        direction = "desc";
    }
    setSortConfig({ key, direction });
    };

    // fungsi sortir data
    const sortedAlat = [...alat].sort((a, b) => {
    if (!sortConfig.key) return 0;

    const aValue = a[sortConfig.key] ?? "";
    const bValue = b[sortConfig.key] ?? "";

    if (typeof aValue === "number" && typeof bValue === "number") {
        return sortConfig.direction === "asc" ? aValue - bValue : bValue - aValue;
    }

    return sortConfig.direction === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const snapshot = await getDocs(collection(db, "gudang_jamrud_selatan"));
        const data = snapshot.docs.map((doc) => doc.data());
        setAlat(data);

        const recapMap = {};
        data.forEach((item) => {
          const jenis = item.nama_alat.split("_")[0].trim();
          if (!recapMap[jenis]) {
            recapMap[jenis] = { total: 0, stok: 0 };
          }
          recapMap[jenis].total += 1;
          if (item.status === true) recapMap[jenis].stok += 1;
        });
        const recapArr = Object.keys(recapMap).map((jenis) => ({
          jenis,
          total: recapMap[jenis].total,
          stok: recapMap[jenis].stok,
        }));
        setRecap(recapArr);
      } catch (err) {
        console.error("Error fetch alat:", err);
      }
    };
    fetchData();
  }, []);

  return (
    <Container>
      {/* === Row 1: Ringkasan === */}
      <SummaryRow>
        <SummaryCard>
          <Title>Total Alat</Title>
          <Value>{totalAlat}</Value>
        </SummaryCard>

        <SummaryCard>
          <Title>Total Alat Tersedia</Title>
          <Value>{totalTersedia}</Value>
        </SummaryCard>
      </SummaryRow>

      {/* === Row 2: Kondisi terkini (tabel + pie chart) === */}
      <BottomRow>
        <Wide>
            <TableContainer style={{ maxHeight: "300px" }}>
            <h3>Kondisi Terkini</h3>
            <StyledTable>
                <thead>
                <tr>
                    <th onClick={() => handleSort("gudang")}>Gudang</th>
                    <th onClick={() => handleSort("nama_alat")}>Nama Alat</th>
                    <th onClick={() => handleSort("kondisi")}>Kondisi</th>
                    <th>Foto</th>
                    <th onClick={() => handleSort("keterangan")}>Keterangan</th>
                    <th onClick={() => handleSort("status")}>Status</th>
                </tr>
                </thead>
                <tbody>
                {sortedAlat.map((a, i) => (
                    <tr key={i}>
                    <td>{a.gudang}</td>
                    <td>{a.nama_alat}</td>
                    <td>{a.kondisi}%</td>
                    <td>
                        {a.foto ? (
                        <img src={a.foto} alt={a.nama_alat} width={60} />
                        ) : (
                        "-"
                        )}
                    </td>
                    <td>{a.keterangan || "-"}</td>
                    <td>{a.status ? "Tersedia" : "Dipakai"}</td>
                    </tr>
                ))}
                </tbody>
            </StyledTable>
            </TableContainer>
        </Wide>

        <Narrow>
            <TableContainer style={{ maxHeight: "300px" }}>
            <h3>Kondisi Alat</h3>
            <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                >
                    {pieData.map((entry, index) => (
                    <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                    />
                    ))}
                </Pie>
                <Tooltip />
                <Legend />
                </PieChart>
            </ResponsiveContainer>
            </TableContainer>
        </Narrow>
        </BottomRow>

      {/* === Row 3: Recap & Log === */}
      <BottomRow>
        <Half>
          <TableContainer>
            <h3>Recap Per Jenis Alat</h3>
            <StyledTable>
              <thead>
                <tr>
                  <th>Jenis Alat</th>
                  <th>Total</th>
                  <th>Stok</th>
                </tr>
              </thead>
              <tbody>
                {recap.map((r, i) => (
                  <tr key={i}>
                    <td>{r.jenis}</td>
                    <td>{r.total}</td>
                    <td>{r.stok}</td>
                  </tr>
                ))}
              </tbody>
            </StyledTable>
          </TableContainer>
        </Half>

        <Half>
          <TableContainer>
            <h3>Log Update Stok</h3>
            <StyledTable>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Gudang</th>
                  <th>Nama Alat</th>
                  <th>Aksi</th>
                  <th>User</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan="5" style={{ textAlign: "center" }}>
                    Data log menyusul...
                  </td>
                </tr>
              </tbody>
            </StyledTable>
          </TableContainer>
        </Half>
      </BottomRow>
    </Container>
  );
}
