import { useState, useEffect } from "react";
import styled from "styled-components";
import { db } from "../firebaseConfig";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";

// 🎨 Warna utama
const primaryColor = "#0066B3";

// ===== Styled Components =====
const Container = styled.div`
   min-height: 100vh;
   width: 100%;
   background: #0066B3;
   padding: 20px;
   display: flex;
   justify-content: center;
   align-items: flex-start;
`;


const Card = styled.div`
  background: white;
  width: 100%;
  max-width: 700px;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.1);
`;

const Title = styled.h1`
  font-size: 22px;
  font-weight: 700;
  color: ${primaryColor};
  margin-bottom: 20px;
  text-align: center;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #444;
`;

const Select = styled.select`
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #ccc;
  font-size: 14px;
  margin-bottom: 16px;
  &:focus {
    outline: none;
    border-color: ${primaryColor};
    box-shadow: 0 0 0 2px rgba(0,102,179,0.2);
  }
`;

const Input = styled.input`
   width: 97%;
   padding: 12px;
   border-radius: 8px;
   border: 1px solid #ccc;
   font-size: 14px;
   margin-bottom: 16px;
   white-space: nowrap;        
   overflow: hidden;           
   text-overflow: ellipsis;    
   &:focus {
     outline: none;
     border-color: ${primaryColor};
     box-shadow: 0 0 0 2px rgba(0,102,179,0.2);
   }
`;

const Button = styled.button`
  padding: 12px 18px;
  border-radius: 8px;
  border: none;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  background: ${props => props.secondary ? "#eee" : primaryColor};
  color: ${props => props.secondary ? "#333" : "white"};
  &:hover {
    background: ${props => props.secondary ? "#ddd" : "#005599"};
  }
`;

const Row = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;

// ===== Component =====
export default function InputForm() {
  const [gudangList, setGudangList] = useState([]);
  const [alatOptions, setAlatOptions] = useState([]);
  const [formData, setFormData] = useState({
    tipe: "Check in",
    gudang: "",
    alatList: [
      { namaAlat: "", kondisi: "", foto: null }
    ]
  });

  const toLabel = (id) => id.replace(/_/g, " ");               // "gudan_jamrud_selatan" -> "gudan jamrud selatan"
  const toId = (label) => label.trim().toLowerCase().replace(/\s+/g, "_"); // "Gudan Jamrud Selatan" -> "gudan_jamrud_selatan"

  // Ambil daftar gudang dari dokumen indeks
  useEffect(() => {
    const fetchGudangFromIndex = async () => {
      try {
        const ref = doc(db, "meta", "gudang_index");
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const raw = snap.data()?.list || [];
          setGudangList(raw.map(toLabel)); // tampilkan versi ada spasinya
        } else {
          console.warn("Dokumen meta/gudang_index tidak ditemukan.");
        }
      } catch (e) {
        console.error("Error ambil indeks gudang:", e);
      }
    };
    fetchGudangFromIndex();
  }, []);


  useEffect(() => {
    const fetchAlat = async () => {
      if (!formData.gudang) {
        setAlatOptions([]);
        return;
      }
      try {
        // Pastikan nama gudang sesuai dengan format koleksi Firestore
        const collName = formData.gudang.trim().toLowerCase().replace(/\s+/g, "_");
        
        const snapshot = await getDocs(collection(db, collName));
        const alatNames = snapshot.docs
          .map((doc) => doc.data()?.nama_alat) // pakai optional chaining biar aman
          .filter(Boolean) // buang undefined/null
          .sort(); // opsional, biar urut alfabet
        setAlatOptions(alatNames);
      } catch (e) {
        console.error("Error ambil alat:", e);
        setAlatOptions([]);
      }
    };
    fetchAlat();
  }, [formData.gudang]);

  // handle perubahan di alatList
  const handleAlatChange = (index, field, value) => {
    const updatedAlat = [...formData.alatList];
    updatedAlat[index][field] = value;
    setFormData({ ...formData, alatList: updatedAlat });
  };


  // tambah field alat baru
  const addAlat = () => {
    setFormData({
      ...formData,
      alatList: [...formData.alatList, { namaAlat: "", kondisi: "", foto: null }]
    });
  };

  // submit form
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Data dikirim:", formData);
    alert("Form berhasil dikirim (cek console.log)");
    // TODO: simpan ke Firestore
  };

  return (
    <Container>
      <Card>
        <Title>Input Stok Opname</Title>
        <form onSubmit={handleSubmit}>
          {/* Dropdown Check in/out */}
          <Label>Tipe</Label>
          <Select
            value={formData.tipe}
            onChange={(e) => setFormData({ ...formData, tipe: e.target.value })}
          >
            <option value="Check in">Check in</option>
            <option value="Check out">Check out</option>
          </Select>

          {/* Dropdown gudang */}
          <Label>Gudang</Label>
          <Select
            value={formData.gudang}
            onChange={(e) => {
              const gudangBaru = e.target.value;

              // reset formData.alatList & alatOptions
              setFormData({
                ...formData,
                gudang: gudangBaru,
                alatList: [{ namaAlat: "", kondisi: "", foto: null }],
              });
              setAlatOptions([]); // kosongkan dulu, nanti akan diisi ulang oleh useEffect fetchAlat
            }}
          >
            <option value="">-- Pilih Gudang --</option>
            {gudangList.map((g, i) => (
              <option key={i} value={g}>
                {g}
              </option>
            ))}
          </Select>


          {/* Daftar alat */}
          {formData.alatList.map((alat, index) => (
            <div key={index} style={{ border: "1px solid #ddd", padding: "16px", borderRadius: "12px", marginBottom: "16px" }}>
              <Label>Nama Alat</Label>
              <Select
                    value={alat.namaAlat}
                    onChange={(e) => handleAlatChange(index, "namaAlat", e.target.value)}
                >
                    <option value="">-- Pilih Alat --</option>
                    {alatOptions.map((nama, i) => (
                    <option key={i} value={nama}>{nama}</option>
                    ))}
                </Select>

              <Label>Kondisi (%)</Label>
              <Input
                type="number"
                placeholder="Masukkan kondisi alat"
                value={alat.kondisi}
                onChange={(e) => handleAlatChange(index, "kondisi", e.target.value)}
              />

              <Label>Foto</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handleAlatChange(index, "foto", e.target.files[0])}
              />
            </div>
          ))}

          {/* Tombol tambah alat */}
          <Row>
            <Button type="button" secondary onClick={addAlat}>+ Tambah Alat</Button>
            <Button type="submit">Simpan</Button>
          </Row>
        </form>
      </Card>
    </Container>
  );
}
