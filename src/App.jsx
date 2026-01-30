import { useState, useEffect } from "react";
import "./App.css";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Sparkles,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Settings,
  Eye,
  EyeOff,
  Key,
} from "lucide-react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  // API Key Management
  const [apiKey, setApiKey] = useState("");
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyError, setApiKeyError] = useState("");

  const [step, setStep] = useState("landing"); // landing, input, results
  const [inputStep, setInputStep] = useState(1); // 1-7 for progressive disclosure
  const [loading, setLoading] = useState(false);

  // Form data
  const [likes, setLikes] = useState("");
  const [dislikes, setDislikes] = useState("");
  const [budget, setBudget] = useState(1500);
  const [personality, setPersonality] = useState("");
  const [relationshipLength, setRelationshipLength] = useState("");
  const [loveLanguage, setLoveLanguage] = useState("");
  const [herVibe, setHerVibe] = useState("");

  // Results
  const [gifts, setGifts] = useState([]);
  const [sessionId, setSessionId] = useState("");

  // User gift evaluation
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [userGiftIdea, setUserGiftIdea] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [evaluating, setEvaluating] = useState(false);

  // Load API key from localStorage on mount
  useEffect(() => {
    const savedApiKey = localStorage.getItem("valentine_gemini_api_key");
    if (savedApiKey) {
      setApiKey(savedApiKey);
    } else {
      setShowApiKeyModal(true);
    }
  }, []);

  // Save API key to localStorage
  const saveApiKey = () => {
    if (!apiKey.trim()) {
      setApiKeyError("API key is required");
      return;
    }

    // Basic validation - Gemini API keys typically start with "AIza"
    if (!apiKey.startsWith("AIza")) {
      setApiKeyError("Please enter a valid Gemini API key (should start with 'AIza')");
      return;
    }

    localStorage.setItem("valentine_gemini_api_key", apiKey);
    setShowApiKeyModal(false);
    setApiKeyError("");
    toast.success("API key saved successfully!");
  };

  const handleGetStarted = () => {
    setStep("input");
    setInputStep(1);
  };

  const handleNextStep = () => {
    if (inputStep < 7) {
      setInputStep(inputStep + 1);
    } else {
      generateGifts();
    }
  };

  const handleSkip = () => {
    if (inputStep === 7) {
      generateGifts();
    } else {
      setInputStep(inputStep + 1);
    }
  };

  const generateGifts = async () => {
    setLoading(true);
    try {
      const personalityContext = `
        ${personality ? `Context: ${personality}. ` : ""}
        ${relationshipLength ? `Relationship: ${relationshipLength}. ` : ""}
        ${loveLanguage ? `Her love language: ${loveLanguage}. ` : ""}
        ${herVibe ? `Her vibe: ${herVibe}.` : ""}
      `.trim();

      const response = await axios.post(`${API}/gifts/generate`, {
        likes: likes || "thoughtful gestures",
        dislikes: dislikes || "none",
        budget: budget,
        personality: personalityContext,
        api_key: apiKey,
      });

      setGifts(response.data.gifts);
      setSessionId(response.data.session_id);
      setStep("results");
    } catch (error) {
      console.error("Error generating gifts:", error);

      if (error.response?.status === 429) {
        toast.error("Your Gemini API quota has been exhausted. Please update your API key.", {
          duration: 5000,
        });
        setShowApiKeyModal(true);
      } else if (error.response?.status === 400) {
        toast.error(error.response.data.detail || "Invalid request");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/gifts/regenerate`, {
        session_id: sessionId,
        user_preferences: {
          likes,
          dislikes,
          budget,
          personality: `
            ${personality ? `Context: ${personality}. ` : ""}
            ${relationshipLength ? `Relationship: ${relationshipLength}. ` : ""}
            ${loveLanguage ? `Her love language: ${loveLanguage}. ` : ""}
            ${herVibe ? `Her vibe: ${herVibe}.` : ""}
          `.trim(),
          api_key: apiKey,
        },
      });

      setGifts(response.data.gifts);
      setSessionId(response.data.session_id);
    } catch (error) {
      console.error("Error regenerating gifts:", error);

      if (error.response?.status === 429) {
        toast.error("Your Gemini API quota has been exhausted. Please update your API key.", {
          duration: 5000,
        });
        setShowApiKeyModal(true);
      } else {
        toast.error("Failed to regenerate gifts. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluateGift = async () => {
    if (!userGiftIdea.trim()) return;

    setEvaluating(true);
    try {
      const response = await axios.post(`${API}/gifts/evaluate`, {
        gift_idea: userGiftIdea,
        session_id: sessionId,
        user_preferences: {
          likes,
          dislikes,
          budget,
          personality: `
            ${personality ? `Context: ${personality}. ` : ""}
            ${relationshipLength ? `Relationship: ${relationshipLength}. ` : ""}
            ${loveLanguage ? `Her love language: ${loveLanguage}. ` : ""}
            ${herVibe ? `Her vibe: ${herVibe}.` : ""}
          `.trim(),
          api_key: apiKey,
        },
        api_key: apiKey,
      });

      setEvaluation(response.data);
    } catch (error) {
      console.error("Error evaluating gift:", error);

      if (error.response?.status === 429) {
        toast.error("Your Gemini API quota has been exhausted. Please update your API key.", {
          duration: 5000,
        });
        setShowApiKeyModal(true);
      } else {
        toast.error("Failed to evaluate gift. Please try again.");
      }
    } finally {
      setEvaluating(false);
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case "Safe":
        return "text-green-700 bg-green-100 border-green-300";
      case "Bold":
        return "text-amber-700 bg-amber-100 border-amber-300";
      case "High-Risk":
        return "text-red-700 bg-red-100 border-red-300";
      default:
        return "text-gray-700 bg-gray-100 border-gray-300";
    }
  };

  return (
    <div className="min-h-screen">
      <AnimatePresence mode="wait">
        {step === "landing" && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative min-h-screen flex items-center justify-center overflow-hidden"
          >
            {/* Hero Background */}
            <div className="absolute inset-0 z-0">
              <img
                src="https://images.unsplash.com/photo-1769050350383-06a2ce012dab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwzfHxyb21hbnRpYyUyMGNvdXBsZSUyMGNhbmRpZCUyMGxhdWdodGVyfGVufDB8fHx8MTc2OTc3OTMxMnww&ixlib=rb-4.1.0&q=85"
                alt="Romantic couple"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#FFFBF7]/70 via-[#FFFBF7]/85 to-[#FFFBF7]" />
            </div>

            {/* Content */}
            <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="mb-8"
              >
                <Heart className="w-20 h-20 mx-auto mb-6 text-primary animate-pulse" />
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-primary-900 leading-[1.1] mb-6">
                  Describe her.
                  <br />
                  <span className="text-primary">
                    I'll pick the perfect Valentine gift.
                  </span>
                </h1>
                <p className="text-lg md:text-xl text-primary-900/70 max-w-2xl mx-auto leading-relaxed">
                  Get personalized, emotionally intelligent gift recommendations
                  in under 2 minutes. No overthinking. Just confidence.
                </p>
              </motion.div>

              <motion.button
                data-testid="get-started-btn"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleGetStarted}
                className="bg-primary text-white rounded-full px-12 py-6 text-lg font-medium shadow-[0_20px_50px_rgb(212,47,47,0.25)] hover:shadow-[0_25px_60px_rgb(212,47,47,0.35)] transition-all inline-flex items-center gap-3 group"
              >
                Find the Perfect Gift
                <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              </motion.button>
            </div>
          </motion.div>
        )}

        {step === "input" && (
          <motion.div
            key="input"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center p-6"
          >
            <div className="max-w-md w-full">
              <AnimatePresence mode="wait">
                {inputStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    data-testid="input-step-1"
                    className="bg-white border-2 border-transparent hover:border-primary/20 rounded-2xl p-8 shadow-lg"
                  >
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          1
                        </div>
                        <h2 className="text-3xl font-semibold text-primary-800">
                          What does she love?
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Share her interests, hobbies, or passions
                      </p>
                    </div>

                    <textarea
                      data-testid="likes-input"
                      value={likes}
                      onChange={(e) => setLikes(e.target.value)}
                      placeholder="e.g., reading mystery novels, yoga, baking, traveling to Italy, indie music..."
                      className="w-full min-w-0 bg-input border border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl px-4 py-4 text-base placeholder:text-muted-foreground/50 resize-none h-32 focus:outline-none transition-all"
                    />

                    <button
                      data-testid="next-step-1-btn"
                      onClick={handleNextStep}
                      disabled={!likes.trim()}
                      className="w-full mt-6 bg-primary text-white rounded-full px-8 py-4 text-base font-medium shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                    >
                      Next
                    </button>
                  </motion.div>
                )}

                {inputStep === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    data-testid="input-step-2"
                    className="bg-white border-2 border-transparent hover:border-primary/20 rounded-2xl p-8 shadow-lg"
                  >
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          2
                        </div>
                        <h2 className="text-3xl font-semibold text-primary-800">
                          Any hard no's?
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Things she definitely wouldn't like
                      </p>
                    </div>

                    <textarea
                      data-testid="dislikes-input"
                      value={dislikes}
                      onChange={(e) => setDislikes(e.target.value)}
                      placeholder="e.g., allergic to perfume, doesn't wear jewelry, dislikes surprises..."
                      className="w-full min-w-0 bg-input border border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl px-4 py-4 text-base placeholder:text-muted-foreground/50 resize-none h-32 focus:outline-none transition-all"
                    />

                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => setInputStep(1)}
                        className="flex-1 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-full px-6 py-4 font-medium transition-colors"
                      >
                        Back
                      </button>
                      <button
                        data-testid="next-step-2-btn"
                        onClick={handleNextStep}
                        className="flex-1 bg-primary text-white rounded-full px-8 py-4 text-base font-medium shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95"
                      >
                        Next
                      </button>
                    </div>
                  </motion.div>
                )}

                {inputStep === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    data-testid="input-step-3"
                    className="bg-white border-2 border-transparent hover:border-primary/20 rounded-2xl p-8 shadow-lg"
                  >
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          3
                        </div>
                        <h2 className="text-3xl font-semibold text-primary-800">
                          What's your budget?
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        We'll find gifts that feel expensive at any price
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-muted-foreground">
                            Budget
                          </span>
                          <span className="text-2xl font-bold text-primary">
                            ₹{budget}
                          </span>
                        </div>
                        <input
                          data-testid="budget-slider"
                          type="range"
                          min="500"
                          max="5000"
                          step="100"
                          value={budget}
                          onChange={(e) => setBudget(Number(e.target.value))}
                          className="w-full h-3 bg-secondary rounded-full appearance-none cursor-pointer slider-thumb"
                          style={{
                            background: `linear-gradient(to right, hsl(var(--primary)) 0%, hsl(var(--primary)) ${((budget - 500) / 4500) * 100}%, hsl(var(--secondary)) ${((budget - 500) / 4500) * 100}%, hsl(var(--secondary)) 100%)`,
                          }}
                        />
                        <div className="flex justify-between text-xs text-muted-foreground mt-2">
                          <span>₹500</span>
                          <span>₹5,000</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => setInputStep(2)}
                        className="flex-1 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-full px-6 py-4 font-medium transition-colors"
                      >
                        Back
                      </button>
                      <button
                        data-testid="next-step-3-btn"
                        onClick={handleNextStep}
                        className="flex-1 bg-primary text-white rounded-full px-8 py-4 text-base font-medium shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95"
                      >
                        Next
                      </button>
                    </div>
                  </motion.div>
                )}

                {inputStep === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    data-testid="input-step-4"
                    className="bg-white border-2 border-transparent hover:border-primary/20 rounded-2xl p-8 shadow-lg"
                  >
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          4
                        </div>
                        <h2 className="text-3xl font-semibold text-primary-800">
                          How long have you been together?
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        This helps me match the gift intensity
                      </p>
                    </div>

                    <div className="space-y-3">
                      {[
                        {
                          value: "Just started dating (under 3 months)",
                          emoji: "🌱",
                        },
                        { value: "Getting serious (3-6 months)", emoji: "🌸" },
                        { value: "Committed (6 months - 1 year)", emoji: "💕" },
                        { value: "Long-term (1-2 years)", emoji: "❤️" },
                        { value: "Very long-term (2+ years)", emoji: "💖" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          data-testid={`relationship-${option.value.split(" ")[0].toLowerCase()}`}
                          onClick={() => {
                            setRelationshipLength(option.value);
                            setTimeout(() => handleNextStep(), 300);
                          }}
                          className={`w-full text-left px-6 py-4 rounded-xl border-2 transition-all ${
                            relationshipLength === option.value
                              ? "border-primary bg-primary/5 shadow-md"
                              : "border-border hover:border-primary/40 hover:bg-primary/5"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{option.emoji}</span>
                            <span className="font-medium text-primary-900">
                              {option.value}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => setInputStep(3)}
                        className="flex-1 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-full px-6 py-4 font-medium transition-colors"
                      >
                        Back
                      </button>
                      <button
                        data-testid="skip-step-4-btn"
                        onClick={handleSkip}
                        className="flex-1 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-full px-6 py-4 font-medium transition-colors"
                      >
                        Skip
                      </button>
                    </div>
                  </motion.div>
                )}

                {inputStep === 5 && (
                  <motion.div
                    key="step5"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    data-testid="input-step-5"
                    className="bg-white border-2 border-transparent hover:border-primary/20 rounded-2xl p-8 shadow-lg"
                  >
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          5
                        </div>
                        <h2 className="text-3xl font-semibold text-primary-800">
                          What's her love language?
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        How does she feel most loved?
                      </p>
                    </div>

                    <div className="space-y-3">
                      {[
                        {
                          value: "Physical Touch",
                          emoji: "🤗",
                          desc: "Hugs, holding hands, closeness",
                        },
                        {
                          value: "Words of Affirmation",
                          emoji: "💌",
                          desc: "Compliments, love notes",
                        },
                        {
                          value: "Receiving Gifts",
                          emoji: "🎁",
                          desc: "Thoughtful presents",
                        },
                        {
                          value: "Quality Time",
                          emoji: "⏰",
                          desc: "Undivided attention together",
                        },
                        {
                          value: "Acts of Service",
                          emoji: "🤝",
                          desc: "Helpful gestures",
                        },
                      ].map((option) => (
                        <button
                          key={option.value}
                          data-testid={`love-language-${option.value.toLowerCase().replace(/ /g, "-")}`}
                          onClick={() => {
                            setLoveLanguage(option.value);
                            setTimeout(() => handleNextStep(), 300);
                          }}
                          className={`w-full text-left px-6 py-4 rounded-xl border-2 transition-all ${
                            loveLanguage === option.value
                              ? "border-primary bg-primary/5 shadow-md"
                              : "border-border hover:border-primary/40 hover:bg-primary/5"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{option.emoji}</span>
                            <div>
                              <div className="font-medium text-primary-900">
                                {option.value}
                              </div>
                              <div className="text-xs text-muted-foreground mt-0.5">
                                {option.desc}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => setInputStep(4)}
                        className="flex-1 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-full px-6 py-4 font-medium transition-colors"
                      >
                        Back
                      </button>
                      <button
                        data-testid="skip-step-5-btn"
                        onClick={handleSkip}
                        className="flex-1 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-full px-6 py-4 font-medium transition-colors"
                      >
                        Skip
                      </button>
                    </div>
                  </motion.div>
                )}

                {inputStep === 6 && (
                  <motion.div
                    key="step6"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    data-testid="input-step-6"
                    className="bg-white border-2 border-transparent hover:border-primary/20 rounded-2xl p-8 shadow-lg"
                  >
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          6
                        </div>
                        <h2 className="text-3xl font-semibold text-primary-800">
                          What's her vibe?
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Pick the one that fits her best
                      </p>
                    </div>

                    <div className="space-y-3">
                      {[
                        {
                          value: "Adventurous Explorer",
                          emoji: "🏔️",
                          desc: "Loves travel, thrills, trying new things",
                        },
                        {
                          value: "Cozy Homebody",
                          emoji: "🏡",
                          desc: "Comfort, books, peaceful evenings",
                        },
                        {
                          value: "Creative Soul",
                          emoji: "🎨",
                          desc: "Art, music, self-expression",
                        },
                        {
                          value: "Social Butterfly",
                          emoji: "🦋",
                          desc: "Friends, parties, connecting with people",
                        },
                        {
                          value: "Intellectual Mind",
                          emoji: "📚",
                          desc: "Ideas, learning, deep conversations",
                        },
                        {
                          value: "Fitness Enthusiast",
                          emoji: "💪",
                          desc: "Health, wellness, active lifestyle",
                        },
                      ].map((option) => (
                        <button
                          key={option.value}
                          data-testid={`vibe-${option.value.toLowerCase().replace(/ /g, "-")}`}
                          onClick={() => {
                            setHerVibe(option.value);
                            setTimeout(() => handleNextStep(), 300);
                          }}
                          className={`w-full text-left px-6 py-4 rounded-xl border-2 transition-all ${
                            herVibe === option.value
                              ? "border-primary bg-primary/5 shadow-md"
                              : "border-border hover:border-primary/40 hover:bg-primary/5"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{option.emoji}</span>
                            <div>
                              <div className="font-medium text-primary-900">
                                {option.value}
                              </div>
                              <div className="text-xs text-muted-foreground mt-0.5">
                                {option.desc}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => setInputStep(5)}
                        className="flex-1 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-full px-6 py-4 font-medium transition-colors"
                      >
                        Back
                      </button>
                      <button
                        data-testid="skip-step-6-btn"
                        onClick={handleSkip}
                        className="flex-1 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-full px-6 py-4 font-medium transition-colors"
                      >
                        Skip
                      </button>
                    </div>
                  </motion.div>
                )}

                {inputStep === 7 && (
                  <motion.div
                    key="step7"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    data-testid="input-step-7"
                    className="bg-white border-2 border-transparent hover:border-primary/20 rounded-2xl p-8 shadow-lg"
                  >
                    <div className="mb-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          7
                        </div>
                        <h2 className="text-3xl font-semibold text-primary-800">
                          Anything else?
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Optional: Any special context or preferences
                      </p>
                    </div>

                    <textarea
                      data-testid="personality-input"
                      value={personality}
                      onChange={(e) => setPersonality(e.target.value)}
                      placeholder="e.g., She mentioned wanting a spa day, loves vintage items, allergic to flowers..."
                      className="w-full min-w-0 bg-input border border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl px-4 py-4 text-base placeholder:text-muted-foreground/50 resize-none h-32 focus:outline-none transition-all"
                    />

                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => setInputStep(6)}
                        className="flex-1 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-full px-6 py-4 font-medium transition-colors"
                      >
                        Back
                      </button>
                      <button
                        data-testid="generate-gifts-btn"
                        onClick={handleNextStep}
                        disabled={loading}
                        className="flex-1 bg-primary text-white rounded-full px-8 py-4 text-base font-medium shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? "Finding gifts..." : "Show Me Gifts"}
                      </button>
                    </div>

                    <button
                      data-testid="skip-step-7-btn"
                      onClick={handleSkip}
                      className="w-full mt-3 text-sm text-primary/60 hover:text-primary transition-colors"
                    >
                      Skip this step
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Progress indicator */}
              <div className="flex justify-center gap-2 mt-8">
                {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === inputStep ? "w-8 bg-primary" : "w-1.5 bg-primary/20"
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {step === "results" && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen py-12 px-6"
          >
            <div className="max-w-6xl mx-auto">
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
              >
                <h1 className="text-4xl md:text-5xl font-bold text-primary-900 mb-4">
                  Your Top 4 Picks
                </h1>
                <p className="text-lg text-primary-900/70 mb-6">
                  Based on what you told me about her
                </p>
                <button
                  data-testid="regenerate-btn"
                  onClick={handleRegenerate}
                  disabled={loading}
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                  />
                  Regenerate
                </button>
              </motion.div>

              {/* Gift Cards */}
              <div
                data-testid="gifts-grid"
                className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16"
              >
                {gifts.map((gift, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.4 }}
                    data-testid={`gift-card-${index}`}
                    className="bg-white border border-border rounded-2xl overflow-hidden hover:shadow-[0_8px_30px_rgb(212,47,47,0.12)] transition-all duration-300 group"
                  >
                    <div className="p-8">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-2xl font-semibold text-primary-900 mb-2 group-hover:text-primary transition-colors">
                            {gift.name}
                          </h3>
                          <div
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getRiskColor(gift.risk_level)}`}
                          >
                            {gift.risk_level === "Safe" && (
                              <CheckCircle2 className="w-3 h-3" />
                            )}
                            {gift.risk_level === "Bold" && (
                              <TrendingUp className="w-3 h-3" />
                            )}
                            {gift.risk_level === "High-Risk" && (
                              <AlertCircle className="w-3 h-3" />
                            )}
                            {gift.risk_level}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-primary">
                            {gift.match_confidence}%
                          </div>
                          <div className="text-xs text-muted-foreground uppercase tracking-wide">
                            Match
                          </div>
                        </div>
                      </div>

                      {/* Why it works */}
                      <div className="mb-4 p-4 bg-secondary/30 rounded-xl">
                        <div className="text-xs font-semibold text-secondary-foreground uppercase tracking-widest mb-2">
                          Why this works
                        </div>
                        <p className="text-sm text-primary-900/80 leading-relaxed">
                          {gift.why_it_works}
                        </p>
                      </div>

                      {/* Personalization tip */}
                      <div className="p-4 bg-accent/5 rounded-xl border border-accent/20">
                        <div className="flex items-start gap-2">
                          <Sparkles className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                          <div>
                            <div className="text-xs font-semibold text-accent-foreground/80 uppercase tracking-widest mb-1">
                              Pro Tip
                            </div>
                            <p className="text-sm text-primary-900/80">
                              {gift.personalization_tip}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* User Gift Evaluation Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="max-w-2xl mx-auto"
              >
                <div className="bg-white border-2 border-dashed border-primary/30 rounded-2xl p-8">
                  <h2 className="text-2xl font-semibold text-primary-900 mb-4">
                    Have your own idea?
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Tell me your gift idea and I'll rate it, explain what works,
                    and suggest how to make it even better.
                  </p>

                  <div className="space-y-4">
                    <input
                      data-testid="user-gift-input"
                      type="text"
                      value={userGiftIdea}
                      onChange={(e) => setUserGiftIdea(e.target.value)}
                      placeholder="e.g., A custom photo album of our memories"
                      className="w-full min-w-0 bg-input border border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl px-4 py-3 text-base placeholder:text-muted-foreground/50 focus:outline-none transition-all"
                    />

                    <button
                      data-testid="evaluate-gift-btn"
                      onClick={handleEvaluateGift}
                      disabled={!userGiftIdea.trim() || evaluating}
                      className="w-full bg-secondary text-secondary-foreground rounded-full px-8 py-4 font-medium hover:bg-secondary/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {evaluating ? "Evaluating..." : "Evaluate My Idea"}
                    </button>
                  </div>

                  {/* Evaluation Results */}
                  {evaluation && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      data-testid="evaluation-results"
                      className="mt-6 p-6 bg-muted rounded-xl space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                          Rating
                        </span>
                        <span className="text-3xl font-bold text-primary">
                          {evaluation.rating}/10
                        </span>
                      </div>

                      <div>
                        <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                          Feedback
                        </div>
                        <p className="text-sm text-primary-900/80 leading-relaxed">
                          {evaluation.explanation}
                        </p>
                      </div>

                      {evaluation.improved_version && (
                        <div className="p-4 bg-accent/10 rounded-lg border border-accent/30">
                          <div className="text-xs font-semibold uppercase tracking-widest text-accent-foreground/80 mb-2">
                            Better Version
                          </div>
                          <p className="text-sm text-primary-900/90 font-medium">
                            {evaluation.improved_version}
                          </p>
                        </div>
                      )}

                      {evaluation.enters_top_4 && (
                        <div className="flex items-center gap-2 text-sm font-medium text-green-700 bg-green-100 px-4 py-2 rounded-lg">
                          <CheckCircle2 className="w-4 h-4" />
                          This is TOP 4 worthy!
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.div>

              {/* Start Over */}
              <div className="text-center mt-12">
                <button
                  data-testid="start-over-btn"
                  onClick={() => {
                    setStep("landing");
                    setInputStep(1);
                    setLikes("");
                    setDislikes("");
                    setBudget(1500);
                    setPersonality("");
                    setRelationshipLength("");
                    setLoveLanguage("");
                    setHerVibe("");
                    setGifts([]);
                    setUserGiftIdea("");
                    setEvaluation(null);
                  }}
                  className="text-primary/60 hover:text-primary transition-colors font-medium"
                >
                  Start Over
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* API Key Modal */}
      <AnimatePresence>
        {showApiKeyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget && apiKey) {
                setShowApiKeyModal(false);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border-2 border-primary/20"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Key className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-primary-900">
                    Gemini API Key
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Required to generate gift recommendations
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-primary-900 mb-2">
                    Your API Key
                  </label>
                  <div className="relative">
                    <input
                      type={showApiKey ? "text" : "password"}
                      value={apiKey}
                      onChange={(e) => {
                        setApiKey(e.target.value);
                        setApiKeyError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          saveApiKey();
                        }
                      }}
                      placeholder="AIza..."
                      className="w-full bg-input border border-transparent focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl px-4 py-3 pr-12 text-base placeholder:text-muted-foreground/50 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      {showApiKey ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {apiKeyError && (
                    <p className="text-sm text-red-600 mt-2">{apiKeyError}</p>
                  )}
                </div>

                <div className="bg-secondary/30 rounded-xl p-4">
                  <p className="text-xs text-primary-900/70 leading-relaxed">
                    <strong>How to get your API key:</strong>
                    <br />
                    1. Visit{" "}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      Google AI Studio
                    </a>
                    <br />
                    2. Sign in with your Google account
                    <br />
                    3. Click "Create API Key"
                    <br />
                    4. Copy and paste it here
                  </p>
                </div>

                <button
                  onClick={saveApiKey}
                  className="w-full bg-primary text-white rounded-full px-8 py-4 text-base font-medium shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 active:scale-95"
                >
                  Save API Key
                </button>

                {apiKey && (
                  <button
                    onClick={() => setShowApiKeyModal(false)}
                    className="w-full text-primary/60 hover:text-primary transition-colors font-medium"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Button (visible on results page) */}
      {step === "results" && !showApiKeyModal && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          onClick={() => setShowApiKeyModal(true)}
          className="fixed bottom-8 right-8 w-14 h-14 bg-primary text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 active:scale-95 flex items-center justify-center z-40"
          title="Update API Key"
        >
          <Settings className="w-6 h-6" />
        </motion.button>
      )}

      {/* Toast Container */}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: "hsl(var(--card))",
            color: "hsl(var(--foreground))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "12px",
            padding: "16px",
            fontFamily: "Manrope, sans-serif",
          },
          success: {
            iconTheme: {
              primary: "hsl(var(--primary))",
              secondary: "white",
            },
          },
          error: {
            iconTheme: {
              primary: "hsl(var(--destructive))",
              secondary: "white",
            },
            duration: 4000,
          },
        }}
      />

      <style jsx>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: hsl(var(--accent));
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          transition: transform 0.2s;
        }

        .slider-thumb::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }

        .slider-thumb::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: hsl(var(--accent));
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }
      `}</style>
    </div>
  );
}

export default App;
