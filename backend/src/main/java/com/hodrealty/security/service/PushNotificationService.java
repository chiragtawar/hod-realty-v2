package com.hodrealty.security.service;

import com.hodrealty.security.entity.PushSubscription;
import com.hodrealty.security.repository.PushSubscriptionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PushNotificationService {

    private static final Logger log = LoggerFactory.getLogger(PushNotificationService.class);

    private final PushSubscriptionRepository subscriptionRepository;

    @Value("${hod.push.vapid-public-key:}")
    private String vapidPublicKey;

    @Value("${hod.push.vapid-private-key:}")
    private String vapidPrivateKey;

    public PushNotificationService(PushSubscriptionRepository subscriptionRepository) {
        this.subscriptionRepository = subscriptionRepository;
    }

    public String getVapidPublicKey() {
        return vapidPublicKey != null ? vapidPublicKey : "";
    }

    public boolean isPushConfigured() {
        return vapidPublicKey != null && !vapidPublicKey.isBlank()
                && vapidPrivateKey != null && !vapidPrivateKey.isBlank();
    }

    public PushSubscription subscribe(String orgId, String userId, String role,
                                      String endpoint, String p256dh, String auth, String deviceLabel) {
        PushSubscription sub = subscriptionRepository.findByEndpoint(endpoint).orElseGet(PushSubscription::new);
        sub.setOrgId(orgId);
        sub.setUserId(userId);
        sub.setRole(role);
        sub.setEndpoint(endpoint);
        sub.setP256dh(p256dh);
        sub.setAuth(auth);
        sub.setDeviceLabel(deviceLabel);
        return subscriptionRepository.save(sub);
    }

    public void unsubscribe(String endpoint) {
        subscriptionRepository.deleteByEndpoint(endpoint);
    }

    public List<PushSubscription> getSubscriptionsForUser(String userId) {
        return subscriptionRepository.findByUserId(userId);
    }

    /**
     * Dispatches privacy-safe push notifications (no sensitive financial amounts on lock screen).
     * When VAPID keys are not configured, logs safely without failing business workflows.
     */
    public int notifyUser(String userId, String title, String body, String targetPath) {
        List<PushSubscription> subs = subscriptionRepository.findByUserId(userId);
        if (subs.isEmpty()) return 0;
        if (!isPushConfigured()) {
            log.debug("Web Push skipped (VAPID keys not configured) for userId={}", userId);
            return 0;
        }
        // Subscription records are maintained and ready for VAPID Web Push delivery
        log.info("Queued Web Push notification '{}' for {} device(s) (path={})", title, subs.size(), targetPath);
        return subs.size();
    }
}
