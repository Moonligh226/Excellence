package com.projetprixexcellence.excellence.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

/**
 * Entité Dossier — version mise à jour.
 *
 * Changements par rapport à l'ancienne version :
 *  - typePrix supprimé (plus dans le formulaire)
 *  - tous les chemins de fichiers uploadés présents en colonnes
 *  - champ publications (JSON) pour la liste des publications
 */
@Entity
@Data
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Dossier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* ─────────── Candidature ─────────── */
    private String typeCandidature;   // Individuelle / Equipe
    private String domaine;
    private String volet;
    private String titreOeuvre;
    private LocalDate datePublication;

    @Column(length = 3000)
    private String resume;            // 500 mots max

    @Column(length = 5000)
    private String lettreMotivation;

    /* ─────────── Publications (stockées en JSON) ─────────── */
    @Column(columnDefinition = "TEXT")
    private String publications;      // tableau JSON : [{libelle, url, annee}]

    /* ─────────── Fichiers uploadés (chemins relatifs) ─────────── */
    private String ficheIdentite;           // photocopie pièce d'identité
    private String ficheCandidatureSignee;  // fiche de candidature signée
    private String quittance;              // quittance de paiement
    private String certificatResidence;   // certificat de résidence (non-nationaux)
    private String formulaireMinistre;    // formulaire adressé au Ministre
    private String lettreSoutien;         // lettre de soutien institution
    private String lettreReco;            // lettre de recommandation
    private String cv;                    // CV (2 pages max)
    private String photo;                 // photo d'identité
    private String attestationParticipation; // attestation de participation

    /* ─────────── Statut & Paiement ─────────── */
    private String statut = "BROUILLON"; // BROUILLON, SOUMIS, PAYE, EN_EVALUATION, ACCEPTE, REFUSE
    private Boolean paiementEffectue  = false;
    private String  referenceTransaction;
    private LocalDate datePaiement;
    private LocalDate dateDepot;

    /* ─────────── Relation ─────────── */
    @ManyToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "candidat_id")
    private Candidat candidat;
}