import { useState } from "react";
import Navbar from "./components/Navbar";
import HomeExcellence from "./pages/HomeExcellence";
import MesCandidaturesExcellence from "./pages/MesCandidaturesExcellence";
import "./Excellence.css";

function App() {
  const [page, setPage] = useState("home");

  return (
    <>
      <Navbar setPage={setPage} />
      {page === "home" && <HomeExcellence />}
      {page === "mes" && <MesCandidaturesExcellence />}
    </>
  );
}

export default App;