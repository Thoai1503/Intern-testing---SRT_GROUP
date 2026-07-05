package com.thoai.testing.config;



import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

  @Override
  public void addCorsMappings(CorsRegistry registry) {
      registry.addMapping("/**")
              .allowedOrigins(
                      "http://localhost:5173",
                            "http://localhost:82",
                            "http://103.118.28.72:82",
                            "https://todoapp-srt.duckdns.org/",
                            "http://your-frontend-domain.com"

                   
              )
              .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
              .allowedHeaders("*")
              .allowCredentials(true)
              .maxAge(3600);
  }
}
