package com.lms.notification.config;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

@Configuration
@EnableAsync
public class AsyncConfig {

    @Bean(name = "emailExecutor")
    public Executor emailExecutor() {

        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();

        executor.setCorePoolSize(10);     // 🔥 increased base threads
        executor.setMaxPoolSize(30);      // 🔥 higher peak capacity
        executor.setQueueCapacity(200);   // 🔥 large buffer for bulk

        executor.setThreadNamePrefix("EmailThread-");

        // 🔥 important tuning
        executor.setKeepAliveSeconds(60);
        executor.setAllowCoreThreadTimeOut(true);

        executor.initialize();
        return executor;
    }
}
