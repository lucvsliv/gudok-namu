package com.gudoknamu.api.application.service

import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter
import java.io.IOException
import java.util.concurrent.ConcurrentHashMap

@Service
class NotificationService {
    private val logger = LoggerFactory.getLogger(NotificationService::class.java)
    
    // Key: userEmail, Value: SseEmitter
    private val emitters = ConcurrentHashMap<String, SseEmitter>()

    fun subscribe(userEmail: String): SseEmitter {
        // Timeout is set to 60 minutes
        val emitter = SseEmitter(60 * 60 * 1000L)
        
        emitters[userEmail] = emitter

        emitter.onCompletion {
            logger.info("SSE Emitter for user $userEmail completed.")
            emitters.remove(userEmail)
        }
        
        emitter.onTimeout {
            logger.info("SSE Emitter for user $userEmail timed out.")
            emitter.complete()
            emitters.remove(userEmail)
        }
        
        emitter.onError { e ->
            logger.error("SSE Emitter for user $userEmail error: ${e?.message}")
            emitters.remove(userEmail)
        }

        // Send a dummy initialization event
        try {
            emitter.send(SseEmitter.event().name("init").data("connected"))
        } catch (e: IOException) {
            emitters.remove(userEmail)
        }

        logger.info("User $userEmail subscribed to notifications.")
        return emitter
    }

    fun sendNotification(userEmail: String, eventName: String, data: Any) {
        val emitter = emitters[userEmail]
        if (emitter != null) {
            try {
                emitter.send(SseEmitter.event().name(eventName).data(data))
                logger.info("Sent $eventName notification to $userEmail")
            } catch (e: IOException) {
                logger.error("Error sending notification to $userEmail: ${e.message}")
                emitters.remove(userEmail)
            }
        } else {
            logger.warn("No active SSE connection for user $userEmail")
        }
    }
}
