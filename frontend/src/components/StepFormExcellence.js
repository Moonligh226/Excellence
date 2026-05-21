import {
  Stepper, Step, StepLabel,
  Button, TextField, MenuItem,
  Dialog, Typography, Box, Alert, IconButton
} from "@mui/material";

import {
  Person, Badge, Description,
  School, AttachFile, CheckCircle, Delete
} from "@mui/icons-material";

import { useState } from "react";
import API from "../services/api";
import "../Excellence.css";

/*
   ÉTAPES  (type de prix et paiement supprimés)
 */
const steps = [
  { label: "Identité",       icon: <Person />      },
  { label: "Identification", icon: <Badge />        },
  { label: "Candidature",    icon: <Description />  },
  { label: "Documents",      icon: <AttachFile />   },
  { label: "Pièces jointes", icon: <School />       },
  { label: "Récapitulatif",  icon: <CheckCircle />  },
];

const domaines = [
  "Sciences de la Santé",
  "Sciences et Technologies",
  "Sciences Agricoles et Environnementales",
  "Sciences Juridiques, Politiques, et de l'Administration",
  "Sciences Économiques et de Gestion",
  "Sciences de l'Homme et de la Société",
  "Lettres, Langues, Arts et Communication",
  "Sciences de l'Éducation et de la Formation",
];

const volets = [
  "Innovation scientifique à fort impact sociétal potentiel",
  "Excellence en recherche fondamentale",
  "Recherche interdisciplinaire et collaborative",
  "Innovations numériques et technologies émergentes",
  "Lettres, sciences humaines, sociales et gouvernances",
];

/*
   COMPOSANT PRINCIPAL
 */
