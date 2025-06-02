package com.auction.labProject;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EnableCaching
public class LabProjectApplication {
	public static void main(String[] args) {
		SpringApplication.run(LabProjectApplication.class, args);
	}

}











//package com.auction.labProject;
//import io.jsonwebtoken.security.Keys;
//import io.jsonwebtoken.io.Encoders;
//public class LabProjectApplication {
//
//	public static void main(String[] args) {
//		// Generate a 256-bit (32-byte) secret key
//		String secret = Encoders.BASE64.encode(
//				Keys.secretKeyFor(io.jsonwebtoken.SignatureAlgorithm.HS256).getEncoded()
//		);
//		System.out.println("Generated JWT Secret: " + secret);
//	}
//}