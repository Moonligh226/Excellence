import {
  Stepper, Step, StepLabel,
  Button, TextField, MenuItem,
  Dialog, Typography, Box
} from "@mui/material";

import {
  Person, Badge, Work, Description,
  School, CheckCircle
} from "@mui/icons-material";

import { useState } from "react";
import API from "../services/api";

const steps = [
  { label: "Infos", icon: <Person /> },
  { label: "Identification", icon: <Badge /> },
  { label: "Candidature", icon: <Work /> },
  { label: "Administratif", icon: <Description /> },
  { label: "Scientifique", icon: <Description /> },
  { label: "Formation", icon: <School /> },
  { label: "Récap", icon: <CheckCircle /> },
];

export default function StepForm({ open, setOpen }) {

  const [activeStep, setActiveStep] = useState(0);

  const [formData, setFormData] = useState({
    nom: "", prenom: "", sexe: "", dateNaissance: "",
    nationalite: "", email: "", telephone: "", adresse: "",

    typePiece: "", numeroPiece: "", dateExpiration: "",

    typeCandidature: "", domaine: "", volet: "",
    titreOeuvre: "", datePublication: "",

    resume: "", diplome: "", certification: "", experience: ""
  });

  // 🔥 HANDLE CHANGE CORRECT
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const handleFile = (e) => {
    const { name, files } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: files[0], // on récupère le fichier
    }));
  };

  // 🔥 VALIDATION
  const validateStep = () => {
    if (activeStep === 0) {
      return formData.nom && formData.prenom && formData.email;
    }

    if (activeStep === 1) {
      return formData.typePiece && formData.numeroPiece;
    }

    if (activeStep === 2) {
      return (
        formData.titreOeuvre?.trim() !== "" &&
        formData.domaine?.trim() !== "" &&
        formData.volet?.trim() !== ""
      );
    }

    return true;
  };

  const next = () => {
    if (!validateStep()) {
      alert("Veuillez remplir les champs obligatoires !");
      return;
    }
    setActiveStep(prev => prev + 1);
  };

  const back = () => setActiveStep(prev => prev - 1);

  // 🔥 SUBMIT
  const submit = async () => {
    try {
      // Créer un FormData pour envoyer les fichiers
      const formDataToSend = new FormData();
      
      // Ajouter tous les champs texte
      formDataToSend.append('nom', formData.nom);
      formDataToSend.append('prenom', formData.prenom);
      formDataToSend.append('sexe', formData.sexe || '');
      formDataToSend.append('dateNaissance', formData.dateNaissance || '');
      formDataToSend.append('nationalite', formData.nationalite || '');
      formDataToSend.append('email', formData.email);
      formDataToSend.append('telephone', formData.telephone || '');
      formDataToSend.append('adresse', formData.adresse || '');
      formDataToSend.append('typePiece', formData.typePiece);
      formDataToSend.append('numeroPiece', formData.numeroPiece);
      formDataToSend.append('dateExpiration', formData.dateExpiration || '');
      formDataToSend.append('typeCandidature', formData.typeCandidature || '');
      formDataToSend.append('domaine', formData.domaine);
      formDataToSend.append('volet', formData.volet);
      formDataToSend.append('titreOeuvre', formData.titreOeuvre);
      formDataToSend.append('datePublication', formData.datePublication || '');
      formDataToSend.append('resume', formData.resume || '');
      formDataToSend.append('diplome', formData.diplome || '');
      formDataToSend.append('certification', formData.certification || '');
      formDataToSend.append('experience', formData.experience || '');

      // Ajouter les fichiers s'ils existent
      if (formData.fiche) formDataToSend.append('fiche', formData.fiche);
      if (formData.attestationAdmin) formDataToSend.append('attestationAdmin', formData.attestationAdmin);
      if (formData.lettreReco) formDataToSend.append('lettreReco', formData.lettreReco);
      if (formData.attestationSci) formDataToSend.append('attestationSci', formData.attestationSci);
      if (formData.cv) formDataToSend.append('cv', formData.cv);
      if (formData.photo) formDataToSend.append('photo', formData.photo);

      console.log("Sending data with files");
      await API.post("/dossiers-complet", formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      alert("Dossier enregistré avec succès !");
      
      // Réinitialiser le formulaire
      setFormData({
        nom: "", prenom: "", sexe: "", dateNaissance: "",
        nationalite: "", email: "", telephone: "", adresse: "",
        typePiece: "", numeroPiece: "", dateExpiration: "",
        typeCandidature: "", domaine: "", volet: "",
        titreOeuvre: "", datePublication: "",
        resume: "", diplome: "", certification: "", experience: ""
      });
      
      setOpen(false);
      setActiveStep(0);
    } catch (e) {
      console.error("Error details:", e.response?.data || e.message);
      alert("Erreur lors de l'envoi: " + (e.response?.data || e.message));
    }
  };

  return (
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
      <div style={{ padding: 30 }}>

        {/* 🔥 STEPPER */}
        <Stepper activeStep={activeStep}>
          {steps.map((s) => (
            <Step key={s.label}>
              <StepLabel>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 22 }}>{s.icon}</div>
                  <div style={{ fontSize: 12 }}>{s.label}</div>
                </div>
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        <br />

        {/* 🔹 ETAPE 1 */}
        {activeStep === 0 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
            <TextField label="Nom" name="nom" fullWidth value={formData.nom} onChange={handleChange} required/>
            <TextField label="Prénom" name="prenom" fullWidth value={formData.prenom} onChange={handleChange} required/>
            <TextField select label="Sexe" name="sexe" fullWidth value={formData.sexe} onChange={handleChange}>
              <MenuItem value="M">Masculin</MenuItem>
              <MenuItem value="F">Féminin</MenuItem>
            </TextField>
            <TextField label="Date de naissance" name="dateNaissance" type="date" fullWidth value={formData.dateNaissance} onChange={handleChange} InputLabelProps={{ shrink: true }}/>
            <TextField label="Nationalité" name="nationalite" fullWidth value={formData.nationalite} onChange={handleChange}/>
            <TextField label="Email" name="email" type="email" fullWidth value={formData.email} onChange={handleChange} required/>
            <TextField label="Téléphone" name="telephone" fullWidth value={formData.telephone} onChange={handleChange}/>
            <Box sx={{ gridColumn: '1 / -1' }}>
              <TextField label="Adresse" name="adresse" fullWidth value={formData.adresse} onChange={handleChange}/>
            </Box>
          </Box>
        )}

        {/* 🔹 ETAPE 2 */}
        {activeStep === 1 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
            <TextField select label="Type de pièce" name="typePiece" fullWidth value={formData.typePiece} onChange={handleChange} required>
              <MenuItem value="CNIB">CNIB</MenuItem>
              <MenuItem value="CIB-AES">CIB-AES</MenuItem>
              <MenuItem value="Passeport">Passeport</MenuItem>
            </TextField>
            <TextField label="Numéro" name="numeroPiece" fullWidth value={formData.numeroPiece} onChange={handleChange} required/>
            <TextField label="Date d'expiration" name="dateExpiration" type="date" fullWidth value={formData.dateExpiration} onChange={handleChange} InputLabelProps={{ shrink: true }}/>
          </Box>
        )}

        {/* 🔹 ETAPE 3 */}
        {activeStep === 2 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
            <TextField select name="typeCandidature" label="Type" fullWidth value={formData.typeCandidature} onChange={handleChange} required>
              <MenuItem value="Individuelle">Individuelle</MenuItem>
              <MenuItem value="Equipe">Equipe</MenuItem>
            </TextField>

            <TextField select name="domaine" label="Domaine" fullWidth value={formData.domaine} onChange={handleChange} required>
              <MenuItem value="Sciences de la Santé">Sciences de la Santé</MenuItem>
              <MenuItem value="Sciences et Technologies">Sciences et Technologies</MenuItem>
            </TextField>

            <TextField select name="volet" label="Volet" fullWidth value={formData.volet} onChange={handleChange} required>
              <MenuItem value="Innovation">Innovation</MenuItem>
              <MenuItem value="Recherche fondamentale">Recherche fondamentale</MenuItem>
            </TextField>

            <TextField label="Date de publication" name="datePublication" type="date" fullWidth value={formData.datePublication} onChange={handleChange} InputLabelProps={{ shrink: true }}/>

            <Box sx={{ gridColumn: '1 / -1' }}>
              <TextField label="Titre de l'œuvre" name="titreOeuvre" fullWidth value={formData.titreOeuvre} onChange={handleChange} required/>
            </Box>
          </Box>
        )}
        {activeStep === 3 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
            <Box>
              <Typography>Fiche de candidature</Typography>
              <input type="file" name="fiche" onChange={handleFile}/>
            </Box>

            <Box>
              <Typography>Attestation de participation</Typography>
              <input type="file" name="attestationAdmin" onChange={handleFile}/>
            </Box>
          </Box>
        )}

       {activeStep === 4 && (
         <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
           <TextField
             label="Résumé de l'œuvre"
             name="resume"
             fullWidth
             multiline
             rows={4}
             value={formData.resume}
             onChange={handleChange}
           />

           <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
             <Box>
               <Typography>Lettre de recommandation</Typography>
               <input type="file" name="lettreReco" onChange={handleFile}/>
             </Box>

             <Box>
               <Typography>Attestation scientifique</Typography>
               <input type="file" name="attestationSci" onChange={handleFile}/>
             </Box>

             <Box>
               <Typography>CV</Typography>
               <input type="file" name="cv" onChange={handleFile}/>
             </Box>

             <Box>
               <Typography>Photo d'identité</Typography>
               <input type="file" name="photo" onChange={handleFile}/>
             </Box>
           </Box>
         </Box>
       )}
        {/* 🔹 ETAPE 6 */}
        {activeStep === 5 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
            <TextField label="Diplôme" name="diplome" fullWidth value={formData.diplome} onChange={handleChange}/>
            <TextField label="Certification" name="certification" fullWidth value={formData.certification} onChange={handleChange}/>
            <Box sx={{ gridColumn: '1 / -1' }}>
              <TextField label="Expérience" name="experience" fullWidth value={formData.experience} onChange={handleChange}/>
            </Box>
          </Box>
        )}

        {/* 🔹 RECAP */}
        {activeStep === 6 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>Récapitulatif</Typography>

            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>Informations personnelles</Typography>
            <p><b>Nom :</b> {formData.nom} {formData.prenom}</p>
            <p><b>Sexe :</b> {formData.sexe === 'M' ? 'Masculin' : formData.sexe === 'F' ? 'Féminin' : '-'}</p>
            <p><b>Date de naissance :</b> {formData.dateNaissance || '-'}</p>
            <p><b>Nationalité :</b> {formData.nationalite || '-'}</p>
            <p><b>Email :</b> {formData.email}</p>
            <p><b>Téléphone :</b> {formData.telephone || '-'}</p>
            <p><b>Adresse :</b> {formData.adresse || '-'}</p>

            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>Pièce d'identité</Typography>
            <p><b>Type :</b> {formData.typePiece}</p>
            <p><b>Numéro :</b> {formData.numeroPiece}</p>
            <p><b>Date d'expiration :</b> {formData.dateExpiration || '-'}</p>

            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>Candidature</Typography>
            <p><b>Type :</b> {formData.typeCandidature || '-'}</p>
            <p><b>Domaine :</b> {formData.domaine}</p>
            <p><b>Volet :</b> {formData.volet}</p>
            <p><b>Titre de l'œuvre :</b> {formData.titreOeuvre}</p>
            <p><b>Date de publication :</b> {formData.datePublication || '-'}</p>

            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>Formation</Typography>
            <p><b>Diplôme :</b> {formData.diplome || '-'}</p>
            <p><b>Certification :</b> {formData.certification || '-'}</p>
            <p><b>Expérience :</b> {formData.experience || '-'}</p>

            <Button variant="outlined" onClick={() => setActiveStep(0)} sx={{ mt: 2 }}>
              Modifier
            </Button>
          </Box>
        )}

        <br />

        {/* 🔥 BOUTONS */}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <Button disabled={activeStep === 0} onClick={back}>
            Retour
          </Button>

          <Button
            variant="contained"
            onClick={activeStep === 6 ? submit : next}
          >
            {activeStep === 6 ? "Soumettre" : "Suivant"}
          </Button>
        </div>

      </div>
    </Dialog>
  );
}