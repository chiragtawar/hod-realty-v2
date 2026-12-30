package com.hodrealty.security.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaFallbackController {

    @GetMapping(value = {
            "/",
            "/owner",
            "/owner/**",
            "/tenant",
            "/tenant/**",
            "/login",
            "/register"
    })
    public String forwardSpa() {
        return "forward:/index.html";
    }
}
