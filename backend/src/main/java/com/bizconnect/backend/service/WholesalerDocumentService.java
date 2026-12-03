package com.bizconnect.backend.service;

import com.bizconnect.backend.dto.WholesalerDocumentResponse;
import com.bizconnect.backend.entity.DocumentType;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface WholesalerDocumentService {

    WholesalerDocumentResponse uploadDocument(
            Long wholesalerId,
            DocumentType documentType,
            MultipartFile file
    );

    List<WholesalerDocumentResponse> getDocuments(
            Long wholesalerId
    );

    void deleteDocument(
            Long documentId,
            Long wholesalerId
    );
}