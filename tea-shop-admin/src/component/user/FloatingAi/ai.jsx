
import { useCallback, useEffect, useRef, useState } from "react";
import {
    Mic,
    MicOff,
    X,
    Volume2,
    Bot,
    Grip,
} from "lucide-react";
import styles from "./ai.module.css";

// ============================================
// API CONFIGURATION
// ============================================

const configuredBase = (
    import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

const CHAT_API = configuredBase
    ? configuredBase.endsWith("/api/tea-shop")
        ? `${configuredBase}/ai/customer-chat`
        : `${configuredBase}/api/tea-shop/ai/customer-chat`
    : "/api/tea-shop/ai/customer-chat";

// ============================================
// FLOATING CUSTOMER AI
// ============================================

export default function FloatingCustomerAI() {
    const [isOpen, setIsOpen] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [language, setLanguage] = useState("ta-IN");
    const [message, setMessage] = useState(
        "வணக்கம்! நான் Chai Chew AI. என்ன உதவி வேண்டும்?"
    );

    const recognitionRef = useRef(null);
    const isMountedRef = useRef(true);
    const positionRef = useRef({ x: 0, y: 0 });
    const dragRef = useRef({
        active: false,
        moved: false,
        startX: 0,
        startY: 0,
        initialX: 0,
        initialY: 0,
    });

    const [position, setPosition] = useState(null);

    // ========================================
    // INITIAL POSITION
    // ========================================

    useEffect(() => {
        const updatePosition = () => {
            setPosition((current) => {
                if (current) {
                    return {
                        x: Math.min(
                            current.x,
                            window.innerWidth - 65
                        ),
                        y: Math.min(
                            current.y,
                            window.innerHeight - 65
                        ),
                    };
                }

                return {
                    x: window.innerWidth - 85,
                    y: window.innerHeight - 100,
                };
            });
        };

        updatePosition();
        window.addEventListener("resize", updatePosition);

        return () => {
            window.removeEventListener("resize", updatePosition);
        };
    }, []);

    useEffect(() => {
        if (position) {
            positionRef.current = position;
        }
    }, [position]);

    // ========================================
    // CLEANUP
    // ========================================

    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;

            if (recognitionRef.current) {
                recognitionRef.current.onresult = null;
                recognitionRef.current.onerror = null;
                recognitionRef.current.onend = null;
                recognitionRef.current.abort();
            }

            window.speechSynthesis?.cancel();
        };
    }, []);

    // ========================================
    // TEXT TO SPEECH
    // ========================================

    const speak = useCallback((text) => {
        if (!("speechSynthesis" in window) || !text) {
            return;
        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language;
        utterance.rate = 0.95;
        utterance.pitch = 1;

        utterance.onstart = () => {
            if (isMountedRef.current) {
                setIsSpeaking(true);
            }
        };

        utterance.onend = () => {
            if (isMountedRef.current) {
                setIsSpeaking(false);
            }
        };

        utterance.onerror = () => {
            if (isMountedRef.current) {
                setIsSpeaking(false);
            }
        };

        window.speechSynthesis.speak(utterance);
    }, [language]);

    // ========================================
    // SEND MESSAGE TO BACKEND
    // ========================================

    const sendMessage = useCallback(async (userMessage) => {
        if (!userMessage?.trim()) return;

        setIsLoading(true);
        setMessage("உங்கள் கேள்விக்கான பதிலைத் தேடுகிறேன்...");

        try {
            const customerToken =
                localStorage.getItem("customerToken");

            const response = await fetch(CHAT_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(customerToken
                        ? {
                            Authorization: `Bearer ${customerToken}`,
                        }
                        : {}),
                },
                body: JSON.stringify({
                    message: userMessage.trim(),
                }),
            });

            if (!response.ok) {
                throw new Error(
                    `AI request failed: ${response.status}`
                );
            }

            const data = await response.json();

            const answer =
                data.answer ||
                data.response ||
                data.message ||
                "மன்னிக்கவும், இப்போது பதில் கிடைக்கவில்லை.";

            if (!isMountedRef.current) return;

            setMessage(answer);
            speak(answer);
        } catch (error) {
            console.error("Chai Chew AI error:", error);

            if (!isMountedRef.current) return;

            const errorMessage =
                "மன்னிக்கவும். AI சேவையை இப்போது அணுக முடியவில்லை. சிறிது நேரம் கழித்து முயற்சி செய்யுங்கள்.";

            setMessage(errorMessage);
            speak(errorMessage);
        } finally {
            if (isMountedRef.current) {
                setIsLoading(false);
            }
        }
    }, [speak]);

    // ========================================
    // VOICE RECOGNITION
    // ========================================

    const startListening = useCallback(() => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            const errorMessage =
                "இந்த browser-ல் voice recognition support இல்லை. Chrome browser பயன்படுத்துங்கள்.";

            setMessage(errorMessage);
            speak(errorMessage);
            return;
        }

        if (recognitionRef.current) {
            recognitionRef.current.abort();
        }

        window.speechSynthesis?.cancel();
        setIsSpeaking(false);

        const recognition = new SpeechRecognition();

        recognition.lang = language;
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            if (isMountedRef.current) {
                setIsListening(true);
                setMessage(
                    language === "ta-IN"
                        ? "கேட்டுக்கொண்டிருக்கிறேன்... பேசுங்கள்"
                        : "Listening... Speak now"
                );
            }
        };

        recognition.onresult = (event) => {
            const transcript =
                event.results[0][0].transcript;

            if (transcript?.trim()) {
                sendMessage(transcript);
            }
        };

        recognition.onerror = (event) => {
            if (!isMountedRef.current) return;

            setIsListening(false);

            if (event.error === "not-allowed") {
                setMessage(
                    "Microphone permission கொடுக்கவும்."
                );
            } else if (event.error !== "aborted") {
                setMessage(
                    "குரலை சரியாக கேட்க முடியவில்லை. மீண்டும் முயற்சி செய்யுங்கள்."
                );
            }
        };

        recognition.onend = () => {
            if (isMountedRef.current) {
                setIsListening(false);
            }
        };

        recognitionRef.current = recognition;

        try {
            recognition.start();
        } catch (error) {
            console.error("Speech recognition error:", error);
            setIsListening(false);
        }
    }, [language, sendMessage, speak]);

    // ========================================
    // STOP VOICE
    // ========================================

    const stopVoice = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }

        window.speechSynthesis?.cancel();

        setIsListening(false);
        setIsSpeaking(false);
    };

    // ========================================
    // OPEN / CLOSE
    // ========================================

    const toggleAssistant = () => {
        if (isOpen) {
            stopVoice();
            setIsOpen(false);
        } else {
            setIsOpen(true);
        }
    };

    const closeAssistant = () => {
        stopVoice();
        setIsOpen(false);
    };

    // ========================================
    // DRAGGABLE FLOATING BUTTON
    // ========================================

    const handlePointerDown = (event) => {
        if (event.button !== undefined && event.button !== 0) {
            return;
        }

        event.currentTarget.setPointerCapture(event.pointerId);

        dragRef.current = {
            active: true,
            moved: false,
            startX: event.clientX,
            startY: event.clientY,
            initialX: positionRef.current.x,
            initialY: positionRef.current.y,
        };
    };

    const handlePointerMove = (event) => {
        if (!dragRef.current.active) return;

        const deltaX =
            event.clientX - dragRef.current.startX;

        const deltaY =
            event.clientY - dragRef.current.startY;

        if (
            Math.abs(deltaX) > 5 ||
            Math.abs(deltaY) > 5
        ) {
            dragRef.current.moved = true;
        }

        if (!dragRef.current.moved) return;

        const buttonSize = 62;

        const nextPosition = {
            x: Math.max(
                0,
                Math.min(
                    window.innerWidth - buttonSize,
                    dragRef.current.initialX + deltaX
                )
            ),
            y: Math.max(
                0,
                Math.min(
                    window.innerHeight - buttonSize,
                    dragRef.current.initialY + deltaY
                )
            ),
        };

        setPosition(nextPosition);
    };

    const handlePointerUp = () => {
        if (!dragRef.current.active) return;

        const wasDragged = dragRef.current.moved;

        dragRef.current.active = false;

        if (!wasDragged) {
            toggleAssistant();
        }
    };

    // ========================================
    // RENDER
    // ========================================

    if (!position) return null;

    return (
        <>
            {/* FLOATING AI BUTTON */}

            <button
                type="button"
                className={`${styles.floatingButton} ${
                    isOpen ? styles.buttonHidden : ""
                }`}
                style={{
                    left: `${position.x}px`,
                    top: `${position.y}px`,
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                aria-label="Open Chai Chew AI"
                title="Move or open Chai Chew AI"
            >
                <Bot size={27} />

                <span className={styles.dragIndicator}>
                    <Grip size={12} />
                </span>
            </button>

            {/* AI ASSISTANT PANEL */}

            {isOpen && (
                <div
                    className={styles.overlay}
                    style={{
                        left: `${Math.max(
                            12,
                            Math.min(
                                position.x - 125,
                                window.innerWidth - 340
                            )
                        )}px`,
                        top: `${Math.max(
                            12,
                            Math.min(
                                position.y - 340,
                                window.innerHeight - 390
                            )
                        )}px`,
                    }}
                >
                    <div className={styles.panel}>

                        {/* HEADER */}

                        <div className={styles.header}>
                            <div className={styles.headerInfo}>
                                <div className={styles.headerIcon}>
                                    <Bot size={22} />
                                </div>

                                <div>
                                    <h3>Chai Chew AI</h3>
                                    <span>
                                        Your voice assistant
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                className={styles.closeButton}
                                onClick={closeAssistant}
                                aria-label="Close assistant"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* AI VISUAL */}

                        <div className={styles.assistantBody}>
                            <div
                                className={`${styles.aiOrb} ${
                                    isListening
                                        ? styles.listening
                                        : ""
                                } ${
                                    isSpeaking
                                        ? styles.speaking
                                        : ""
                                }`}
                            >
                                <Bot size={42} />
                            </div>

                            <h4>
                                {isListening
                                    ? "I'm listening"
                                    : isSpeaking
                                        ? "Speaking..."
                                        : isLoading
                                            ? "Thinking..."
                                            : "How can I help?"}
                            </h4>

                            <p className={styles.message}>
                                {message}
                            </p>

                            {/* LANGUAGE */}

                            <div className={styles.languageSwitch}>
                                <button
                                    type="button"
                                    className={
                                        language === "ta-IN"
                                            ? styles.activeLanguage
                                            : ""
                                    }
                                    onClick={() => {
                                        stopVoice();
                                        setLanguage("ta-IN");
                                    }}
                                >
                                    தமிழ்
                                </button>

                                <button
                                    type="button"
                                    className={
                                        language === "en-IN"
                                            ? styles.activeLanguage
                                            : ""
                                    }
                                    onClick={() => {
                                        stopVoice();
                                        setLanguage("en-IN");
                                    }}
                                >
                                    English
                                </button>
                            </div>

                            {/* VOICE CONTROL */}

                            <button
                                type="button"
                                className={`${styles.micButton} ${
                                    isListening
                                        ? styles.micActive
                                        : ""
                                }`}
                                onClick={
                                    isListening
                                        ? stopVoice
                                        : startListening
                                }
                                disabled={isLoading}
                                aria-label={
                                    isListening
                                        ? "Stop listening"
                                        : "Start speaking"
                                }
                            >
                                {isListening ? (
                                    <MicOff size={25} />
                                ) : (
                                    <Mic size={25} />
                                )}
                            </button>

                            <span className={styles.micHint}>
                                {isLoading
                                    ? "Please wait..."
                                    : isListening
                                        ? "Tap to stop"
                                        : "Tap the microphone and speak"}
                            </span>
                        </div>

                        {/* FOOTER */}

                        <div className={styles.footer}>
                            <Volume2 size={14} />
                            <span>
                                Voice-powered by Chai Chew AI
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
