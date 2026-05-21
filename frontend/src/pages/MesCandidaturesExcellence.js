import { useEffect, useState } from "react";
import API from "../services/api";
import {
  Card, CardContent, CardActions, Button, Typography, Box,
  Chip, Grid, Alert, LinearProgress,
  Dialog, TextField, MenuItem,
} from "@mui/material";
import {
  EmojiEvents, Payment, Visibility, CheckCircle,
  HourglassEmpty, Cancel, Assessment, Download,
} from "@mui/icons-material";
import "../Excellence.css";

/*
   CONFIG STATUTS
 */
const statutConfig = {
  BROUILLON:     { label: "Brouillon",      color: "#6c757d", icon: <HourglassEmpty />, class: "status-brouillon"    },
  SOUMIS:        { label: "Soumis",         color: "#0d6efd", icon: <CheckCircle />,   class: "status-soumis"        },
  PAYE:          { label: "Payé",           color: "#198754", icon: <Payment />,        class: "status-paye"          },
  EN_EVALUATION: { label: "En évaluation",  color: "#ffc107", icon: <Assessment />,    class: "status-en-evaluation" },
  ACCEPTE:       { label: "Accepté",        color: "#28a745", icon: <EmojiEvents />,   class: "status-accepte"       },
  REFUSE:        { label: "Refusé",         color: "#dc3545", icon: <Cancel />,        class: "status-refuse"        },
};

const methodesPaiement = ["Orange Money", "Moov Money", "Wave", "Coris Money"];


/*
   GÉNÉRATION DE LA QUITTANCE
 */
