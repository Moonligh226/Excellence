package com.projetprixexcellence.excellence.service;

import com.projetprixexcellence.excellence.model.Dossier;
import com.projetprixexcellence.excellence.repository.DossierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DossierService {

    @Autowired
    private DossierRepository dossierRepository;

    public Dossier create(Dossier d) {
        d.setStatut("BROUILLON");
        return dossierRepository.save(d);
    }

    public List<Dossier> getAll() {
        return dossierRepository.findAll();
    }

    public Dossier submit(Long id) {
        Dossier d = dossierRepository.findById(id).orElseThrow();
        d.setStatut("SOUMIS");
        return dossierRepository.save(d);
    }

    public Dossier payer(Long id) {
        Dossier d = dossierRepository.findById(id).orElseThrow();
        d.setStatut("PAYE");
        return dossierRepository.save(d);
    }

    public void delete(Long id) {
        dossierRepository.deleteById(id);
    }
}