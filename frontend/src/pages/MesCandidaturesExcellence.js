import { useEffect, useState } from "react";
import API from "../services/api";
import {
  Card, CardContent, CardActions, Button, Typography, Box,
  Chip, Grid, Alert, LinearProgress,
  Dialog, TextField, MenuItem,
} from "@mui/material";
import {
  EmojiEvents, Payment, Visibility, CheckCircle,
  HourglassEmpty, Cancel, Assessment,
} from "@mui/icons-material";
import "../Excellence.css";

/* ─────────────────────────────────────────────
   CONFIG STATUTS
───────────────────────────────────────────── */
const statutConfig = {
  BROUILLON:     { label: "Brouillon",       color: "#6c757d", icon: <HourglassEmpty />, class: "status-brouillon"      },
  SOUMIS:        { label: "Soumis",          color: "#0d6efd", icon: <CheckCircle />,   class: "status-soumis"          },
  PAYE:          { label: "Payé",            color: "#198754", icon: <Payment />,        class: "status-paye"            },
  EN_EVALUATION: { label: "En évaluation",   color: "#ffc107", icon: <Assessment />,    class: "status-en-evaluation"   },
  ACCEPTE:       { label: "Accepté",         color: "#28a745", icon: <EmojiEvents />,   class: "status-accepte"         },
  REFUSE:        { label: "Refusé",          color: "#dc3545", icon: <Cancel />,        class: "status-refuse"          },
};

/* ─────────────────────────────────────────────
   MÉTHODES DE PAIEMENT
───────────────────────────────────────────── */
const methodesPaiement = ["Orange Money", "Moov Money", "Wave", "Coris Money"];

