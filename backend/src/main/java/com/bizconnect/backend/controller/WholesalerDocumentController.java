package com.bizconnect.backend.controller;

import com.bizconnect.backend.dto.WholesalerDocumentResponse;
import com.bizconnect.backend.entity.DocumentType;
import com.bizconnect.backend.service.WholesalerDocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/wholesaler/documents")
@RequiredArgsConstructor
@CrossOrigin(origins = "${app.frontend-origin:http://localhost:5173}")
public class WholesalerDocumentController {

    private final WholesalerDocumentService documentService;

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<WholesalerDocumentResponse> uploadDocument(

            @RequestParam Long wholesalerId,

            @RequestParam DocumentType documentType,

            @RequestPart("file") MultipartFile file
    ) {

        return ResponseEntity.ok(
                documentService.uploadDocument(
                        wholesalerId,
                        documentType,
                        file
                )
        );
    }

    @GetMapping
    public ResponseEntity<List<WholesalerDocumentResponse>>
    getDocuments(
            @RequestParam Long wholesalerId
    ) {

        return ResponseEntity.ok(
                documentService.getDocuments(
                        wholesalerId
                )
        );
    }

    @DeleteMapping("/{documentId}")
    public ResponseEntity<Void> deleteDocument(

            @PathVariable Long documentId,

            @RequestParam Long wholesalerId
    ) {

        documentService.deleteDocument(
                documentId,
                wholesalerId
        );

        return ResponseEntity.noContent().build();
    }
}