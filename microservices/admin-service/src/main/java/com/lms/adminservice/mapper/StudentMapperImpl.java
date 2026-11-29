package com.lms.adminservice.mapper;

import com.lms.adminservice.dto.request.StudentRegisterDTO;
import com.lms.adminservice.dto.response.StudentResponseDTO;
import com.lms.adminservice.enums.LearningMode;
import com.lms.adminservice.model.Student;
import org.springframework.stereotype.Component;

@Component
public class StudentMapperImpl implements StudentMapper {

    @Override
    public Student map(StudentRegisterDTO request) {
        if (request == null) {
            return null;
        }

        Student.StudentBuilder student = Student.builder();

        student.name(request.getName());
        student.email(request.getEmail());
        student.password(request.getPassword());
        student.phoneNumber(request.getPhoneNumber());

        // Map learningMode; default to ONLINE if absent or invalid
        try {
            student.learningMode(LearningMode.valueOf(
                request.getLearningMode() != null ? request.getLearningMode().toUpperCase() : "ONLINE"
            ));
        } catch (IllegalArgumentException e) {
            student.learningMode(LearningMode.ONLINE);
        }

        return student.build();
    }

    @Override
    public StudentResponseDTO toDTO(Student student) {
        if (student == null) {
            return null;
        }

        StudentResponseDTO studentResponseDTO = new StudentResponseDTO();

        studentResponseDTO.setName(student.getName());

        return studentResponseDTO;
    }
}
