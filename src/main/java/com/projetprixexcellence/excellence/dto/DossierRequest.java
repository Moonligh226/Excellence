package com.projetprixexcellence.excellence.dto;

import lombok.Data;

@Data
public class DossierRequest {
    // Infos candidat
    private String nom;
    private String prenom;
    private String sexe;
    private String dateNaissance;
    private String nationalite;
    private String email;
    private String telephone;
    private String adresse;

    // Identification
    private String typePiece;
    private String numeroPiece;
    private String dateExpiration;

    // Type de prix
    private String typePrix;
    
    // Candidature
    private String typeCandidature;
    private String domaine;
    private String volet;
    private String titreOeuvre;
    private String datePublication;

    // Documents
    private String resume;
    private String lettreMotivation;
    private String diplome;
    private String certification;
    private String experience;
}
