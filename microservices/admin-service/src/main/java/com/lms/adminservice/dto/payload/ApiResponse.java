package com.lms.adminservice.dto.payload;

import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
public class ApiResponse<T> {
      private boolean status;
      private String message;
      private T data;


      public ApiResponse() {
      }

      public ApiResponse(boolean status, T data) {
            this.status = status;
            this.data = data;
      }

      public ApiResponse(boolean status, String message, T data) {
            this.status = status;
            this.message = message;
            this.data = data;
      }

      public static <T> ApiResponse<T> success(String message, T data) {
            return new ApiResponse<>(true, message, data);
      }

      public static <T> ApiResponse<T> error(String message) {
            return new ApiResponse<>(false, message, null);
      }


}



