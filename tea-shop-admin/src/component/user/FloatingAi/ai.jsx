
import { useCallback, useEffect, useRef, useState } from "react";
import {
    Bot,
    X,
    Mic,
    MicOff,
    Volume2,
    VolumeX,
    Sparkles,
    Languages,
    Move,
} from "lucide-react";

import styles from "./ai.module.css";

const AI_API_URL = "/api/tea-shop/ai/customer-chat";

const FloatingCustomerAI = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isThinking, setIsThinking] = useState(false);
    const [voiceEnabled, setVoiceEnabled] = useState(true);
    const [language, setLanguage] = useState("ta-IN");
    const [status, setStatus] = useState("Ready to help you");

    const [position, setPosition] = useState({
        x: typeof window !== "undefined" ? window.innerWidth - 85 : 300,
        y: typeof window !== "undefined" ? window.innerHeight - 150 : 500,
    });

    const recognitionRef = useRef(null);
    const utteranceRef = useRef(null);

    const isOpenRef = useRef(false);
    const busyRef = useRef(false);
    const dragRef = useRef(null);
    const draggedRef = useRef(false);
    const suppressClickRef = useRef(false);

    const recognitionSupported =
        typeof window !== "undefined" &&
        ("SpeechRecognition" in window ||
            "webkitSpeechRecognition" in window);

    // Keep floating button inside screen when window resizes.
    useEffect(() => {
        const handleResize = () => {
            setPosition((previous) => ({
                x: Math.max(
                    10,
                    Math.min(previous.x, window.innerWidth - 65)
                ),
                y: Math.max(
                    10,
                    Math.min(previous.y, window.innerHeight - 65)
                ),
            }));
        };

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    // Stop voice activity when component closes or unmounts.
    const stopVoice = useCallback(() => {
        try {
            recognitionRef.current?.stop();
        } catch (error) {
            // Recognition may already be stopped.
        }

        recognitionRef.current = null;

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        setIsListening(false);
        setIsSpeaking(false);
        setIsThinking(false);

        busyRef.current = false;
    }, []);

    useEffect(() => {
        return () => {
            isOpenRef.current = false;

            try {
                recognitionRef.current?.abort();
            } catch (error) {
                // Ignore cleanup errors.
            }

            if ("speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    // Speak AI response or greeting.
    const speakText = useCallback(
        (text, onFinished) => {
            if (!voiceEnabled || !("speechSynthesis" in window)) {
                onFinished?.();
                return;
            }

            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);

            utterance.lang = language;
            utterance.rate = 0.92;
            utterance.pitch = 1;
            utterance.volume = 1;

            utteranceRef.current = utterance;

            utterance.onstart = () => {
                setIsSpeaking(true);
                setStatus("Speaking...");
            };

            utterance.onend = () => {
                setIsSpeaking(false);
                utteranceRef.current = null;
                onFinished?.();
            };

            utterance.onerror = () => {
                setIsSpeaking(false);
                utteranceRef.current = null;
                onFinished?.();
            };

            window.speechSynthesis.speak(utterance);
        },
        [language, voiceEnabled]
    );

    // Start microphone listening.
    const startListening = useCallback(() => {
        if (!isOpenRef.current || busyRef.current) return;

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setStatus("Voice recognition is not supported in this browser.");
            return;
        }

        try {
            recognitionRef.current?.abort();
        } catch (error) {
            // Ignore previous recognition instance.
        }

        const recognition = new SpeechRecognition();

        recognition.lang = language;
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognitionRef.current = recognition;

        recognition.onstart = () => {
            setIsListening(true);
            setStatus("Listening... Speak now");
        };

        recognition.onresult = (event) => {
            const spokenText =
                event.results[event.results.length - 1][0].transcript.trim();

            if (spokenText) {
                handleVoiceQuestion(spokenText);
            }
        };

        recognition.onerror = (event) => {
            setIsListening(false);

            if (event.error === "not-allowed") {
                setStatus("Please allow microphone access.");
            } else if (event.error === "no-speech") {
                setStatus("I didn't hear anything. Tap the microphone to retry.");
            } else if (event.error !== "aborted") {
                setStatus("Microphone error. Please try again.");
            }
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        try {
            recognition.start();
        } catch (error) {
            setIsListening(false);
            setStatus("Unable to start microphone. Please try again.");
        }
    }, [language]);

    // Send spoken question to Spring Boot.
    const handleVoiceQuestion = async (spokenText) => {
        if (busyRef.current) return;

        busyRef.current = true;

        setIsListening(false);
        setIsThinking(true);
        setStatus("Thinking about your question...");

        try {
            const token = localStorage.getItem("customerToken");

            const response = await fetch(AI_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token
                        ? { Authorization: `Bearer ${token}` }
                        : {}),
                },
                body: JSON.stringify({
                    message: spokenText,
                }),
            });

            if (!response.ok) {
                throw new Error("AI request failed");
            }

            const data = await response.json();

            const answer =
                data.answer ||
                data.response ||
                data.message ||
                data.content ||
                "Sorry, I couldn't find an answer.";

            setIsThinking(false);

            speakText(answer, () => {
                busyRef.current = false;

                if (isOpenRef.current) {
                    setStatus("Ready to listen again");

                    // Continue voice conversation.
                    setTimeout(() => {
                        if (isOpenRef.current && !busyRef.current) {
                            startListening();
                        }
                    }, 500);
                }
            });
        } catch (error) {
            console.error("Chai Chew AI error:", error);

            setIsThinking(false);

            speakText(
                "Sorry! I am having trouble connecting. Please try again.",
                () => {
                    busyRef.current = false;

                    if (isOpenRef.current) {
                        setStatus("Ready to listen again");
                    }
                }
            );
        }
    };

    // Open voice assistant.
    const openAssistant = () => {
        isOpenRef.current = true;
        setIsOpen(true);

        setStatus("Welcome to Chai Chew");

        const customerName =
            localStorage.getItem("customerName") || "there";

        const greeting = `Hello ${customerName}! Welcome to Chai Chew. How can I help you today?`;

        speakText(greeting, () => {
            if (isOpenRef.current) {
                setStatus("Ready to listen");
                startListening();
            }
        });
    };

    // Close assistant.
    const closeAssistant = () => {
        isOpenRef.current = false;
        setIsOpen(false);
        stopVoice();
        setStatus("Ready to help you");
    };

    // Manually control microphone.
    const toggleMicrophone = () => {
        if (isListening) {
            try {
                recognitionRef.current?.stop();
            } catch (error) {
                // Ignore.
            }

            setIsListening(false);
            setStatus("Microphone paused");
            return;
        }

        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        }

        if (!busyRef.current) {
            startListening();
        }
    };

    // Drag floating button anywhere on the screen.
    const handlePointerDown = (event) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;

        draggedRef.current = false;

        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            initialX: position.x,
            initialY: position.y,
        };

        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event) => {
        if (!dragRef.current) return;

        const drag = dragRef.current;

        const deltaX = event.clientX - drag.startX;
        const deltaY = event.clientY - drag.startY;

        if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
            draggedRef.current = true;
        }

        if (!draggedRef.current) return;

        const buttonSize = 58;

        setPosition({
            x: Math.max(
                5,
                Math.min(
                    drag.initialX + deltaX,
                    window.innerWidth - buttonSize - 5
                )
            ),
            y: Math.max(
                5,
                Math.min(
                    drag.initialY + deltaY,
                    window.innerHeight - buttonSize - 5
                )
            ),
        });
    };

    const handlePointerUp = () => {
        if (draggedRef.current) {
            suppressClickRef.current = true;

            setTimeout(() => {
                suppressClickRef.current = false;
            }, 150);
        }

        dragRef.current = null;
    };

    const handleFloatingClick = () => {
        if (suppressClickRef.current) return;

        if (isOpen) {
            closeAssistant();
        } else {
            openAssistant();
        }
    };

    return (
        <div className={styles.aiContainer}>
            {/* Voice assistant panel */}
            {isOpen && (
                <section className={styles.voicePanel}>
                    <div className={styles.panelHeader}>
                        <div className={styles.brandInfo}>
                            <div className={styles.brandIcon}>
                                <Bot size={23} />
                            </div>

                            <div>
                                <h3>Chai Chew AI</h3>
                                <p>
                                    <span className={styles.onlineDot} />
                                    Voice assistant
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            className={styles.closeButton}
                            onClick={closeAssistant}
                            aria-label="Close assistant"
                        >
                            <X size={21} />
                        </button>
                    </div>

                    <div className={styles.voiceContent}>
                        <div className={styles.aiOrbArea}>
                            <div
                                className={`${styles.aiOrb} ${
                                    isListening
                                        ? styles.orbListening
                                        : ""
                                } ${
                                    isSpeaking
                                        ? styles.orbSpeaking
                                        : ""
                                } ${
                                    isThinking
                                        ? styles.orbThinking
                                        : ""
                                }`}
                            >
                                <div className={styles.orbInner}>
                                    {isSpeaking ? (
                                        <Volume2 size={39} />
                                    ) : isListening ? (
                                        <Mic size={39} />
                                    ) : isThinking ? (
                                        <Sparkles size={39} />
                                    ) : (
                                        <Bot size={39} />
                                    )}
                                </div>
                            </div>
                        </div>

                        <h2>
                            {isListening
                                ? "I'm listening"
                                : isSpeaking
                                ? "I'm speaking"
                                : isThinking
                                ? "Thinking..."
                                : "Hello!"}
                        </h2>

                        <p className={styles.statusText}>{status}</p>

                        <div className={styles.languageSelector}>
                            <Languages size={16} />

                            <button
                                type="button"
                                className={
                                    language === "ta-IN"
                                        ? styles.languageActive
                                        : ""
                                }
                                onClick={() => {
                                    setLanguage("ta-IN");
                                    if (isListening) {
                                        recognitionRef.current?.stop();
                                    }
                                    setStatus("Tamil voice selected");
                                }}
                                disabled={isThinking || isSpeaking}
                            >
                                தமிழ்
                            </button>

                            <button
                                type="button"
                                className={
                                    language === "en-IN"
                                        ? styles.languageActive
                                        : ""
                                }
                                onClick={() => {
                                    setLanguage("en-IN");
                                    if (isListening) {
                                        recognitionRef.current?.stop();
                                    }
                                    setStatus("English voice selected");
                                }}
                                disabled={isThinking || isSpeaking}
                            >
                                English
                            </button>
                        </div>

                        <div className={styles.voiceControls}>
                            <button
                                type="button"
                                className={`${styles.micButton} ${
                                    isListening
                                        ? styles.micActive
                                        : ""
                                }`}
                                onClick={toggleMicrophone}
                                disabled={isThinking}
                                aria-label={
                                    isListening
                                        ? "Stop listening"
                                        : "Start listening"
                                }
                            >
                                {isListening ? (
                                    <MicOff size={25} />
                                ) : (
                                    <Mic size={25} />
                                )}
                            </button>

                            <button
                                type="button"
                                className={styles.soundButton}
                                onClick={() => {
                                    if (voiceEnabled) {
                                        window.speechSynthesis.cancel();
                                        setIsSpeaking(false);
                                        setVoiceEnabled(false);
                                        setStatus("Voice output muted");
                                    } else {
                                        setVoiceEnabled(true);
                                        setStatus("Voice output enabled");
                                    }
                                }}
                                aria-label="Toggle voice output"
                            >
                                {voiceEnabled ? (
                                    <Volume2 size={19} />
                                ) : (
                                    <VolumeX size={19} />
                                )}
                            </button>
                        </div>

                        <p className={styles.bottomHint}>
                            Speak naturally. I'll listen and reply aloud.
                        </p>
                    </div>

                    <div className={styles.panelFooter}>
                        <Sparkles size={13} />
                        Powered by Chai Chew AI
                    </div>
                </section>
            )}

            {/* Freely draggable floating button */}
            <button
                type="button"
                className={`${styles.floatingButton} ${
                    isOpen ? styles.floatingButtonActive : ""
                }`}
                style={{
                    left: `${position.x}px`,
                    top: `${position.y}px`,
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onClick={handleFloatingClick}
                aria-label="Open Chai Chew voice assistant"
            >
                {isOpen ? (
                    <X size={25} />
                ) : (
                    <>
                        <Bot size={27} />
                        <span className={styles.aiBadge}>AI</span>
                    </>
                )}

                <span className={styles.dragIndicator}>
                    <Move size={11} />
                </span>
            </button>
        </div>
    );
};

export default FloatingCustomerAI;
