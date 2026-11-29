package com.lms.storageservice.config;


import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletResponseWrapper;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import java.io.IOException;
import java.util.Collection;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class HeaderFilter implements Filter {

    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        HttpServletResponse response = (HttpServletResponse) res;

        HttpServletResponseWrapper wrappedResponse = new HttpServletResponseWrapper(response) {
            @Override
            public void addHeader(String name, String value) {
                if ("Vary".equalsIgnoreCase(name)) {
                    Collection<String> existing = super.getHeaders(name);
                    if (!existing.contains(value)) {
                        super.addHeader(name, value);
                    }
                } else if ("Access-Control-Allow-Origin".equalsIgnoreCase(name)) {
                    // only keep one ACAO
                    if (!super.containsHeader(name)) {
                        super.addHeader(name, value);
                    }
                } else {
                    super.addHeader(name, value);
                }
            }
        };
        chain.doFilter(req, wrappedResponse);
    }
}

