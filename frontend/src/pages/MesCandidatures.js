import { useEffect, useState } from "react";
import API from "../services/api";
import { Card, Button } from "@mui/material";

export default function MesCandidatures() {
  const [dossiers, setDossiers] = useState([]);

  useEffect(() => {
    fetchDossiers();
  }, []);

  const fetchDossiers = async () => {
    try {
      const res = await API.get("/dossiers");
      setDossiers(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const payer = async (id) => {
    await API.put(`/dossiers/payer/${id}`);
    fetchDossiers();
  };

  return (
    <div style={{ padding: 40 }}>
      {dossiers.map((d) => (
        <Card key={d.id} style={{ padding: 20, margin: 10 }}>
          <h3>{d.titreOeuvre}</h3>
          <p>Statut : {d.statut}</p>

          <Button onClick={() => payer(d.id)}>
            Payer
          </Button>
        </Card>
      ))}
    </div>
  );
}