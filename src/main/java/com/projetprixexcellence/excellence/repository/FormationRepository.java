package com.projetprixexcellence.excellence.repository;

import com.projetprixexcellence.excellence.model.Formation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository JPA pour l'entité Formation.
 *
 * Spring Data génère automatiquement toutes les requêtes SQL
 * à partir des noms de méthodes.
 */
@Repository
public interface FormationRepository extends JpaRepository<Formation, Long> {

    /**
     * Récupère toutes les formations d'un dossier donné.
     * SQL généré : SELECT * FROM formation WHERE dossier_id = ?
     */
    List<Formation> findByDossierId(Long dossierId);

    /**
     * Récupère les formations d'un dossier filtrées par type.
     * Exemple : findByDossierIdAndType(1L, "Diplôme")
     */
    List<Formation> findByDossierIdAndType(Long dossierId, String type);
}