package com.projetprixexcellence.excellence.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;


@Entity
@Data
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Formation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* "Diplôme", "Certification" ou "Expérience" */
    private String type;

    private String intitule;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String lieu;

    @Column(name = "details", length = 2000)
    private String details;

    /* Chemin relatif du fichier justificatif uploadé */
    private String fichier;

    /*  Relations  */

    /* Lie la formation au dossier (colonne dossier_id) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dossier_id", nullable = false)
    @JsonIgnoreProperties({"formations", "candidat", "hibernateLazyInitializer"})
    private Dossier dossier;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidat_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Candidat candidat;
}