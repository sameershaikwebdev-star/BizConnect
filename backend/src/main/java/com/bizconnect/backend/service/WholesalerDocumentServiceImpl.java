package com.bizconnect.backend.service;

import com.bizconnect.backend.dto.WholesalerDocumentResponse;
import com.bizconnect.backend.entity.DocumentStatus;
import com.bizconnect.backend.entity.DocumentType;
import com.bizconnect.backend.entity.Role;
import com.bizconnect.backend.entity.User;
import com.bizconnect.backend.entity.WholesalerDocument;
import com.bizconnect.backend.repository.UserRepository;
import com.bizconnect.backend.repository.WholesalerDocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WholesalerDocumentServiceImpl
        implements WholesalerDocumentService {

    private final WholesalerDocumentRepository documentRepository;
    private final UserRepository userRepository;

    @Value("${app.upload.dir:uploads}")
    private String uploadDirectory;

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024;

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "application/pdf",
            "image/jpeg",
            "image/png"
    );

    @Override
    public WholesalerDocumentResponse uploadDocument(
            Long wholesalerId,
            DocumentType documentType,
            MultipartFile file
    ) {

        User wholesaler = userRepository.findById(wholesalerId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Wholesaler not found"
                        )
                );

        if (wholesaler.getRole() != Role.WHOLESALER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only wholesalers can upload business documents"
            );
        }

        if (documentType == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Document type is required"
            );
        }

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a file"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File size must not exceed 10MB"
            );
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !ALLOWED_CONTENT_TYPES.contains(contentType)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF, JPG and PNG files are allowed"
            );
        }

        /*
         * Prevent duplicate active documents.
         *
         * If the latest document for this type is REJECTED,
         * the wholesaler is allowed to upload a new one.
         */
        documentRepository
                .findTopByWholesaler_IdAndDocumentTypeOrderByUploadedAtDesc(
                        wholesalerId,
                        documentType
                )
                .ifPresent(existing -> {

                    if (existing.getStatus() == DocumentStatus.PENDING) {

                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "A document of this type is already pending review"
                        );
                    }

                    if (existing.getStatus() == DocumentStatus.APPROVED) {

                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "This document type has already been approved"
                        );
                    }
                });

        String originalFileName = file.getOriginalFilename();

        if (originalFileName == null ||
                originalFileName.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file name"
            );
        }

        String safeFileName = Paths
                .get(originalFileName)
                .getFileName()
                .toString();

        String extension = getExtension(safeFileName);

        String storedFileName =
                UUID.randomUUID() + extension;

        String relativePath =
                Path.of(
                        "wholesaler",
                        String.valueOf(wholesalerId),
                        documentType.name(),
                        storedFileName
                ).toString();

        Path rootPath = Paths
                .get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        Path filePath = rootPath
                .resolve(relativePath)
                .normalize();

        /*
         * Extra protection against path traversal.
         */
        if (!filePath.startsWith(rootPath)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file path"
            );
        }

        try {

            Files.createDirectories(
                    filePath.getParent()
            );

            try (InputStream inputStream =
                         file.getInputStream()) {

                Files.copy(
                        inputStream,
                        filePath,
                        StandardCopyOption.REPLACE_EXISTING
                );
            }

        } catch (IOException exception) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Failed to store document"
            );
        }

        WholesalerDocument document =
                WholesalerDocument.builder()
                        .wholesaler(wholesaler)
                        .documentType(documentType)
                        .fileName(safeFileName)
                        .fileSize(file.getSize())
                        .contentType(contentType)
                        .storagePath(relativePath)
                        .status(DocumentStatus.PENDING)
                        .uploadedAt(LocalDateTime.now())
                        .build();

        WholesalerDocument saved =
                documentRepository.save(document);

        return toResponse(saved);
    }

    @Override
    public List<WholesalerDocumentResponse> getDocuments(
            Long wholesalerId
    ) {

        User wholesaler = userRepository.findById(wholesalerId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Wholesaler not found"
                        )
                );

        if (wholesaler.getRole() != Role.WHOLESALER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only wholesalers can access these documents"
            );
        }

        return documentRepository
                .findByWholesaler_IdOrderByUploadedAtDesc(
                        wholesalerId
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public void deleteDocument(
            Long documentId,
            Long wholesalerId
    ) {

        WholesalerDocument document =
                documentRepository.findById(documentId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Document not found"
                                )
                        );

        if (!document
                .getWholesaler()
                .getId()
                .equals(wholesalerId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot delete this document"
            );
        }

        if (document.getStatus()
                != DocumentStatus.PENDING) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending documents can be deleted"
            );
        }

        Path rootPath = Paths
                .get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        Path filePath = rootPath
                .resolve(document.getStoragePath())
                .normalize();

        try {

            if (filePath.startsWith(rootPath)) {
                Files.deleteIfExists(filePath);
            }

        } catch (IOException exception) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Failed to delete document"
            );
        }

        documentRepository.delete(document);
    }

    private WholesalerDocumentResponse toResponse(
            WholesalerDocument document
    ) {

        return new WholesalerDocumentResponse(
                document.getId(),
                document.getWholesaler().getId(),
                document.getDocumentType(),
                document.getFileName(),
                document.getFileSize(),
                document.getStatus(),
                document.getRejectionReason(),
                document.getUploadedAt()
        );
    }

    private String getExtension(String fileName) {

        int lastDot = fileName.lastIndexOf('.');

        if (lastDot == -1) {
            return "";
        }

        return fileName.substring(lastDot)
                .toLowerCase();
    }
}