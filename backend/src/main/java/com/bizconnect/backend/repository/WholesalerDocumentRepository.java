package com.bizconnect.backend.repository;

import com.bizconnect.backend.entity.DocumentType;
import com.bizconnect.backend.entity.WholesalerDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WholesalerDocumentRepository
        extends JpaRepository<WholesalerDocument, Long> {

    List<WholesalerDocument> findByWholesaler_IdOrderByUploadedAtDesc(
            Long wholesalerId
    );

    Optional<WholesalerDocument>
    findTopByWholesaler_IdAndDocumentTypeOrderByUploadedAtDesc(
            Long wholesalerId,
            DocumentType documentType
    );
}