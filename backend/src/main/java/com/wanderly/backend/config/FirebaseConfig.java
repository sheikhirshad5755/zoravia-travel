package com.wanderly.backend.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.cloud.FirestoreClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

@Configuration
@Profile("firestore")
public class FirebaseConfig {

    private static final Logger log = LoggerFactory.getLogger(FirebaseConfig.class);

    @Value("${firebase.credentials-path:}")
    private String credentialsPath;

    @Value("${firebase.project-id:}")
    private String projectId;

    @Bean
    public FirebaseApp firebaseApp() throws IOException {
        if (!FirebaseApp.getApps().isEmpty()) {
            return FirebaseApp.getInstance();
        }

        GoogleCredentials credentials = resolveCredentials();
        FirebaseOptions.Builder optionsBuilder = FirebaseOptions.builder()
                .setCredentials(credentials);

        if (projectId != null && !projectId.isBlank()) {
            optionsBuilder.setProjectId(projectId.trim());
        }

        FirebaseApp app = FirebaseApp.initializeApp(optionsBuilder.build());
        log.info("Initialized FirebaseApp '{}' for Cloud Firestore persistence.", app.getName());
        return app;
    }

    @Bean
    public Firestore firestore(FirebaseApp firebaseApp) {
        return FirestoreClient.getFirestore(firebaseApp);
    }

    @Bean
    public FirebaseAuth firebaseAuth(FirebaseApp firebaseApp) {
        return FirebaseAuth.getInstance(firebaseApp);
    }

    private GoogleCredentials resolveCredentials() throws IOException {
        if (credentialsPath != null && !credentialsPath.isBlank()) {
            Path path = Path.of(credentialsPath.trim());
            if (!Files.exists(path) || !Files.isRegularFile(path)) {
                throw new IllegalStateException(
                        "Firebase service account file not found at FIREBASE_CREDENTIALS_PATH=" + path
                                + ". Verify the path or switch to SPRING_PROFILES_ACTIVE=local for in-memory mode."
                );
            }
            log.info("Loading Firebase credentials from external file path: {}", path.getFileName());
            try (InputStream stream = Files.newInputStream(path)) {
                return GoogleCredentials.fromStream(stream);
            }
        }

        try {
            log.info("Loading Firebase credentials via Google Application Default Credentials (ADC).");
            return GoogleCredentials.getApplicationDefault();
        } catch (IOException ex) {
            throw new IllegalStateException(
                    "Firestore profile is active, but no Firebase credentials were available. "
                            + "On Cloud Run, attach a runtime service account with Firestore permissions. "
                            + "Locally, set FIREBASE_CREDENTIALS_PATH (or GOOGLE_APPLICATION_CREDENTIALS), "
                            + "or run with SPRING_PROFILES_ACTIVE=local for in-memory mode.",
                    ex
            );
        }
    }
}
