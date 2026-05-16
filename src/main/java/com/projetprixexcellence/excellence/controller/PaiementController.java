package com.projetprixexcellence.excellence.controller;

import com.projetprixexcellence.excellence.model.Dossier;
import com.projetprixexcellence.excellence.repository.DossierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/paiement")
public class PaiementController {

    @Autowired
    private DossierRepository dossierRepository;

    @PostMapping("/initier/{dossierId}")
    public ResponseEntity<?> initierPaiement(@PathVariable Long dossierId) {
        try {
            Dossier dossier = dossierRepository.findById(dossierId)
                    .orElseThrow(() -> new RuntimeException("Dossier non trouvé"));

            // Générer une référence de transaction
            String reference = "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

            Map<String, Object> response = new HashMap<>();
            response.put("reference", reference);
            response.put("montant", 500); // 500 FCFA
            response.put("dossierId", dossierId);
            response.put("message", "Transaction initiée avec succès");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erreur: " + e.getMessage());
        }
    }

    @PostMapping("/confirmer/{dossierId}")
    public ResponseEntity<?> confirmerPaiement(
            @PathVariable Long dossierId,
            @RequestParam String reference,
            @RequestParam String methodePaiement,
            @RequestParam(required = false) String numeroPaiement
    ) {
        try {
            Dossier dossier = dossierRepository.findById(dossierId)
                    .orElseThrow(() -> new RuntimeException("Dossier non trouvé"));

            dossier.setPaiementEffectue(true);
            dossier.setReferenceTransaction(reference);
            dossier.setDatePaiement(LocalDate.now());
            dossier.setStatut("PAYE"); // Changé de SOUMIS à PAYE

            dossierRepository.save(dossier);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Paiement confirmé avec succès");
            response.put("reference", reference);
            response.put("methodePaiement", methodePaiement);
            response.put("numeroPaiement", numeroPaiement);
            response.put("statut", "PAYE");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erreur: " + e.getMessage());
        }
    }
}