export default function StepFormExcellence({ open, setOpen, onSuccess }) {
  const [activeStep, setActiveStep] = useState(0);
  const [loading,    setLoading]    = useState(false);
  const [isEditing,  setIsEditing]  = useState(false); // true quand on revient du récap via "Modifier"

  /* ── État principal du formulaire ── */
  const [formData, setFormData] = useState({
    nom: "", prenom: "", sexe: "", dateNaissance: "",
    nationalite: "", email: "", telephone: "", adresse: "",
    typePiece: "", numeroPiece: "", dateExpiration: "",
    typeCandidature: "", domaine: "", volet: "",
    titreOeuvre: "", datePublication: "",
    resume: "", lettreMotivation: "",
    diplomes: [], certifications: [], experiences: [],
  });

  /*  État publications  */
  const [publications,            setPublications]            = useState([]);
  const [openPublicationsDialog,  setOpenPublicationsDialog]  = useState(false);
  const [currentPublication,      setCurrentPublication]      = useState({ libelle: "", url: "", annee: "" });

  /* État dialog formation */
  const [openFormationDialog, setOpenFormationDialog] = useState(false);
  const [formationType,       setFormationType]       = useState("");
  const [currentFormation,    setCurrentFormation]    = useState({
    intitule: "", dateDebut: "", dateFin: "", lieu: "", details: "", fichier: null,
  });

  /*
     HANDLERS GÉNÉRALES
  */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  /* Téléphone : chiffres uniquement */
  const handlePhoneChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "");
    setFormData(prev => ({ ...prev, telephone: digits }));
  };

  /* Upload de fichier */
  const handleFile = (e) => {
    const { name, files } = e.target;
    if (files && files[0]) setFormData(prev => ({ ...prev, [name]: files[0] }));
  };

  /* Suppression d'un fichier uploadé */
  const removeFile = (name) => {
    setFormData(prev => ({ ...prev, [name]: null }));
  };

  /*
     HANDLE FORMATION
   */
  const handleFormationChange = (e) => {
    const { name, value } = e.target;
    setCurrentFormation(prev => ({ ...prev, [name]: value }));
  };

  const handleFormationFile = (e) => {
    setCurrentFormation(prev => ({ ...prev, fichier: e.target.files[0] }));
  };

  const openFormationForm = (type) => {
    setFormationType(type);
    setCurrentFormation({ intitule: "", dateDebut: "", dateFin: "", lieu: "", details: "", fichier: null });
    setOpenFormationDialog(true);
  };

  const addFormation = () => {
    if (!currentFormation.intitule) { alert("Veuillez renseigner l'intitulé"); return; }
    const key = formationType === "diplome" ? "diplomes"
              : formationType === "certification" ? "certifications"
              : "experiences";
    setFormData(prev => ({ ...prev, [key]: [...prev[key], { ...currentFormation, id: Date.now() }] }));
    setOpenFormationDialog(false);
  };

  const removeFormation = (type, id) => {
    const key = type === "diplome" ? "diplomes"
              : type === "certification" ? "certifications"
              : "experiences";
    setFormData(prev => ({ ...prev, [key]: prev[key].filter(item => item.id !== id) }));
  };

  /*
     HANDLE PUBLICATIONS
  */
  const handlePublicationChange = (e) => {
    const { name, value } = e.target;
    setCurrentPublication(prev => ({ ...prev, [name]: value }));
  };

  const addPublication = () => {
    if (!currentPublication.libelle) { alert("Veuillez renseigner le libellé"); return; }
    setPublications(prev => [...prev, { ...currentPublication, id: Date.now() }]);
    setCurrentPublication({ libelle: "", url: "", annee: "" });
  };

  const removePublication = (id) => setPublications(prev => prev.filter(p => p.id !== id));

  /*
     VALIDATION PAR ÉTAPE
   */
  const validateStep = () => {
    if (activeStep === 0) {
      if (!formData.nom || !formData.prenom || !formData.email) {
        alert("Veuillez remplir Nom, Prénom et Email.");
        return false;
      }
      if (!formData.email.includes("@")) {
        alert("L'adresse e-mail doit contenir le caractère '@'.");
        return false;
      }
      return true;
    }
    if (activeStep === 1) {
      if (!formData.typePiece || !formData.numeroPiece) {
        alert("Veuillez remplir les champs obligatoires.");
        return false;
      }
      return true;
    }
    if (activeStep === 2) {
      if (!formData.domaine || !formData.volet || !formData.titreOeuvre) {
        alert("Veuillez remplir les champs obligatoires (Domaine, Volet, Titre).");
        return false;
      }
      return true;
    }
    if (activeStep === 4) {
      /* Fichiers obligatoires */
      const required = [

        { key: "ficheCandidatureSignee", label: "Fiche de candidature signée" },
        { key: "fiche",                label: "Photocopie pièce d'identité" },
        { key: "lettreSoutien",        label: "Lettre de soutien institution" },
        { key: "lettreReco",           label: "Lettre de recommandation" },
        { key: "cv",                   label: "CV" },
        { key: "photo",                label: "Photo d'identité" },
        { key: "formulaireMinistre",   label: "Formulaire adressé au Ministre" },
      ];
      const missing = required.filter(r => !formData[r.key]).map(r => r.label);
      if (missing.length > 0) {
        alert(`Pièces jointes obligatoires manquantes :\n• ${missing.join("\n• ")}`);
        return false;
      }
      return true;
    }
    return true;
  };

  const next = () => { if (validateStep()) setActiveStep(prev => prev + 1); };
  const back = () => setActiveStep(prev => prev - 1);

  /*
     SOUMISSION
  */
  const submitDossier = async () => {
    setLoading(true);
    try {
      const fd = new FormData();

      /* Champs texte */
      const textFields = [
        "nom","prenom","sexe","dateNaissance","nationalite","email","telephone","adresse",
        "typePiece","numeroPiece","dateExpiration",
        "typeCandidature","domaine","volet","titreOeuvre","datePublication",
        "resume","lettreMotivation",
      ];
      textFields.forEach(k => { if (formData[k]) fd.append(k, formData[k]); });

      /* Publications en JSON */
      if (publications.length > 0) fd.append("publications", JSON.stringify(publications));

      /* Fichiers */
      const fileFields = [
        "fiche","lettreReco","attestationSci","cv","photo",
        "quittance","ficheCandidatureSignee","certificatResidence",
        "formulaireMinistre","lettreSoutien","attestationParticipation",
      ];
      fileFields.forEach(f => { if (formData[f]) fd.append(f, formData[f]); });

      /* Création du dossier */
      const response = await API.post("/dossiers-complet", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const dossierId  = response.data.id;
      const candidatId = response.data.candidat?.id;   // pour renseigner candidat_id dans Formation

      /* Envoi des formations (diplômes / certifications / expériences) */
      const allFormations = [
        ...formData.diplomes.map(f => ({ ...f, type: "Diplôme" })),
        ...formData.certifications.map(f => ({ ...f, type: "Certification" })),
        ...formData.experiences.map(f => ({ ...f, type: "Expérience" })),
      ];

      for (const formation of allFormations) {
        const ffd = new FormData();
        ffd.append("dossierId", dossierId);
        if (candidatId) ffd.append("candidatId", candidatId);   // corrige candidat_id null
        ffd.append("type", formation.type);
        ffd.append("intitule", formation.intitule);
        if (formation.dateDebut) ffd.append("dateDebut", formation.dateDebut);
        if (formation.dateFin)   ffd.append("dateFin",   formation.dateFin);
        if (formation.lieu)      ffd.append("lieu",      formation.lieu);
        if (formation.details) {
          ffd.append("details",     formation.details);   // alias Java côté service
          ffd.append("description", formation.details);   // corrige description null en BDD
        }
        if (formation.fichier) ffd.append("fichier", formation.fichier);
        await API.post("/formations", ffd, { headers: { "Content-Type": "multipart/form-data" } });
      }

      alert("Dossier soumis avec succès ! Allez dans 'Mes Candidatures' pour effectuer le paiement.");
      handleClose();
      if (onSuccess) onSuccess();
    } catch (e) {
      console.error(e);
      alert("Erreur : " + (e.response?.data || e.message));
    } finally {
      setLoading(false);
    }
  };

  /* Fermeture + reset */
  const handleClose = () => {
    setOpen(false);
    setActiveStep(0);
    setFormData({
      nom: "", prenom: "", sexe: "", dateNaissance: "",
      nationalite: "", email: "", telephone: "", adresse: "",
      typePiece: "", numeroPiece: "", dateExpiration: "",
      typeCandidature: "", domaine: "", volet: "",
      titreOeuvre: "", datePublication: "",
      resume: "", lettreMotivation: "",
      diplomes: [], certifications: [], experiences: [],
    });
    setPublications([]);
  };

  /*
     COMPOSANT UPLOAD (avec bouton suppr.)
   */
  const FileUploadField = ({ name, label, required = false, accept = ".pdf,.jpg,.jpeg,.png" }) => (
    <Box
      sx={{
        p: 2,
        border: `2px dashed ${formData[name] ? "#28a745" : required ? "#dc3545" : "#d0d0d0"}`,
        borderRadius: 2,
        textAlign: "center",
        bgcolor: formData[name] ? "#f0fff4" : "white",
        transition: "all 0.2s",
      }}
    >
      <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
        {label}{required && <span style={{ color: "#dc3545" }}> *</span>}
      </Typography>

      {formData[name] ? (
        /* Fichier déjà choisi -- nom + bouton supprimer */
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, flexWrap: "wrap" }}>
          <Typography variant="caption" sx={{ color: "#28a745", fontWeight: 600 }}>
            ✓ {formData[name].name}
          </Typography>
          <IconButton
            size="small"
            color="error"
            onClick={() => removeFile(name)}
            title="Supprimer ce fichier"
          >
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      ) : (
        /* Pas encore de fichier -- bouton upload */
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            component="label"
            sx={{ color: "#1a5f3f", borderColor: "#1a5f3f" }}
          >
            📎 Choisir un fichier
            <input type="file" hidden name={name} accept={accept} onChange={handleFile} />
          </Button>
          <Typography variant="caption" sx={{ color: "#999" }}>
            {accept.replace(/\./g, "").toUpperCase().replace(/,/g, " / ")} – max 10 Mo
          </Typography>
        </Box>
      )}
    </Box>
  );

  /*
     RENDU
  */
  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="lg" className="form-excellence">
      <Box sx={{ p: 4 }}>
        <Typography variant="h4" sx={{ mb: 3, color: "#1a5f3f", fontWeight: 700, textAlign: "center" }}>
          Prix d'Excellence de la Recherche Scientifique
        </Typography>

        {/* Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }} alternativeLabel>
          {steps.map((s, index) => (
            <Step key={s.label} completed={index < activeStep}>
              <StepLabel
                StepIconComponent={() => (
                  <Box
                    sx={{
                      width: 50, height: 50, borderRadius: "50%",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 24,
                      bgcolor: index === activeStep ? "#1a5f3f" : index < activeStep ? "#28a745" : "#e0e0e0",
                      color: index <= activeStep ? "white" : "#999",
                      border: index === activeStep ? "4px solid rgba(26,95,63,0.3)" : "none",
                      transition: "all 0.3s",
                      boxShadow: index === activeStep ? "0 0 0 8px rgba(26,95,63,0.1)" : "none",
                      transform: index === activeStep ? "scale(1.1)" : "scale(1)",
                    }}
                  >
                    {index < activeStep ? "✓" : s.icon}
                  </Box>
                )}
              >
                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: index === activeStep ? 700 : 600,
                    color: index === activeStep ? "#1a5f3f" : index < activeStep ? "#28a745" : "#999",
                    mt: 1,
                  }}
                >
                  {s.label}
                </Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {/*
            ÉTAPE 1 – Identité
         */}
        {activeStep === 0 && (
          <Box className="fade-in">
            <Typography variant="h6" sx={{ mb: 2, color: "#1a5f3f" }}>Informations personnelles</Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2 }}>
              <TextField label="Nom *" name="nom" fullWidth value={formData.nom} onChange={handleChange} required />
              <TextField label="Prénom *" name="prenom" fullWidth value={formData.prenom} onChange={handleChange} required />
              <TextField select label="Sexe" name="sexe" fullWidth value={formData.sexe} onChange={handleChange}>
                <MenuItem value="M">Masculin</MenuItem>
                <MenuItem value="F">Féminin</MenuItem>
              </TextField>
              <TextField
                label="Date de naissance" name="dateNaissance" type="date" fullWidth
                value={formData.dateNaissance} onChange={handleChange} InputLabelProps={{ shrink: true }}
              />
              <TextField label="Nationalité" name="nationalite" fullWidth value={formData.nationalite} onChange={handleChange} />
              <TextField
                label="Email *" name="email" type="email" fullWidth
                value={formData.email} onChange={handleChange} required
                error={formData.email !== "" && !formData.email.includes("@")}
                helperText={formData.email !== "" && !formData.email.includes("@") ? "L'email doit contenir '@'" : ""}
              />
              <TextField
                label="Téléphone" name="telephone" fullWidth
                value={formData.telephone} onChange={handlePhoneChange}
                inputProps={{ inputMode: "numeric", pattern: "[0-9]*" }}
                helperText="Chiffres uniquement"
              />
              <Box sx={{ gridColumn: "1 / -1" }}>
                <TextField label="Adresse" name="adresse" fullWidth value={formData.adresse} onChange={handleChange} />
              </Box>
            </Box>
          </Box>
        )}

        {/*
            ÉTAPE 2 – Identification
        */}
        {activeStep === 1 && (
          <Box className="fade-in">
            <Typography variant="h6" sx={{ mb: 2, color: "#1a5f3f" }}>Pièce d'identité</Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              CNIB, CIB-AES, Passeport ou Carte consulaire en cours de validité
            </Alert>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2 }}>
              <TextField select label="Type de pièce *" name="typePiece" fullWidth value={formData.typePiece} onChange={handleChange} required>
                <MenuItem value="CNIB">CNIB</MenuItem>
                <MenuItem value="CIB-AES">CIB-AES</MenuItem>
                <MenuItem value="Passeport">Passeport</MenuItem>
                <MenuItem value="Carte consulaire">Carte consulaire</MenuItem>
              </TextField>
              <TextField label="Numéro *" name="numeroPiece" fullWidth value={formData.numeroPiece} onChange={handleChange} required />
              <TextField
                label="Date d'expiration" name="dateExpiration" type="date" fullWidth
                value={formData.dateExpiration} onChange={handleChange} InputLabelProps={{ shrink: true }}
              />
            </Box>
          </Box>
        )}

        {/*
            ÉTAPE 3 – Candidature  (ex-étape 4, type de prix supprimé)
        */}
        {activeStep === 2 && (
          <Box className="fade-in">
            <Typography variant="h6" sx={{ mb: 2, color: "#1a5f3f" }}>Détails de la candidature</Typography>
            <Box sx={{ display: "grid", gap: 2 }}>
              <TextField select name="typeCandidature" label="Type de candidature" fullWidth value={formData.typeCandidature} onChange={handleChange}>
                <MenuItem value="Individuelle">Individuelle</MenuItem>
                <MenuItem value="Equipe">Équipe</MenuItem>
              </TextField>
              <TextField select name="domaine" label="Domaine *" fullWidth value={formData.domaine} onChange={handleChange} required>
                {domaines.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>
              <TextField select name="volet" label="Volet *" fullWidth value={formData.volet} onChange={handleChange} required>
                {volets.map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}
              </TextField>
              <TextField label="Titre de l'œuvre *" name="titreOeuvre" fullWidth value={formData.titreOeuvre} onChange={handleChange} required />
              <TextField
                label="Date de publication" name="datePublication" type="date" fullWidth
                value={formData.datePublication} onChange={handleChange} InputLabelProps={{ shrink: true }}
              />
            </Box>
          </Box>
        )}

        {/*
            ÉTAPE 4 – Documents écrits
         */}
        {activeStep === 3 && (
          <Box className="fade-in">
            <Typography variant="h6" sx={{ mb: 2, color: "#1a5f3f" }}>Documents écrits</Typography>
            <Alert severity="warning" sx={{ mb: 2 }}>Le résumé doit faire 500 mots maximum</Alert>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <TextField
                label="Résumé de l'œuvre (500 mots max)"
                name="resume" fullWidth multiline rows={6}
                value={formData.resume} onChange={handleChange}
                helperText={`${formData.resume.split(" ").filter(w => w).length} / 500 mots`}
              />
              <TextField
                label="Motivation"
                name="lettreMotivation" fullWidth multiline rows={4}
                value={formData.lettreMotivation} onChange={handleChange}
              />

              {/* Diplômes */}
              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Diplômes</Typography>
                  <Button variant="outlined" size="small" onClick={() => openFormationForm("diplome")} sx={{ color: "#1a5f3f", borderColor: "#1a5f3f" }}>
                    + Ajouter un diplôme
                  </Button>
                </Box>
                {formData.diplomes.map(d => (
                  <Box key={d.id} sx={{ p: 2, mb: 1, bgcolor: "#f8f9fa", borderRadius: 1, display: "flex", justifyContent: "space-between" }}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{d.intitule}</Typography>
                      <Typography variant="caption">{d.lieu} • {d.dateDebut} – {d.dateFin}</Typography>
                      {d.details && <Typography variant="caption" sx={{ display: "block", color: "#666" }}>{d.details}</Typography>}
                    </Box>
                    <Button size="small" color="error" onClick={() => removeFormation("diplome", d.id)}>Supprimer</Button>
                  </Box>
                ))}
              </Box>

              {/* Certifications */}
              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Certifications</Typography>
                  <Button variant="outlined" size="small" onClick={() => openFormationForm("certification")} sx={{ color: "#1a5f3f", borderColor: "#1a5f3f" }}>
                    + Ajouter une certification
                  </Button>
                </Box>
                {formData.certifications.map(c => (
                  <Box key={c.id} sx={{ p: 2, mb: 1, bgcolor: "#f8f9fa", borderRadius: 1, display: "flex", justifyContent: "space-between" }}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.intitule}</Typography>
                      <Typography variant="caption">{c.lieu} • {c.dateDebut} – {c.dateFin}</Typography>
                    </Box>
                    <Button size="small" color="error" onClick={() => removeFormation("certification", c.id)}>Supprimer</Button>
                  </Box>
                ))}
              </Box>

              {/* Expériences */}
              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Expériences professionnelles</Typography>
                  <Button variant="outlined" size="small" onClick={() => openFormationForm("experience")} sx={{ color: "#1a5f3f", borderColor: "#1a5f3f" }}>
                    + Ajouter une expérience
                  </Button>
                </Box>
                {formData.experiences.map(e => (
                  <Box key={e.id} sx={{ p: 2, mb: 1, bgcolor: "#f8f9fa", borderRadius: 1, display: "flex", justifyContent: "space-between" }}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{e.intitule}</Typography>
                      <Typography variant="caption">{e.lieu} • {e.dateDebut} – {e.dateFin}</Typography>
                    </Box>
                    <Button size="small" color="error" onClick={() => removeFormation("experience", e.id)}>Supprimer</Button>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        )}

        {/*
            ÉTAPE 5 – Pièces jointes
         */}
        {activeStep === 4 && (
          <Box className="fade-in">
            <Typography variant="h6" sx={{ mb: 2, color: "#1a5f3f" }}>Pièces jointes requises</Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Formats acceptés : PDF, JPG, PNG – Taille max : 10 Mo par fichier. Les champs <strong>*</strong> sont obligatoires.
            </Alert>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2 }}>
              {/* Obligatoires */}

              <FileUploadField name="ficheCandidatureSignee" label="Fiche de candidature signée"     required />
              <FileUploadField name="fiche"                  label="Photocopie pièce d'identité"     required />
              <FileUploadField name="formulaireMinistre"     label="Formulaire adressé au Ministre"  required />
              <FileUploadField name="lettreSoutien"          label="Lettre de soutien institution"   required />
              <FileUploadField name="lettreReco"             label="Lettre de recommandation"        required />
              <FileUploadField name="cv"                     label="CV (2 pages max)"                required />
              <FileUploadField name="photo"                  label="Photo d'identité"                required />

              {/* Optionnels */}
              <FileUploadField name="certificatResidence"    label="Certificat de résidence (non-nationaux)" />
              <FileUploadField name="attestationParticipation" label="Attestation de participation" />

              {/* Liste des publications → pop-up dédié */}
              <Box
                sx={{
                  p: 2,
                  border: "2px dashed #d0d0d0",
                  borderRadius: 2,
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600 }}>Liste des publications</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setOpenPublicationsDialog(true)}
                  sx={{ color: "#1a5f3f", borderColor: "#1a5f3f" }}
                >
                   Gérer les publications ({publications.length})
                </Button>
                {publications.length > 0 && (
                  <Typography variant="caption" sx={{ color: "#28a745" }}>
                    ✓ {publications.length} publication(s) renseignée(s)
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        )}

        {/*
            ÉTAPE 6 – Récapitulatif complet
         */}
        {activeStep === 5 && (
          <Box className="fade-in">
            <Typography variant="h6" sx={{ mb: 2, color: "#1a5f3f" }}>Récapitulatif de votre candidature</Typography>
            <Box sx={{ bgcolor: "#f8f9fa", p: 3, borderRadius: 2 }}>

              {/* Identité */}
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1, color: "#1a5f3f" }}> Informations personnelles</Typography>
              <Typography>Nom : {formData.nom} {formData.prenom}</Typography>
              <Typography>Sexe : {formData.sexe === "M" ? "Masculin" : formData.sexe === "F" ? "Féminin" : "-"}</Typography>
              <Typography>Date de naissance : {formData.dateNaissance || "-"}</Typography>
              <Typography>Nationalité : {formData.nationalite || "-"}</Typography>
              <Typography>Email : {formData.email}</Typography>
              <Typography>Téléphone : {formData.telephone || "-"}</Typography>
              <Typography>Adresse : {formData.adresse || "-"}</Typography>

              {/* Pièce d'identité */}
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: "#1a5f3f" }}>🪪 Pièce d'identité</Typography>
              <Typography>Type : {formData.typePiece}</Typography>
              <Typography>Numéro : {formData.numeroPiece}</Typography>
              <Typography>Date d'expiration : {formData.dateExpiration || "-"}</Typography>

              {/* Candidature */}
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: "#1a5f3f" }}> Candidature</Typography>
              <Typography>Type : {formData.typeCandidature || "-"}</Typography>
              <Typography>Domaine : {formData.domaine}</Typography>
              <Typography>Volet : {formData.volet}</Typography>
              <Typography>Titre de l'œuvre : {formData.titreOeuvre}</Typography>
              <Typography>Date de publication : {formData.datePublication || "-"}</Typography>

              {/* Documents écrits */}
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: "#1a5f3f" }}> Documents écrits</Typography>
              <Typography>Résumé : {formData.resume ? `${formData.resume.split(" ").filter(w => w).length} mot(s)` : "-"}</Typography>
              <Typography>Lettre de motivation : {formData.lettreMotivation ? "Rédigée" : "-"}</Typography>

              {/* Formations */}
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: "#1a5f3f" }}> Formations & Expériences</Typography>

              <Typography variant="body2" sx={{ fontWeight: 600 }}>Diplômes ({formData.diplomes.length}) :</Typography>
              {formData.diplomes.length > 0
                ? formData.diplomes.map(d => (
                    <Typography key={d.id} variant="body2" sx={{ ml: 2 }}>
                       {d.intitule} – {d.lieu || "-"} ({d.dateDebut || "?"} → {d.dateFin || "?"})
                    </Typography>
                  ))
                : <Typography variant="body2" sx={{ ml: 2, color: "#999" }}>Aucun</Typography>}

              <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>Certifications ({formData.certifications.length}) :</Typography>
              {formData.certifications.length > 0
                ? formData.certifications.map(c => (
                    <Typography key={c.id} variant="body2" sx={{ ml: 2 }}>
                       {c.intitule} – {c.lieu || "-"} ({c.dateDebut || "?"} → {c.dateFin || "?"})
                    </Typography>
                  ))
                : <Typography variant="body2" sx={{ ml: 2, color: "#999" }}>Aucune</Typography>}

              <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>Expériences ({formData.experiences.length}) :</Typography>
              {formData.experiences.length > 0
                ? formData.experiences.map(e => (
                    <Typography key={e.id} variant="body2" sx={{ ml: 2 }}>
                       {e.intitule} – {e.lieu || "-"} ({e.dateDebut || "?"} → {e.dateFin || "?"})
                    </Typography>
                  ))
                : <Typography variant="body2" sx={{ ml: 2, color: "#999" }}>Aucune</Typography>}

              {/* Pièces jointes */}
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: "#1a5f3f" }}>📎 Pièces jointes</Typography>
              {[

                { key: "ficheCandidatureSignee", label: "Fiche de candidature signée",     required: true  },
                { key: "fiche",                  label: "Photocopie pièce d'identité",     required: true  },
                { key: "formulaireMinistre",     label: "Formulaire adressé au Ministre",  required: true  },
                { key: "lettreSoutien",          label: "Lettre de soutien institution",   required: true  },
                { key: "lettreReco",             label: "Lettre de recommandation",        required: true  },
                { key: "cv",                     label: "CV",                              required: true  },
                { key: "photo",                  label: "Photo d'identité",                required: true  },
                { key: "certificatResidence",    label: "Certificat de résidence",         required: false },
                { key: "attestationParticipation", label: "Attestation de participation",  required: false },
              ].map(f => (
                <Typography key={f.key} variant="body2">
                  {formData[f.key]
                    ? `✅ ${f.label} : ${formData[f.key].name}`
                    : `${f.required ? "❌" : "⬜"} ${f.label} : Non fourni${f.required ? " (obligatoire)" : ""}`}
                </Typography>
              ))}

              {/* Publications */}
              {publications.length > 0 && (
                <>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: "#1a5f3f" }}>
                     Publications ({publications.length})
                  </Typography>
                  {publications.map(p => (
                    <Typography key={p.id} variant="body2" sx={{ ml: 2 }}>
                      • {p.libelle}{p.annee ? ` (${p.annee})` : ""}{p.url ? ` – ${p.url}` : ""}
                    </Typography>
                  ))}
                </>
              )}

              {/* Bouton Modifier → active le mode édition et retourne à l'étape 1 */}
                            <Button
                              variant="outlined"
                              onClick={() => { setIsEditing(true); setActiveStep(0); }}
                              sx={{ mt: 3, color: "#1a5f3f", borderColor: "#1a5f3f" }}
                            >
                              ✏️ Modifier
                            </Button>
                          </Box>
                        </Box>
                      )}

                      {/* ── Boutons navigation ── */}
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 4, gap: 1 }}>

                        {/* Retour (désactivé à l'étape 1) */}
                        <Button disabled={activeStep === 0} onClick={back} sx={{ minWidth: 100 }}>
                          Retour
                        </Button>

                        {/* Raccourci "Retour au récapitulatif" visible uniquement en mode édition */}
                        {isEditing && activeStep < 5 && (
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => setActiveStep(5)}
                            sx={{ color: "#1a5f3f", borderColor: "#1a5f3f", fontSize: 12, whiteSpace: "nowrap" }}
                          >
                            ↩ Retour au récapitulatif
                          </Button>
                        )}

                        {/* Bouton principal :
                            - étape 1-5 normale      → "Suivant"
                            - étape 6 mode normal    → "Soumettre" (appelle submitDossier)
                            - étape 6 mode édition   → "Confirmer" (reste sur le récap, ne resoumet PAS)
                        */}
                        <Button
                          variant="contained"
                          onClick={
                            activeStep === 5
                              ? isEditing
                                ? () => setIsEditing(false)   // mode édition : on confirme sans resoumettre
                                : submitDossier               // mode normal  : on soumet le dossier
                              : next
                          }
                          disabled={loading}
                          className="btn-excellence"
                          sx={{ minWidth: 120 }}
                        >
                          {loading
                            ? "Chargement…"
                            : activeStep === 5
                              ? isEditing ? "✅ Confirmer les modifications" : "Soumettre"
                              : "Suivant"}
                        </Button>
                      </Box>
                    </Box>


      {/*
          pop-up – Ajouter une formation
     */}
      <Dialog open={openFormationDialog} onClose={() => setOpenFormationDialog(false)} maxWidth="sm" fullWidth>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 3, color: "#1a5f3f" }}>
            Ajouter {formationType === "diplome" ? "un diplôme" : formationType === "certification" ? "une certification" : "une expérience"}
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Intitulé *" name="intitule" fullWidth value={currentFormation.intitule} onChange={handleFormationChange} required />
            <TextField label="Date de début" name="dateDebut" type="date" fullWidth value={currentFormation.dateDebut} onChange={handleFormationChange} InputLabelProps={{ shrink: true }} />
            <TextField label="Date de fin"   name="dateFin"   type="date" fullWidth value={currentFormation.dateFin}   onChange={handleFormationChange} InputLabelProps={{ shrink: true }} />
            <TextField label="Lieu"          name="lieu"      fullWidth value={currentFormation.lieu}      onChange={handleFormationChange} />
            <TextField label="Détails"       name="details"   fullWidth multiline rows={3} value={currentFormation.details}   onChange={handleFormationChange} />
            <Box>
              <Typography variant="body2" sx={{ mb: 1 }}>Fichier justificatif (optionnel)</Typography>
              <input type="file" onChange={handleFormationFile} accept=".pdf,.jpg,.jpeg,.png" />
            </Box>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
            <Button onClick={() => setOpenFormationDialog(false)}>Annuler</Button>
            <Button variant="contained" onClick={addFormation} className="btn-excellence">Ajouter</Button>
          </Box>
        </Box>
      </Dialog>

      {/*
          pop-up – Liste des publications
       */}
      <Dialog open={openPublicationsDialog} onClose={() => setOpenPublicationsDialog(false)} maxWidth="md" fullWidth>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 3, color: "#1a5f3f" }}> Liste des publications</Typography>

          {/* Formulaire d'ajout */}
          <Box sx={{ p: 2, bgcolor: "#f8f9fa", borderRadius: 2, mb: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>Ajouter une publication</Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 2 }}>
              <TextField
                label="Libellé *" name="libelle" fullWidth
                value={currentPublication.libelle} onChange={handlePublicationChange}
              />
              <TextField
                label="Année de publication" name="annee" fullWidth
                value={currentPublication.annee} onChange={handlePublicationChange}
                inputProps={{ inputMode: "numeric", pattern: "[0-9]*" }}
              />
              <Box sx={{ gridColumn: "1 / -1" }}>
                <TextField
                  label="URL" name="url" fullWidth
                  value={currentPublication.url} onChange={handlePublicationChange}
                  placeholder="https://..."
                />
              </Box>
            </Box>
            <Button
              variant="outlined"
              onClick={addPublication}
              sx={{ mt: 2, color: "#1a5f3f", borderColor: "#1a5f3f" }}
            >
              + Ajouter
            </Button>
          </Box>

          {/* Liste */}
          {publications.length === 0 ? (
            <Alert severity="info">Aucune publication ajoutée.</Alert>
          ) : (
            publications.map(p => (
              <Box
                key={p.id}
                sx={{
                  p: 2, mb: 1, bgcolor: "white",
                  border: "1px solid #e0e0e0", borderRadius: 1,
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}
              >
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{p.libelle}</Typography>
                  <Typography variant="caption" sx={{ color: "#666" }}>
                    {p.annee ? `Année : ${p.annee}` : ""}
                    {p.annee && p.url ? " • " : ""}
                    {p.url || ""}
                  </Typography>
                </Box>
                <Button size="small" color="error" onClick={() => removePublication(p.id)}>Supprimer</Button>
              </Box>
            ))
          )}

          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
            <Button variant="contained" onClick={() => setOpenPublicationsDialog(false)} className="btn-excellence">
              Fermer
            </Button>
          </Box>
        </Box>
      </Dialog>
    </Dialog>
  );
}