/* ─────────────────────────────────────────────
   COMPOSANT PRINCIPAL
───────────────────────────────────────────── */
export default function MesCandidaturesExcellence() {
  const [dossiers, setDossiers] = useState([]);
  const [loading,  setLoading]  = useState(true);

  /* ── État dialog paiement ── */
  const [openPaiementDialog, setOpenPaiementDialog] = useState(false);
  const [selectedDossierId,  setSelectedDossierId]  = useState(null);
  const [methodePaiement,    setMethodePaiement]    = useState("");
  const [numeroPaiement,     setNumeroPaiement]     = useState("");
  const [paiementLoading,    setPaiementLoading]    = useState(false);

  useEffect(() => { fetchDossiers(); }, []);

  const fetchDossiers = async () => {
    try {
      const res = await API.get("/dossiers");
      setDossiers(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  /* ── Ouvrir le dialog de paiement ── */
  const ouvrirPaiement = (id) => {
    setSelectedDossierId(id);
    setMethodePaiement("");
    setNumeroPaiement("");
    setOpenPaiementDialog(true);
  };

  /* ── Confirmer le paiement ── */
  const confirmerPaiement = async () => {
    if (!methodePaiement) { alert("Veuillez choisir un mode de paiement."); return; }
    if (!numeroPaiement)  { alert("Veuillez saisir votre numéro de paiement."); return; }

    setPaiementLoading(true);
    try {
      /* 1. Initier */
      const initResponse = await API.post(`/paiement/initier/${selectedDossierId}`);
      const { reference } = initResponse.data;

      /* 2. Simulation réseau */
      await new Promise(resolve => setTimeout(resolve, 1500));

      /* 3. Confirmer */
      await API.post(`/paiement/confirmer/${selectedDossierId}`, null, {
        params: { reference, methodePaiement, numeroPaiement },
      });

      alert("Paiement effectué avec succès !");
      setOpenPaiementDialog(false);
      fetchDossiers();
    } catch (e) {
      alert("Erreur lors du paiement : " + (e.response?.data || e.message));
    } finally {
      setPaiementLoading(false);
    }
  };

  /* ── Chargement initial ── */
  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: "center" }}>Chargement de vos candidatures…</Typography>
      </Box>
    );
  }

  /* ════════════════════════════════════
     RENDU
  ════════════════════════════════════ */
  return (
    <Box sx={{ p: 4, minHeight: "100vh" }}>
      <Box className="hero-section" sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>📋 Mes Candidatures</Typography>
        <Typography variant="h6">Suivez l'état d'avancement de vos dossiers</Typography>
      </Box>

      {dossiers.length === 0 ? (
        <Alert severity="info" sx={{ maxWidth: 600, mx: "auto" }}>
          Vous n'avez pas encore de candidature. Cliquez sur "Déposer un dossier" pour commencer.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {dossiers.map((d) => {
            const statut    = statutConfig[d.statut] || statutConfig.BROUILLON;
            /* Afficher le bouton Payer si non encore payé ET statut éligible */
            const peutPayer = !d.paiementEffectue &&
                              (d.statut === "SOUMIS" || d.statut === "BROUILLON");

            return (
              <Grid item xs={12} md={6} lg={4} key={d.id}>
                <Card className="card-excellence fade-in">
                  <CardContent>
                    {/* Titre + statut */}
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start", mb: 2 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a5f3f", flex: 1 }}>
                        {d.titreOeuvre || "Sans titre"}
                      </Typography>
                      <Chip
                        label={statut.label}
                        className={`status-badge ${statut.class}`}
                        icon={statut.icon}
                        size="small"
                      />
                    </Box>

                    {/* Candidature */}
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ color: "#666" }}>
                        <strong>Domaine :</strong> {d.domaine || "-"}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "#666" }}>
                        <strong>Volet :</strong> {d.volet || "-"}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "#666" }}>
                        <strong>Type :</strong> {d.typeCandidature || "-"}
                      </Typography>
                    </Box>

                    {/* Candidat */}
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ color: "#666" }}>
                        <strong>Candidat :</strong> {d.candidat?.nom} {d.candidat?.prenom}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "#666" }}>
                        <strong>Email :</strong> {d.candidat?.email}
                      </Typography>
                    </Box>

                    {/* Date dépôt */}
                    {d.dateDepot && (
                      <Typography variant="caption" sx={{ color: "#999", display: "block", mt: 1 }}>
                        📅 Déposé le : {new Date(d.dateDepot).toLocaleDateString("fr-FR")}
                      </Typography>
                    )}

                    {/* Confirmation paiement */}
                    {d.paiementEffectue && d.referenceTransaction && (
                      <Box sx={{ mt: 2, p: 1, bgcolor: "#d1e7dd", borderRadius: 1 }}>
                        <Typography variant="caption" sx={{ color: "#0f5132" }}>
                          ✓ Paiement effectué – Réf : {d.referenceTransaction}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>

                  <CardActions sx={{ justifyContent: "space-between", px: 2, pb: 2 }}>
                    <Button size="small" startIcon={<Visibility />} sx={{ color: "#1a5f3f" }}>
                      Détails
                    </Button>

                    {/* ✅ Un seul bouton Payer, condition unifiée */}
                    {peutPayer && (
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<Payment />}
                        onClick={() => ouvrirPaiement(d.id)}
                        className="btn-excellence"
                      >
                        Payer
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Légende des statuts */}
      <Box sx={{ mt: 4, p: 3, bgcolor: "white", borderRadius: 2, boxShadow: 1 }}>
        <Typography variant="h6" sx={{ mb: 2, color: "#1a5f3f", fontWeight: 700 }}>
          📊 Légende des statuts
        </Typography>
        <Grid container spacing={2}>
          {Object.entries(statutConfig).map(([key, config]) => (
            <Grid item xs={12} sm={6} md={4} key={key}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Chip label={config.label} className={`status-badge ${config.class}`} icon={config.icon} size="small" />
                <Typography variant="caption" sx={{ color: "#666" }}>
                  {key === "BROUILLON"     && "Dossier non finalisé"}
                  {key === "SOUMIS"        && "En attente de paiement"}
                  {key === "PAYE"          && "Paiement confirmé"}
                  {key === "EN_EVALUATION" && "En cours d'évaluation"}
                  {key === "ACCEPTE"       && "Candidature retenue"}
                  {key === "REFUSE"        && "Candidature non retenue"}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* ══════════════════════════════
          DIALOG – Paiement
      ══════════════════════════════ */}
      <Dialog
        open={openPaiementDialog}
        onClose={() => setOpenPaiementDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <Box sx={{ p: 4 }}>
          <Typography variant="h5" sx={{ mb: 2, color: "#1a5f3f", fontWeight: 700 }}>
            💳 Paiement des frais de dossier
          </Typography>
          <Alert severity="info" sx={{ mb: 3 }}>
            Montant à payer : <strong>500 FCFA</strong> (frais de dossier)
          </Alert>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {/* Choix de la méthode */}
            <TextField
              select
              label="Mode de paiement *"
              value={methodePaiement}
              onChange={(e) => setMethodePaiement(e.target.value)}
              fullWidth
            >
              {methodesPaiement.map(m => (
                <MenuItem key={m} value={m}>{m}</MenuItem>
              ))}
            </TextField>

            {/* Numéro */}
            <TextField
              label={methodePaiement ? `Numéro ${methodePaiement} *` : "Numéro de paiement *"}
              value={numeroPaiement}
              onChange={(e) => setNumeroPaiement(e.target.value.replace(/\D/g, ""))}
              fullWidth
              inputProps={{ inputMode: "numeric", pattern: "[0-9]*" }}
              helperText="Chiffres uniquement"
            />
          </Box>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
            <Button onClick={() => setOpenPaiementDialog(false)} disabled={paiementLoading}>
              Annuler
            </Button>
            <Button
              variant="contained"
              onClick={confirmerPaiement}
              disabled={paiementLoading}
              className="btn-excellence"
            >
              {paiementLoading ? "Traitement…" : "Confirmer le paiement"}
            </Button>
          </Box>

          {paiementLoading && <Box className="spinner-excellence" sx={{ mt: 2 }} />}
        </Box>
      </Dialog>
    </Box>
  );
}