const genererQuittance = ({ dossier, methode, numero, reference, montant = 500 }) => {
  const candidat  = dossier?.candidat ?? {};
  const nom       = `${candidat.prenom ?? ""} ${candidat.nom ?? ""}`.trim() || "Non renseigné";
  const email     = candidat.email     ?? "—";
  const telephone = candidat.telephone ?? "—";
  const titreOeuvre = dossier?.titreOeuvre ?? "—";
  const domaine     = dossier?.domaine     ?? "—";
  const dossierId   = dossier?.id          ?? "—";

  const dateNow = new Date().toLocaleDateString("fr-FR", {
    day: "2-digit", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8"/>
  <title>Quittance — Prix d'Excellence</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:Arial,sans-serif;background:#f0f0f0;display:flex;flex-direction:column;align-items:center;padding:30px 16px}
    .actions{display:flex;gap:12px;margin-bottom:20px}
    .actions button{padding:10px 26px;border:none;border-radius:6px;font-size:14px;font-weight:bold;cursor:pointer}
    .btn-print{background:#1a5f3f;color:#fff}
    .btn-close{background:#777;color:#fff}
    .page{background:#fff;width:620px;border:1px solid #ddd;box-shadow:0 4px 18px rgba(0,0,0,.12)}
    .header{background:#1a5f3f;color:#fff;padding:24px 32px}
    .header .ministry{font-size:10px;opacity:.75;letter-spacing:1px;text-transform:uppercase;margin-bottom:5px}
    .header .title{font-size:17px;font-weight:bold;margin-bottom:2px}
    .header .subtitle{font-size:11px;opacity:.75}
    .body{padding:28px 32px}
    .row{display:flex;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid #eee;margin-bottom:20px}
    .lbl{font-size:10px;color:#999;text-transform:uppercase;letter-spacing:.5px;margin-bottom:3px}
    .val{font-size:13px;font-weight:bold;color:#1a5f3f}
    .val-dark{font-size:13px;font-weight:bold;color:#333}
    .date{font-size:11px;color:#666;text-align:right}
    .montant-box{background:#1a5f3f;border-radius:8px;padding:18px 24px;display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;color:#fff}
    .montant-lbl{font-size:11px;opacity:.8;margin-bottom:4px}
    .montant-val{font-size:28px;font-weight:bold;color:#d4af37}
    .montant-methode{font-size:11px;opacity:.8;margin-top:4px}
    .statut{background:#e8f5e9;border-left:3px solid #2e7d32;border-radius:4px;padding:12px 16px;margin-bottom:20px;font-size:12px;color:#1b5e20}
    .statut strong{display:block;margin-bottom:3px;font-size:13px}
    .section{margin-bottom:18px}
    .section-title{font-size:10px;color:#1a5f3f;text-transform:uppercase;letter-spacing:1px;font-weight:bold;border-bottom:1px solid #e0e0e0;padding-bottom:5px;margin-bottom:10px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 20px}
    .field .lbl{font-size:10px;color:#999;text-transform:uppercase;margin-bottom:2px}
    .field .val{font-size:12px;font-weight:bold;color:#333}
    .full{grid-column:1/-1}
    .footer{border-top:1px solid #eee;padding:14px 32px;display:flex;justify-content:space-between;background:#fafafa}
    .footer-txt{font-size:10px;color:#aaa;line-height:1.7}
    @media print{
      body{background:#fff;padding:0}
      .page{box-shadow:none;border:none;width:100%}
      .actions{display:none}
    }
  </style>
</head>
<body>

  <div class="actions">
    <button class="btn-print" onclick="window.print()">🖨️&nbsp; Imprimer / Enregistrer PDF</button>
    <button class="btn-close" onclick="window.close()">✕&nbsp; Fermer</button>
  </div>

  <div class="page">

    <div class="header">
      <div class="ministry">Ministère en charge de la Recherche Scientifique — Burkina Faso</div>
      <div class="title">Prix d'Excellence de la Recherche Scientifique</div>
      <div class="subtitle">Quittance de paiement</div>
    </div>

    <div class="body">

      <div class="row">
        <div>
          <div class="lbl">Référence de transaction</div>
          <div class="val">${reference ?? "—"}</div>
        </div>
        <div>
          <div class="lbl" style="text-align:right">Date &amp; heure</div>
          <div class="date">${dateNow}</div>
        </div>
      </div>

      <div class="montant-box">
        <div>
          <div class="montant-lbl">Frais de dossier</div>
          <div class="montant-val">${montant.toLocaleString("fr-FR")} FCFA</div>
          <div class="montant-methode">via ${methode}</div>
        </div>
        <div style="font-size:32px;opacity:.6">💳</div>
      </div>

      <div class="statut">
        <strong>✅ Paiement confirmé</strong>
        Numéro : <strong>${numero}</strong> &nbsp;•&nbsp; Méthode : <strong>${methode}</strong>
      </div>

      <div class="section">
        <div class="section-title">Candidat</div>
        <div class="grid">
          <div class="field">
            <div class="lbl">Nom complet</div>
            <div class="val">${nom}</div>
          </div>
          <div class="field">
            <div class="lbl">Téléphone</div>
            <div class="val">${telephone}</div>
          </div>
          <div class="field full">
            <div class="lbl">Email</div>
            <div class="val">${email}</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Dossier</div>
        <div class="grid">
          <div class="field full">
            <div class="lbl">Titre de l'œuvre</div>
            <div class="val">${titreOeuvre}</div>
          </div>
          <div class="field">
            <div class="lbl">Référence dossier</div>
            <div class="val">#${dossierId}</div>
          </div>
        </div>
      </div>

    </div>

    <div class="footer">
      <div class="footer-txt">Ce document tient lieu de quittance officielle.<br>Conservez-le pour vos archives.</div>
      <div class="footer-txt" style="text-align:right">Réf. ${reference ?? "—"}<br>Généré le ${dateNow}</div>
    </div>

  </div>
</body>
</html>`;


  const fenetre = window.open("", "_blank", "width=760,height=960");
  if (!fenetre) {
    alert("Votre navigateur a bloqué l'ouverture de la quittance.\nAutorisez les pop-ups pour ce site puis réessayez.");
    return;
  }
  fenetre.document.write(html);
  fenetre.document.close();
  fenetre.addEventListener("load", () => setTimeout(() => fenetre.print(), 400));
};

/*
   COMPOSANT PRINCIPAL
 */
export default function MesCandidaturesExcellence() {
  const [dossiers,        setDossiers]        = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [openPaiementDialog, setOpenPaiementDialog] = useState(false);
  const [selectedDossier, setSelectedDossier] = useState(null);
  const [methodePaiement, setMethodePaiement] = useState("");
  const [numeroPaiement,  setNumeroPaiement]  = useState("");
  const [paiementLoading, setPaiementLoading] = useState(false);
const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
const [selectedDetails, setSelectedDetails] = useState(null);
  useEffect(() => { fetchDossiers(); }, []);

const ouvrirDetails = (dossier) => {
  setSelectedDetails(dossier);
  setOpenDetailsDialog(true);
};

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

  const ouvrirPaiement = (dossier) => {
    setSelectedDossier(dossier);
    setMethodePaiement("");
    setNumeroPaiement("");
    setOpenPaiementDialog(true);
  };

  const confirmerPaiement = async () => {
    if (!methodePaiement) { alert("Veuillez choisir un mode de paiement."); return; }
    if (!numeroPaiement)  { alert("Veuillez saisir votre numéro de paiement."); return; }

    setPaiementLoading(true);
    try {
      const initResponse = await API.post(`/paiement/initier/${selectedDossier.id}`);
      const { reference } = initResponse.data;

      await new Promise(resolve => setTimeout(resolve, 1500));

      await API.post(`/paiement/confirmer/${selectedDossier.id}`, null, {
        params: { reference, methodePaiement, numeroPaiement },
      });

      setOpenPaiementDialog(false);
      await fetchDossiers();

      /* Génération automatique de la quittance  */
      genererQuittance({
        dossier:   selectedDossier,
        methode:   methodePaiement,
        numero:    numeroPaiement,
        reference: reference,
        montant:   500,
      });

    } catch (e) {
      alert("Erreur lors du paiement : " + (e.response?.data || e.message));
    } finally {
      setPaiementLoading(false);
    }
  };

  /* Ré-imprimer une quittance d'un dossier déjà payé */
  const reimprimerQuittance = (dossier) => {
    genererQuittance({
      dossier:   dossier,
      methode:   dossier.methodePaiement     ?? "—",
      numero:    dossier.numeroPaiement      ?? "—",
      reference: dossier.referenceTransaction ?? "—",
      montant:   500,
    });
  };

  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: "center" }}>Chargement de vos candidatures…</Typography>
      </Box>
    );
  }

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
            const peutPayer = !d.paiementEffectue &&
                              (d.statut === "SOUMIS" || d.statut === "BROUILLON");
            const dejaPaye  = d.paiementEffectue && d.referenceTransaction;

            return (
              <Grid item xs={12} md={6} lg={4} key={d.id}>
                <Card className="card-excellence fade-in">
                  <CardContent>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start", mb: 2 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a5f3f", flex: 1, mr: 1 }}>
                        {d.titreOeuvre || "Sans titre"}
                      </Typography>
                      <Chip label={statut.label} className={`status-badge ${statut.class}`} icon={statut.icon} size="small" />
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ color: "#666" }}><strong>Domaine :</strong> {d.domaine || "—"}</Typography>
                      <Typography variant="body2" sx={{ color: "#666" }}><strong>Volet :</strong> {d.volet || "—"}</Typography>
                      <Typography variant="body2" sx={{ color: "#666" }}><strong>Type :</strong> {d.typeCandidature || "—"}</Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ color: "#666" }}>
                        <strong>Candidat :</strong> {d.candidat?.prenom} {d.candidat?.nom}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "#666" }}>
                        <strong>Email :</strong> {d.candidat?.email}
                      </Typography>
                    </Box>

                    {d.dateDepot && (
                      <Typography variant="caption" sx={{ color: "#999", display: "block", mt: 1 }}>
                        📅 Déposé le : {new Date(d.dateDepot).toLocaleDateString("fr-FR")}
                      </Typography>
                    )}

                    {dejaPaye && (
                      <Box sx={{ mt: 2, p: 1.5, bgcolor: "#d1e7dd", borderRadius: 1 }}>
                        <Typography variant="caption" sx={{ color: "#0f5132", display: "block", fontWeight: 600 }}>
                          ✅ Paiement confirmé
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#0f5132" }}>
                          Réf : <strong>{d.referenceTransaction}</strong>
                        </Typography>
                      </Box>
                    )}
                  </CardContent>

                  <CardActions sx={{ justifyContent: "space-between", px: 2, pb: 2, flexWrap: "wrap", gap: 1 }}>
                    <Button
                      size="small"
                      startIcon={<Visibility />}
                      sx={{ color: "#1a5f3f" }}
                      onClick={() => ouvrirDetails(d)}
                    >
                      Détails
                    </Button>

                    <Box sx={{ display: "flex", gap: 1 }}>
                      {/* Bouton Payer — condition unique */}
                      {peutPayer && (
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<Payment />}
                          onClick={() => ouvrirPaiement(d)}
                          className="btn-excellence"
                        >
                          Payer
                        </Button>
                      )}

                      {/* Bouton Quittance — visible si déjà payé */}
                      {dejaPaye && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Download />}
                          onClick={() => reimprimerQuittance(d)}
                          sx={{ color: "#1a5f3f", borderColor: "#1a5f3f" }}
                        >
                          Quittance
                        </Button>
                      )}
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Légende */}
      <Box sx={{ mt: 4, p: 3, bgcolor: "white", borderRadius: 2, boxShadow: 1 }}>
        <Typography variant="h6" sx={{ mb: 2, color: "#1a5f3f", fontWeight: 700 }}>📊 Légende des statuts</Typography>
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

      {/* ── Dialog Paiement ── */}
      <Dialog
        open={openPaiementDialog}
        onClose={() => !paiementLoading && setOpenPaiementDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <Box sx={{ p: 4 }}>
          <Typography variant="h5" sx={{ mb: 1, color: "#1a5f3f", fontWeight: 700 }}>
            💳 Paiement des frais de dossier
          </Typography>

          {selectedDossier && (
            <Typography variant="body2" sx={{ mb: 2, color: "#666" }}>
              Dossier : <strong>{selectedDossier.titreOeuvre || "Sans titre"}</strong>
            </Typography>
          )}

          <Alert severity="info" sx={{ mb: 3 }}>
            Montant à payer : <strong>500 FCFA</strong> (frais de dossier)
          </Alert>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              select
              label="Mode de paiement *"
              value={methodePaiement}
              onChange={(e) => setMethodePaiement(e.target.value)}
              fullWidth
              disabled={paiementLoading}
            >
              {methodesPaiement.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
            </TextField>

            <TextField
              label={methodePaiement ? `Numéro ${methodePaiement} *` : "Numéro de paiement *"}
              value={numeroPaiement}
              onChange={(e) => setNumeroPaiement(e.target.value.replace(/\D/g, ""))}
              fullWidth
              disabled={paiementLoading}
              inputProps={{ inputMode: "numeric", pattern: "[0-9]*" }}
              helperText="Chiffres uniquement"
            />
          </Box>

          {paiementLoading && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress sx={{ borderRadius: 1 }} />
              <Typography variant="caption" sx={{ color: "#666", mt: 1, display: "block", textAlign: "center" }}>
                Traitement en cours, veuillez patienter…
              </Typography>
            </Box>
          )}

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
            <Button onClick={() => setOpenPaiementDialog(false)} disabled={paiementLoading}>
              Annuler
            </Button>
            <Button
              variant="contained"
              onClick={confirmerPaiement}
              disabled={paiementLoading}
              className="btn-excellence"
              startIcon={<Payment />}
            >
              {paiementLoading ? "Traitement…" : "Confirmer le paiement"}
            </Button>
          </Box>
        </Box>
      </Dialog>
      <Dialog
        open={openDetailsDialog}
        onClose={() => setOpenDetailsDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <Box sx={{ p: 4 }}>
          <Typography variant="h5" sx={{ mb: 2, color: "#1a5f3f", fontWeight: 700 }}>
            📄 Détails du dossier
          </Typography>

          {selectedDetails && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>

              <Typography>
                <strong>Titre :</strong> {selectedDetails.titreOeuvre || "—"}
              </Typography>

              <Typography>
                <strong>Domaine :</strong> {selectedDetails.domaine || "—"}
              </Typography>

              <Typography>
                <strong>Volet :</strong> {selectedDetails.volet || "—"}
              </Typography>

              <Typography>
                <strong>Type :</strong> {selectedDetails.typeCandidature || "—"}
              </Typography>

              <Typography>
                <strong>Candidat :</strong> {selectedDetails.candidat?.prenom} {selectedDetails.candidat?.nom}
              </Typography>

              <Typography>
                <strong>Email :</strong> {selectedDetails.candidat?.email || "—"}
              </Typography>

              <Typography>
                <strong>Téléphone :</strong> {selectedDetails.candidat?.telephone || "—"}
              </Typography>

              <Typography>
                <strong>Statut :</strong> {statutConfig[selectedDetails.statut]?.label}
              </Typography>

              {selectedDetails.dateDepot && (
                <Typography>
                  <strong>Date dépôt :</strong> {new Date(selectedDetails.dateDepot).toLocaleDateString("fr-FR")}
                </Typography>
              )}

            </Box>
          )}

          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
            <Button onClick={() => setOpenDetailsDialog(false)}>
              Fermer
            </Button>
          </Box>
        </Box>
      </Dialog>

    </Box>

  );
}