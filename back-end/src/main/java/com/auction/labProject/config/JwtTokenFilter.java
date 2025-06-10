package com.auction.labProject.config;

import com.auction.labProject.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.List;

@Slf4j
@Component
public class JwtTokenFilter extends OncePerRequestFilter {

    private static final String AUTH_HEADER = "Authorization";
    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtTokenUtil jwtTokenUtil;
    private final UserRepository userRepository;

    public JwtTokenFilter(JwtTokenUtil jwtTokenUtil, UserRepository userRepository) {
        this.jwtTokenUtil = jwtTokenUtil;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        log.info("JWT Filter processing request: {}", request.getRequestURI());

        try {
            final String header = request.getHeader(AUTH_HEADER);

            if (header == null || !header.startsWith(BEARER_PREFIX)) {
                chain.doFilter(request, response);
                return;
            }

            final String token = header.substring(BEARER_PREFIX.length()).trim();

            if (jwtTokenUtil.validateToken(token)) {
                authenticateUser(token, request);
            }

        } catch (Exception ex) {
            log.error("JWT authentication failed", ex);
            SecurityContextHolder.clearContext();
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Authentication failed");
            return;
        }

        chain.doFilter(request, response);
    }

    private void authenticateUser(String token, HttpServletRequest request) {
        String email = jwtTokenUtil.extractUsername(token);
        log.info("Extracted email from token: {}", email);

        userRepository.findByEmail(email)
                .ifPresentOrElse(user -> {
                    log.info("User found in DB: {}", user.getEmail());

                    // Restrict admin from accessing buyer-only endpoints
                    if (user.getRole().name().equals("ADMIN") &&
                            (request.getServletPath().equals("/api/bids/user") ||
                                    request.getServletPath().equals("/api/bids/place") ||
                                    request.getServletPath().equals("/api/payment/initialize") ||
                                    request.getServletPath().equals("/api/payment/verify") ||
                                    request.getServletPath().matches("/api/transactions/\\d+"))
                    ) {
                        log.warn("Admin access denied for path: {}", request.getServletPath());
                        return;
                    }

                    List<GrantedAuthority> authorities = Collections.singletonList(
                            new SimpleGrantedAuthority("ROLE_" + user.getRole().name())
                    );

                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    user,
                                    null,
                                    authorities
                            );

                    authentication.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request)
                    );

                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }, () -> {
                    log.warn("No user found with email: {}", email);
                });
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();
        String method = request.getMethod();

        // Allow auth and documentation
        if (path.startsWith("/api/auth")) return true;
        if (path.startsWith("/swagger-ui") || path.startsWith("/v3/api-docs")) return true;

        // Allow public user and auction endpoints
        if ("/api/users".equals(path) && method.equalsIgnoreCase("POST")) return true;
        if ("/api/users/register".equals(path) && method.equalsIgnoreCase("POST")) return true;
        if ("/api/categories".equals(path) && method.equalsIgnoreCase("GET")) return true;
        if (path.startsWith("/api/auctions/category/") && method.equalsIgnoreCase("GET")) return true;
        if ("/api/auctions".equals(path) && method.equalsIgnoreCase("GET")) return true;
        if ("/api/password-resets".equals(path) && method.equalsIgnoreCase("GET")) return true;
        if ("/api/faqs".equals(path) && method.equalsIgnoreCase("GET")) return true;
        if ("/api/auth/request-reset".equals(path) && method.equalsIgnoreCase("GET")) return true;
        if ("/api/verification/verify".equals(path) && method.equalsIgnoreCase("POST")) return true;
        if ("/api/verification/send-code".equals(path) && method.equalsIgnoreCase("POST")) return true;

        // Buyer-only endpoints
        if ("/api/bids/user".equals(path) && method.equalsIgnoreCase("GET")) return false;
        if ("/api/bids/place".equals(path) && method.equalsIgnoreCase("POST")) return false;
        if ("/api/payment/initialize".equals(path) && method.equalsIgnoreCase("POST")) return false;
        if ("/api/payment/verify".equals(path) && method.equalsIgnoreCase("GET")) return false;
        if (path.matches("/api/transactions/\\d+") && method.equalsIgnoreCase("GET")) return false;

        // Allow public static assets
        if (path.startsWith("/images/")) return true;

        return false;
    }
}
