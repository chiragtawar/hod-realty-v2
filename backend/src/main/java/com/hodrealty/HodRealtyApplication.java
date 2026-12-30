package com.hodrealty;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class HodRealtyApplication {

    public static void main(String[] args) {
        SpringApplication.run(HodRealtyApplication.class, args);
    }
}
