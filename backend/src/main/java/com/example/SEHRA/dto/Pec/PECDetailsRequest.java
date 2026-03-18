package com.example.SEHRA.dto.Pec;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class PECDetailsRequest {
    // Left empty intentionally. The frontend will send {} and we will extract the ID in the controller.
}
