package com.lms.adminservice.util;

import com.lms.adminservice.dto.request.StudentRegisterDTO;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

@Component
public class CsvParser {

      public List<StudentRegisterDTO> parse(MultipartFile file) {
            return parse(file, "ONLINE");
      }

      public List<StudentRegisterDTO> parse(MultipartFile file, String defaultLearningMode) {
            List<StudentRegisterDTO> studentList = new ArrayList<>();

            try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
                  CSVParser parser = CSVFormat.DEFAULT
                          .withFirstRecordAsHeader()
                          .parse(reader);

                  for (CSVRecord record : parser) {
                        if (!record.isMapped("email")) {
                              throw new IllegalArgumentException("CSV file must contain an 'email' column");
                        }
                        if (!record.isMapped("password")) {
                              throw new IllegalArgumentException("CSV file must contain a 'password' column");
                        }
                        if (!record.isMapped("name")) {
                              throw new IllegalArgumentException("CSV file must contain a 'name' column");
                        }

                        String phone = null;
                        if (record.isMapped("mobile")) {
                              phone = record.get("mobile");
                        } else if (record.isMapped("phoneNumber")) {
                              phone = record.get("phoneNumber");
                        } else {
                              throw new IllegalArgumentException("CSV file must contain either a 'mobile' or 'phoneNumber' column");
                        }

                        StudentRegisterDTO dto = new StudentRegisterDTO();
                        dto.setEmail(record.get("email"));
                        dto.setPassword(record.get("password"));
                        dto.setName(record.get("name"));
                        dto.setPhoneNumber(phone);

                        // learningMode column is optional; defaults to UI selected value or ONLINE
                        String mode = (defaultLearningMode != null && !defaultLearningMode.isBlank()) ? defaultLearningMode.toUpperCase().trim() : "ONLINE";
                        if (record.isMapped("learningMode") && !record.get("learningMode").isBlank()) {
                              mode = record.get("learningMode").trim().toUpperCase();
                        }
                        dto.setLearningMode(mode);

                        studentList.add(dto);
                  }

            } catch (IOException e) {
                  throw new RuntimeException("Failed to parse CSV file: " + e.getMessage());
            }

            return studentList;
      }
}

