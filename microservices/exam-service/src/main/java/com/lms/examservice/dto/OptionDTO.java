package com.lms.examservice.dto;

import lombok.Data;

@Data
public class OptionDTO {
    private  Long id;
    private String optionText;
    private boolean correct;
}
