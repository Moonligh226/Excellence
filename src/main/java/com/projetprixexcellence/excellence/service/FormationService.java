package com.projetprixexcellence.excellence.service;



import com.projetprixexcellence.excellence.model.Dossier;
import com.projetprixexcellence.excellence.model.Formation;
import com.projetprixexcellence.excellence.repository.DossierRepository;
import com.projetprixexcellence.excellence.repository.FormationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;

/**
 * Service Formation — version corrigée.
 *
 * Correctifs clés :
 *  1. On retrouve le Dossier par son ID, ce qui donne accès au Candidat associé.
 *  2. On assigne formation.setCandidat(dossier.getCandidat()) → candidat_id n'est plus NULL.
 *  3. On assigne formation.setDetails(contenu)              → details/description n'est plus NULL.
 */
@Service
public class FormationService {

    @Autowired
    private FormationRepository formationRepository;

    @Autowired
    private DossierRepository dossierRepository;

    @Autowired
    private FileStorageService fileStorageService;

    /**
     * Crée et persiste une Formation.
     *
     * @param dossierId  ID du dossier parent (obligatoire)
     * @param type       "Diplôme" | "Certification" | "Expérience"
     * @param intitule   Intitulé de la formation
     * @param dateDebut  Date de début (ISO yyyy-MM-dd, nullable)
     * @param dateFin    Date de fin   (ISO yyyy-MM-dd, nullable)
     * @param lieu       Lieu / établissement (nullable)
     * @param details    Description textuelle (nullable) — anciennement "description" en BDD
     * @param fichier    Fichier justificatif (nullable)
     * @return La formation sauvegardée avec dossier_id ET candidat_id renseignés
     */
    public Formation create(
            Long dossierId,
            String type,
            String intitule,
            String dateDebut,
            String dateFin,
            String lieu,
            String details,
            MultipartFile fichier
    ) throws IOException {

        /* ── Récupération du Dossier (et de son Candidat par cascade) ── */
        Dossier dossier = dossierRepository.findById(dossierId)
                .orElseThrow(() -> new RuntimeException("Dossier introuvable avec l'id : " + dossierId));

        /* ── Construction de la Formation ── */
        Formation formation = new Formation();
        formation.setDossier(dossier);

        /*
         * Correction candidat_id NULL :
         * Le candidat est accessible via le dossier, on le rattache directement
         * à la formation pour que la colonne candidat_id soit renseignée en BDD.
         */
        if (dossier.getCandidat() != null) {
            formation.setCandidat(dossier.getCandidat());
        }

        formation.setType(type);
        formation.setIntitule(intitule);

        /* ── Dates (parsing sécurisé) ── */
        if (dateDebut != null && !dateDebut.isBlank()) {
            formation.setDateDebut(LocalDate.parse(dateDebut));
        }
        if (dateFin != null && !dateFin.isBlank()) {
            formation.setDateFin(LocalDate.parse(dateFin));
        }

        /* ── Champs texte ── */
        if (lieu != null && !lieu.isBlank())    formation.setLieu(lieu);

        /*
         * Correction details/description NULL :
         * On stocke dans la colonne "details" quelle que soit la clé reçue.
         */
        if (details != null && !details.isBlank()) {
            formation.setDetails(details);
        }

        /* ── Fichier justificatif ── */
        if (fichier != null && !fichier.isEmpty()) {
            String path = fileStorageService.storeFile(fichier);
            formation.setFichier(path);
        }

        return formationRepository.save(formation);
    }

    /** Retourne toutes les formations liées à un dossier. */
    public List<Formation> getByDossier(Long dossierId) {
        return formationRepository.findByDossierId(dossierId);
    }

    /** Supprime une formation par son id. */
    public void delete(Long id) {
        formationRepository.deleteById(id);
    }
}
