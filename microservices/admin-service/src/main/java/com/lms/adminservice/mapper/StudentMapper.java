package com.lms.adminservice.mapper;

import com.lms.adminservice.dto.request.StudentRegisterDTO;
import com.lms.adminservice.model.Student;
import com.lms.adminservice.dto.response.StudentResponseDTO;

public interface StudentMapper {

      Student map(StudentRegisterDTO request);

      StudentResponseDTO toDTO(Student student);
}

