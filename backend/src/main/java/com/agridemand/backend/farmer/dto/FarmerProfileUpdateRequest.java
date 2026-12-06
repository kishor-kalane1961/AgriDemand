package com.agridemand.backend.farmer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class FarmerProfileUpdateRequest {

    @NotBlank @Size(max = 100)
    private String fullName;
    @Size(max = 20)
    @Pattern(regexp = "\\+?(?:[ ]*[0-9]){10,15}|\\s*", message = "Enter a valid mobile number")
    private String mobileNumber;

    @NotBlank @Size(max = 255)
    private String residentialAddress;
    @NotBlank @Size(max = 100)
    private String village;
    @NotBlank @Size(max = 100)
    private String district;
    @NotBlank @Size(max = 100)
    private String state;

    @NotNull
    private Double landholdingAcres;
    @Size(max = 100)
    private String soilClassification;

    @Size(max = 50)
    private String irrigationType;
    private boolean irrigationTypeProvided;

    public FarmerProfileUpdateRequest() {
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public void setMobileNumber(String mobileNumber) {
        this.mobileNumber = mobileNumber;
    }

    public String getResidentialAddress() {
        return residentialAddress;
    }

    public void setResidentialAddress(String residentialAddress) {
        this.residentialAddress = residentialAddress;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public Double getLandholdingAcres() {
        return landholdingAcres;
    }

    public void setLandholdingAcres(Double landholdingAcres) {
        this.landholdingAcres = landholdingAcres;
    }

    public String getSoilClassification() {
        return soilClassification;
    }

    public void setSoilClassification(String soilClassification) {
        this.soilClassification = soilClassification;
    }

    public String getIrrigationType() {
        return irrigationType;
    }

    public void setIrrigationType(String irrigationType) {
        this.irrigationType = irrigationType;
        this.irrigationTypeProvided = true;
    }

    public boolean hasIrrigationType() {
        return irrigationTypeProvided;
    }
}