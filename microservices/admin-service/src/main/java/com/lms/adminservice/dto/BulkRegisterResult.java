package com.lms.adminservice.dto;

import lombok.Getter;
import lombok.Setter;
import com.lms.adminservice.dto.response.StudentDto;

import java.util.List;

@Getter
@Setter
public class BulkRegisterResult {

    private List<SuccessItem> registered;
    private List<FailedItem> failed;
    private List<StudentDto> studentDetails;

    public BulkRegisterResult(List<SuccessItem> registered, List<FailedItem> failed, List<StudentDto> studentDetails) {
        this.registered = registered;
        this.failed = failed;
         this.studentDetails= studentDetails;
    }


}
