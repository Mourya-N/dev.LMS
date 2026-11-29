package com.lms.gatewayservice.filter;

import com.lms.gatewayservice.util.JwtUtil;
import io.jsonwebtoken.Claims;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.ArrayList;
import java.util.List;

@Component
public class JwtAuthenticationGatewayFilterFactory extends AbstractGatewayFilterFactory<JwtAuthenticationGatewayFilterFactory.Config> {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationGatewayFilterFactory.class);

    @Autowired
    private JwtUtil jwtUtil;

    public JwtAuthenticationGatewayFilterFactory() {
        super(Config.class);
        log.info("JwtAuthenticationGatewayFilterFactory initialized");
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            String path = exchange.getRequest().getURI().getPath();
            log.info("Incoming Request: {} {}", exchange.getRequest().getMethod(), path);
            log.debug("Headers: {}", exchange.getRequest().getHeaders());

            // 🔓 Skip JWT check for OPTIONS requests (CORS preflight)
            if (org.springframework.http.HttpMethod.OPTIONS.equals(exchange.getRequest().getMethod())) {
                log.info("Bypassing JWT for OPTIONS request: {}", path);
                return chain.filter(exchange);
            }

            // 🔓 Skip JWT check for organization logo endpoint (public)
            if (path.matches("^/api/organizations/[^/]+/logo/?$")) {
                log.info("Bypassing JWT for organization logo endpoint: {}", path);
                return chain.filter(exchange);
            }

            // 🔓 ALWAYS allow Swagger/OpenAPI endpoints
            if (path.startsWith("/v3/api-docs")
                    || path.startsWith("/swagger-ui")
                    || path.startsWith("/webjars")
                    || path.startsWith("/swagger-resources")) {

                log.info("Bypassing JWT for Swagger path: {}", path);
                return chain.filter(exchange);
            }

            //  Excluded paths
            if (config.getExcludedPaths() != null && config.getExcludedPaths().stream().anyMatch(path::startsWith)) {
                log.info("Skipping JWT filter for path: {}", path);
                return chain.filter(exchange);
            }

            String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
            String token = null;
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                token = authHeader.substring(7);
            } else {
                token = exchange.getRequest().getQueryParams().getFirst("token");
            }

            if (token == null || token.isBlank()) {
                log.warn("Missing or invalid token in Authorization header or query parameters");
                exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                return exchange.getResponse().setComplete();
            }

            try {
                Claims claims = jwtUtil.validateToken(token);
                log.info("JWT validated for subject: {}", claims.getSubject());

                ServerHttpRequest modifiedRequest = exchange.getRequest().mutate()
                        .header("X-User-Id", claims.getSubject())
                        .build();

                ServerWebExchange modifiedExchange = exchange.mutate().request(modifiedRequest).build();
                return chain.filter(modifiedExchange); // use modified exchange
            } catch (Exception e) {
                log.error("JWT validation failed: {}", e.getMessage());
                exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                return exchange.getResponse().setComplete();
            }
        };
    }

    public static class Config {
        private List<String> excludedPaths = new ArrayList<>();

        public List<String> getExcludedPaths() {
            return excludedPaths;
        }

        public void setExcludedPaths(List<String> excludedPaths) {
            this.excludedPaths = excludedPaths;
        }
    }
}
