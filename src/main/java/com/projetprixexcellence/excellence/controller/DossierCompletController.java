package com.projetprixexcellence.excellence.controller;

import com.projetprixexcellence.excellence.model.Candidat;
import com.projetprixexcellence.excellence.model.Dossier;
import com.projetprixexcellence.excellence.repository.DossierRepository;
import com.projetprixexcellence.excellence.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;

/**
 * Contrôleur principal pour la création d'un dossier complet.
 *
 * Route : POST /api/dossiers-complet
 * Content-Type : multipart/form-data
 *
 * Reçoit en une seule requête :
 *  - tous les champs texte du candidat et du dossier
 *  - tous les fichiers uploadés (quittance, CV, photo, etc.)
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class DossierCompletController {

    @Autowired
    private DossierRepository dossierRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping("/dossiers-complet")
    public ResponseEntity<?> createComplet(

            /* ── Informations candidat ── */
            @RequestParam("nom")                              String nom,
            @RequestParam("prenom")                           String prenom,
            @RequestParam(value = "sexe",           required = false) String sexe,
            @RequestParam(value = "dateNaissance",  required = false) String dateNaissance,
            @RequestParam(value = "nationalite",    required = false) String nationalite,
            @RequestParam("email")                            String email,
            @RequestParam(value = "telephone",      required = false) String telephone,
            @RequestParam(value = "adresse",        required = false) String adresse,

            /* ── Pièce d'identité ── */
            @RequestParam("typePiece")                        String typePiece,
            @RequestParam("numeroPiece")                      String numeroPiece,
            @RequestParam(value = "dateExpiration", required = false) String dateExpiration,

            /* ── Candidature ── */
            @RequestParam(value = "typeCandidature", required = false) String typeCandidature,
            @RequestParam(value = "domaine",         required = false) String domaine,
            @RequestParam(value = "volet",           required = false) String volet,
            @RequestParam(value = "titreOeuvre",     required = false) String titreOeuvre,
            @RequestParam(value = "datePublication", required = false) String datePublication,

            /* ── Documents écrits ── */
            @RequestParam(value = "resume",          required = false) String resume,
            @RequestParam(value = "lettreMotivation",required = false) String lettreMotivation,

            /* ── Publications (JSON) ── */
            @RequestParam(value = "publications",    required = false) String publications,

            /* ── Fichiers uploadés ── */
            @RequestParam(value = "fiche",                      required = false) MultipartFile fiche,
            @RequestParam(value = "ficheCandidatureSignee",     required = false) MultipartFile ficheCandidatureSignee,
            @RequestParam(value = "quittance",                  required = false) MultipartFile quittance,
            @RequestParam(value = "certificatResidence",        required = false) MultipartFile certificatResidence,
            @RequestParam(value = "formulaireMinistre",         required = false) MultipartFile formulaireMinistre,
            @RequestParam(value = "lettreSoutien",              required = false) MultipartFile lettreSoutien,
            @RequestParam(value = "lettreReco",                 required = false) MultipartFile lettreReco,
            @RequestParam(value = "cv",                         required = false) MultipartFile cv,
            @RequestParam(value = "photo",                      required = false) MultipartFile photo,
            @RequestParam(value = "attestationParticipation",   required = false) MultipartFile attestationParticipation

    ) {
        try {
            /* ── 1. Création du Candidat ── */
            Candidat candidat = new Candidat();
            candidat.setNom(nom);
            candidat.setPrenom(prenom);
            candidat.setSexe(sexe);
            candidat.setEmail(email);
            candidat.setTelephone(telephone);
            candidat.setAdresse(adresse);
            candidat.setNationalite(nationalite);
            candidat.setTypePiece(typePiece);
            candidat.setNumeroPiece(numeroPiece);
            candidat.setDateExpiration(dateExpiration);

            if (dateNaissance != null && !dateNaissance.isBlank()) {
                candidat.setDateNaissance(LocalDate.parse(dateNaissance));
            }

            /* ── 2. Création du Dossier ── */
            Dossier dossier = new Dossier();
            dossier.setCandidat(candidat);
            dossier.setTypeCandidature(typeCandidature);
            dossier.setDomaine(domaine);
            dossier.setVolet(volet);
            dossier.setTitreOeuvre(titreOeuvre);
            dossier.setResume(resume);
            dossier.setLettreMotivation(lettreMotivation);
            dossier.setPublications(publications);
            dossier.setDateDepot(LocalDate.now());
            dossier.setStatut("SOUMIS");
            dossier.setPaiementEffectue(false);

            if (datePublication != null && !datePublication.isBlank()) {
                dossier.setDatePublication(LocalDate.parse(datePublication));
            }

            /* ── 3. Stockage des fichiers ── */
            if (isPresent(fiche))                    dossier.setFicheIdentite(fileStorageService.storeFile(fiche));
            if (isPresent(ficheCandidatureSignee))   dossier.setFicheCandidatureSignee(fileStorageService.storeFile(ficheCandidatureSignee));
            if (isPresent(quittance))                dossier.setQuittance(fileStorageService.storeFile(quittance));
            if (isPresent(certificatResidence))      dossier.setCertificatResidence(fileStorageService.storeFile(certificatResidence));
            if (isPresent(formulaireMinistre))       dossier.setFormulaireMinistre(fileStorageService.storeFile(formulaireMinistre));
            if (isPresent(lettreSoutien))            dossier.setLettreSoutien(fileStorageService.storeFile(lettreSoutien));
            if (isPresent(lettreReco))               dossier.setLettreReco(fileStorageService.storeFile(lettreReco));
            if (isPresent(cv))                       dossier.setCv(fileStorageService.storeFile(cv));
            if (isPresent(photo))                    dossier.setPhoto(fileStorageService.storeFile(photo));
            if (isPresent(attestationParticipation)) dossier.setAttestationParticipation(fileStorageService.storeFile(attestationParticipation));

            /* ── 4. Sauvegarde (cascade → Candidat sauvegardé aussi) ── */
            Dossier saved = dossierRepository.save(dossier);
            return ResponseEntity.ok(saved);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Erreur lors de la création du dossier : " + e.getMessage());
        }
    }

    /** Vérifie qu'un fichier est réellement présent et non vide. */
    private boolean isPresent(MultipartFile file) {
        return file != null && !file.isEmpty();
    }
}