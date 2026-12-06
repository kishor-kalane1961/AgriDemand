package com.agridemand.backend.farmer.dto;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class FarmerCropRequest {

    @Size(max = 100)
    private String name;

    @Size(max = 150)
    private String variety;

    private String season;

    private String stage;

    private Double landArea;

    private LocalDate sowingDate;

    private LocalDate expectedHarvest;

    private String health;
}