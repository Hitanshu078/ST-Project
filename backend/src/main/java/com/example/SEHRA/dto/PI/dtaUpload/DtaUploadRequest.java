package com.example.SEHRA.dto.PI.dtaUpload;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DtaUploadRequest {
    private String proposalId;
    private MultipartFile file;
}
