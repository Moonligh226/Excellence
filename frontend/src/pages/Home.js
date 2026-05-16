import { Button } from "@mui/material";
import { useState } from "react";
import StepForm from "../components/StepForm";

export default function Home() {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ padding: 40 }}>
      <Button
        variant="contained"
        size="large"
        onClick={() => setOpen(true)}
      >
        Déposer un dossier
      </Button>

      <StepForm open={open} setOpen={setOpen} />
    </div>
  );
}