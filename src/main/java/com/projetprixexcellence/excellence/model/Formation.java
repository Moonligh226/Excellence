package com.projetprixexcellence.excellence.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

/**
 * Entité Formation — version corrigée.
 *
 * Corrections :
 *  - relation @ManyToOne vers Candidat ajoutée  → corrige candidat_id NULL en BDD
 *  - colonne details mappée explicitement        → corrige description NULL en BDD
 *  - JsonIgnoreProperties pour éviter les boucles de sérialisation
 */
@Entity
@Data
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Formation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** "Diplôme", "Certification" ou "Expérience" */
    private String type;

    private String intitule;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String lieu;

    /**
     * Contenu textuel de la formation.
     * Mappé dans la colonne "details" ET lu comme "description" depuis le frontend.
     */
    @Column(name = "details", length = 2000)
    private String details;

    /** Chemin relatif du fichier justificatif uploadé */
    private String fichier;

    /* ─────────── Relations ─────────── */

    /** Lie la formation au dossier (colonne dossier_id) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dossier_id", nullable = false)
    @JsonIgnoreProperties({"formations", "candidat", "hibernateLazyInitializer"})
    private Dossier dossier;

    /**
     * Référence directe au candidat — corrige la colonne candidat_id NULL.
     * Renseignée automatiquement depuis le candidat du dossier dans le service.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidat_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Candidat candidat;
}