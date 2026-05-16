package com.projetprixexcellence.excellence.controller;

import com.projetprixexcellence.excellence.dto.DossierRequest;
import com.projetprixexcellence.excellence.model.Candidat;
import com.projetprixexcellence.excellence.model.Dossier;
import com.projetprixexcellence.excellence.service.DossierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/dossiers")
public class DossierController {

    @Autowired
    private DossierService service;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody DossierRequest request) {
        try {
            System.out.println("Received request: " + request);
            
            Candidat candidat = new Candidat();
            candidat.setNom(request.getNom());
            candidat.setPrenom(request.getPrenom());
            candidat.setSexe(request.getSexe());
            candidat.setEmail(request.getEmail());
            candidat.setTelephone(request.getTelephone());
            candidat.setAdresse(request.getAdresse());
            candidat.setNationalite(request.getNationalite());
            candidat.setTypePiece(request.getTypePiece());
            candidat.setNumeroPiece(request.getNumeroPiece());
            candidat.setDateExpiration(request.getDateExpiration());

            Dossier dossier = new Dossier();
            dossier.setTypeCandidature(request.getTypeCandidature());
            dossier.setDomaine(request.getDomaine());
            dossier.setVolet(request.getVolet());
            dossier.setTitreOeuvre(request.getTitreOeuvre());
            dossier.setResume(request.getResume());
            // Les champs diplome, certification et experience sont maintenant gérés via l'API /api/formations
            dossier.setCandidat(candidat);

            Dossier saved = service.create(dossier);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Erreur: " + e.getMessage());
        }
    }

    @GetMapping
    public List<Dossier> getAll() {
        return service.getAll();
    }

    @PutMapping("/submit/{id}")
    public Dossier submit(@PathVariable Long id) {
        return service.submit(id);
    }

    @PutMapping("/payer/{id}")
    public Dossier payer(@PathVariable Long id) {
        return service.payer(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @PostMapping("/upload")
    public String upload(@RequestParam("file") MultipartFile file) throws IOException {
        String path = "uploads/" + file.getOriginalFilename();
        file.transferTo(new File(path));
        return path;
    }
}