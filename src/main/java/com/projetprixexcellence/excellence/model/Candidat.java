package com.projetprixexcellence.excellence.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

@Entity
@Data
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Candidat {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String prenom;
    private String sexe;
    private LocalDate dateNaissance;
    private String nationalite;
    private String email;
    private String telephone;
    private String adresse;

    private String typePiece;
    private String numeroPiece;
    private String dateExpiration;
}