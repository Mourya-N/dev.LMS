package com.lms.adminservice.dto.request;

import com.lms.adminservice.validation.ValidPhoneNumber;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;


@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class StudentRegisterDTO {

      @NotBlank(message = "Name is required")
      private String name;
      @NotBlank(message = "Email is required")
      @Email(message = "Invalid email format")
      private String email;
      @NotBlank(message = "Password is required")
      private String password;
      @JsonProperty("mobile")
      @NotBlank(message = "Phone number is required")
      @ValidPhoneNumber(message = "Invalid phone number")
      private String phoneNumber;

      /**
       * Optional learning mode. Accepted values: "ONLINE" or "OFFLINE".
       * Defaults to "ONLINE" when not supplied (e.g., in older CSV uploads).
       */
      private String learningMode = "ONLINE";

}
