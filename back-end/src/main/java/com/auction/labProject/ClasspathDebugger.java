package com.auction.labProject;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.web.method.ControllerAdviceBean;

@Component
public class ClasspathDebugger implements CommandLineRunner {
    @Override
    public void run(String... args) throws Exception {
        System.out.println("Spring WebMVC Version: " +
                ControllerAdviceBean.class.getPackage().getImplementationVersion());
        System.out.println("Classpath: " + System.getProperty("java.class.path"));
        System.out.println(org.springframework.web.method.ControllerAdviceBean.class.getPackage().getImplementationVersion());

    }
}