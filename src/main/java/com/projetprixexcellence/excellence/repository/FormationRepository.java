package com.projetprixexcellence.excellence.repository;

import com.projetprixexcellence.excellence.model.Formation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;


@Repository
public interface FormationRepository extends JpaRepository<Formation, Long> {

    List<Formation> findByDossierId(Long dossierId);

    /*
     * Récupère les formations d'un dossier filtrées par type
     */
    List<Formation> findByDossierIdAndType(Long dossierId, String type);
}