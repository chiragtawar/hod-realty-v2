package com.hodrealty.security.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;

/**
 * Ensures PWA entry points, service worker scripts, and version metadata are never cached indefinitely.
 */
@Component
public class PwaCacheHeaderFilter extends OncePerRequestFilter {

    private static final Set<String> NO_CACHE_PATHS = Set.of(
            "/", "/index.html", "/sw.js", "/registerSW.js", "/push-sw.js", "/version.json", "/manifest.webmanifest"
    );

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String uri = request.getRequestURI();
        if (uri != null && NO_CACHE_PATHS.contains(uri)) {
            response.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
            response.setHeader("Pragma", "no-cache");
        }
        filterChain.doFilter(request, response);
    }
}
