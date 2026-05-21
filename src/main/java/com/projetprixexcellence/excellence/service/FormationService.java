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

@Service
public class FormationService {

    @Autowired
    private FormationRepository formationRepository;

    @Autowired
    private DossierRepository dossierRepository;

    @Autowired
    private FileStorageService fileStorageService;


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

        /*  Récupération du Dossier */
        Dossier dossier = dossierRepository.findById(dossierId)
                .orElseThrow(() -> new RuntimeException("Dossier introuvable avec l'id : " + dossierId));

        /* Construction de la Formation */
        Formation formation = new Formation();
        formation.setDossier(dossier);

        if (dossier.getCandidat() != null) {
            formation.setCandidat(dossier.getCandidat());
        }

        formation.setType(type);
        formation.setIntitule(intitule);

        /* Dates */
        if (dateDebut != null && !dateDebut.isBlank()) {
            formation.setDateDebut(LocalDate.parse(dateDebut));
        }
        if (dateFin != null && !dateFin.isBlank()) {
            formation.setDateFin(LocalDate.parse(dateFin));
        }

        /* Champs texte */
        if (lieu != null && !lieu.isBlank())    formation.setLieu(lieu);

        if (details != null && !details.isBlank()) {
            formation.setDetails(details);
        }

        /* Fichier justificatif */
        if (fichier != null && !fichier.isEmpty()) {
            String path = fileStorageService.storeFile(fichier);
            formation.setFichier(path);
        }

        return formationRepository.save(formation);
    }

    /* Retourne toutes les formations liées à un dossier. */
    public List<Formation> getByDossier(Long dossierId) {
        return formationRepository.findByDossierId(dossierId);
    }

    /* Supprime une formation par son id. */
    public void delete(Long id) {
        formationRepository.deleteById(id);
    }
}
