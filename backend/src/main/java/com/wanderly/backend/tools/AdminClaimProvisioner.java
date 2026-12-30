package com.wanderly.backend.tools;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.UserRecord;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;

/**
 * Trusted server-side CLI utility ONLY — never expose admin claim assignment via HTTP.
 *
 * Usage (PowerShell):
 *   $env:FIREBASE_CREDENTIALS_PATH = "C:\path\to\service-account.json"
 *   $env:FIREBASE_PROJECT_ID = "zoraviatravels"
 *   .\gradlew.bat provisionAdmin --args="admin@example.com"
 *
 * To revoke admin privileges:
 *   .\gradlew.bat provisionAdmin --args="admin@example.com --revoke"
 */
public class AdminClaimProvisioner {

    public static void main(String[] args) throws Exception {
        if (args.length < 1 || args[0].isBlank()) {
            System.err.println("Usage: AdminClaimProvisioner <user-email-or-uid> [--revoke]");
            System.exit(1);
        }

        String identifier = args[0].trim();
        boolean revoke = args.length > 1 && "--revoke".equalsIgnoreCase(args[1].trim());

        String credentialsPath = System.getenv("FIREBASE_CREDENTIALS_PATH");
        String projectId = System.getenv("FIREBASE_PROJECT_ID");

        GoogleCredentials credentials;
        if (credentialsPath != null && !credentialsPath.isBlank()) {
            Path path = Path.of(credentialsPath.trim());
            if (!Files.exists(path) || !Files.isRegularFile(path)) {
                throw new IllegalStateException("Service account file not found: " + path);
            }
            try (InputStream stream = Files.newInputStream(path)) {
                credentials = GoogleCredentials.fromStream(stream);
            }
        } else {
            credentials = GoogleCredentials.getApplicationDefault();
        }

        FirebaseOptions.Builder builder = FirebaseOptions.builder().setCredentials(credentials);
        if (projectId != null && !projectId.isBlank()) {
            builder.setProjectId(projectId.trim());
        }
        FirebaseApp.initializeApp(builder.build());

        FirebaseAuth auth = FirebaseAuth.getInstance();
        UserRecord user = identifier.contains("@")
                ? auth.getUserByEmail(identifier)
                : auth.getUser(identifier);

        Map<String, Object> claims = new HashMap<>(user.getCustomClaims());
        if (revoke) {
            claims.remove("admin");
        } else {
            claims.put("admin", true);
        }

        auth.setCustomUserClaims(user.getUid(), claims);
        auth.revokeRefreshTokens(user.getUid());

        System.out.println((revoke ? "REVOKED" : "GRANTED")
                + " admin=true custom claim for uid=" + user.getUid()
                + ", email=" + user.getEmail()
                + " (refresh tokens revoked; user must sign in again).");
    }
}
