package com.lms.enrollmentservice.dto;

import lombok.Data;

import java.util.List;

@Data
public class CourseDto {
    private String id;
    private String title;
    private String subtitle;
    private String description;
    private String language;
    private String category;
    private List<String> tags;

    private String thumbnailUrl;
    private String certificateSampleUrl;
    private double price;
    private Boolean isFree;
    private String visibility;

    private Boolean isPublished;
    private Boolean isDeleted;

    private String level;
    private String duration;
    private String instructorName;
    private Double rating;
    private Integer reviewCount;
}
