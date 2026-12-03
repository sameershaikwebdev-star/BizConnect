package com.bizconnect.backend.dto;

import com.bizconnect.backend.entity.DocumentStatus;
import com.bizconnect.backend.entity.DocumentType;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class WholesalerDocumentResponse {

    private Long id;

    private Long wholesalerId;

    private DocumentType documentType;

    private String fileName;

    private Long fileSize;

    private DocumentStatus status;

    private String rejectionReason;

    private LocalDateTime uploadedAt;
}