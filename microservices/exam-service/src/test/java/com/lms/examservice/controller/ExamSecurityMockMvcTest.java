package com.lms.examservice.controller;

import com.lms.examservice.config.MethodSecurityConfig;
import com.lms.examservice.config.SecurityConfig;
import com.lms.examservice.service.ExamAttemptService;
import com.lms.examservice.service.ExamService;
import com.lms.examservice.service.QuestionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {ExamController.class, QuestionController.class, ExamAttemptController.class})
@Import({SecurityConfig.class, MethodSecurityConfig.class})
@TestPropertySource(properties = "jwt.secret=test-secret-test-secret-test-secret-123456")
class ExamSecurityMockMvcTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ExamService examService;

    @MockBean
    private QuestionService questionService;

    @MockBean
    private ExamAttemptService examAttemptService;

    @Test
    void unauthenticatedRequest_shouldReturn401() throws Exception {
        mockMvc.perform(get("/api/exams/1"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void userRole_shouldAccessReadEndpoints() throws Exception {
        when(examService.getExamById(anyLong())).thenReturn(null);
        when(questionService.getQuestionsByType(any())).thenReturn(java.util.Collections.emptyList());
        when(examAttemptService.getAttemptById(anyLong())).thenReturn(null);

        mockMvc.perform(get("/api/exams/1")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_USER"))))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/exams/questions/type/MCQ")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_USER"))))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/exams/attempts/1")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_USER"))))
                .andExpect(status().isOk());
    }

    @Test
    void userRole_shouldNotAccessAdminWriteEndpoints() throws Exception {
        mockMvc.perform(post("/api/exams")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_USER")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/exams/questions/1")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_USER")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void orgAdminRole_shouldAccessAdminWriteEndpoints() throws Exception {
        when(examService.createExam(any())).thenReturn(null);
        when(questionService.updateQuestion(anyLong(), any())).thenReturn(null);

        mockMvc.perform(post("/api/exams")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ORG_ADMIN")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk());

        mockMvc.perform(put("/api/exams/questions/1")
                        .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_ORG_ADMIN")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk());
    }
}
