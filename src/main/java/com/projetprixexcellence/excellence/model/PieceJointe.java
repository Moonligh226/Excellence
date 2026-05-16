package com.projetprixexcellence.excellence.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class PieceJointe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type;
    private String fileName;
    private String filePath;

    @ManyToOne
    private Dossier dossier;
}