package com.hodrealty;

import com.hodrealty.security.context.TenantContext;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class OrganizationIsolationTest {

    @AfterEach
    void tearDown() {
        TenantContext.clear();
    }

    @Test
    @DisplayName("Should set, get, and clear TenantContext in the same thread")
    void testTenantContextBasicLifecycle() {
        assertNull(TenantContext.getTenantId());

        TenantContext.setTenantId("org-alpha");
        assertEquals("org-alpha", TenantContext.getTenantId());

        TenantContext.clear();
        assertNull(TenantContext.getTenantId());
    }

    @Test
    @DisplayName("Should maintain strict ThreadLocal isolation across multiple concurrent threads")
    void testMultiTenantThreadIsolation() throws InterruptedException {
        TenantContext.setTenantId("org-main-thread");

        AtomicReference<String> threadOneOrg = new AtomicReference<>();
        AtomicReference<String> threadTwoOrg = new AtomicReference<>();
        CountDownLatch latch = new CountDownLatch(2);

        Thread thread1 = new Thread(() -> {
            try {
                TenantContext.setTenantId("org-thread-one");
                Thread.sleep(50);
                threadOneOrg.set(TenantContext.getTenantId());
            } catch (InterruptedException ignored) {
            } finally {
                TenantContext.clear();
                latch.countDown();
            }
        });

        Thread thread2 = new Thread(() -> {
            try {
                TenantContext.setTenantId("org-thread-two");
                Thread.sleep(50);
                threadTwoOrg.set(TenantContext.getTenantId());
            } catch (InterruptedException ignored) {
            } finally {
                TenantContext.clear();
                latch.countDown();
            }
        });

        thread1.start();
        thread2.start();
        latch.await();

        // Verify each thread had isolated org context
        assertEquals("org-thread-one", threadOneOrg.get());
        assertEquals("org-thread-two", threadTwoOrg.get());

        // Verify main thread was untouched
        assertEquals("org-main-thread", TenantContext.getTenantId());
    }
}
