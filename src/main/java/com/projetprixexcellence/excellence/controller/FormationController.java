package com.projetprixexcellence.excellence.controller;

import com.projetprixexcellence.excellence.model.Formation;
import com.projetprixexcellence.excellence.service.FormationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Contrôleur pour les formations (diplômes, certifications, expériences).
 *
 * Route : POST /api/formations
 * Content-Type : multipart/form-data
 *
 * Correctifs apportés :
 *  - utilise @RequestParam (multipart) au lieu de @RequestBody (JSON)
 *  - lit "details" ET "description" pour compatibilité frontend
 *  - renseigne candidat_id via le dossier → corrige la valeur NULL en BDD
 */
@RestController
@RequestMapping("/api/formations")
@CrossOrigin(origins = "http://localhost:3000")
public class FormationController {

    @Autowired
    private FormationService formationService;

    /** Crée une formation et la lie au dossier (et donc au candidat). */
    @PostMapping
    public ResponseEntity<?> create(
            @RequestParam("dossierId")                            Long dossierId,
            @RequestParam(value = "candidatId", required = false) Long candidatId,  // reçu du frontend, utilisé en fallback
            @RequestParam("type")                                 String type,
            @RequestParam("intitule")                             String intitule,
            @RequestParam(value = "dateDebut",   required = false) String dateDebut,
            @RequestParam(value = "dateFin",     required = false) String dateFin,
            @RequestParam(value = "lieu",        required = false) String lieu,
            /* Le frontend envoie "details" ET "description" — on accepte les deux */
            @RequestParam(value = "details",     required = false) String details,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "fichier",     required = false) MultipartFile fichier
    ) {
        try {
            /* Priorité : "details", sinon "description" */
            String contenu = (details != null && !details.isBlank()) ? details : description;

            Formation formation = formationService.create(
                    dossierId, type, intitule, dateDebut, dateFin, lieu, contenu, fichier
            );
            return ResponseEntity.ok(formation);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Erreur lors de la création de la formation : " + e.getMessage());
        }
    }

    /** Liste toutes les formations d'un dossier donné. */
    @GetMapping("/dossier/{dossierId}")
    public ResponseEntity<List<Formation>> getByDossier(@PathVariable Long dossierId) {
        return ResponseEntity.ok(formationService.getByDossier(dossierId));
    }

    /** Supprime une formation. */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        formationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}