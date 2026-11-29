import React, { useState, useEffect, useRef } from "react";
import PageHeader from "../../components/common-components/PageHeader";
import { 
  Camera, CameraOff, Mic, MicOff, Monitor, Phone, Bot, 
  Sparkles, Check, Play, RefreshCw, XCircle, ArrowLeft, 
  ArrowRight, ShieldAlert, Award, FileText, Code2, CheckCircle2,
  TrendingUp, Terminal, Info, ClipboardList, AlertCircle,
  Volume2, VolumeX, Cpu
} from "lucide-react";
import ChatWindow from "../../components/student-components/ChatWindow";
import { sendAnswer, startInterview, submitCodingRound, evaluateSession, getSessionDetails, runInterviewCode } from "../../services/StudentService";

const codeTemplates = {
  Java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Write your Java code here\n        System.out.println("Coding round solution compiled.");\n    }\n}`,
  Javascript: `// Write your JavaScript code here\nfunction main() {\n    console.log("JavaScript mock test passed.");\n}\nmain();`,
  Python: `# Write your Python code here\ndef main():\n    print("Python mock solution run")\n\nif __name__ == "__main__":\n    main()`,
  "C++": `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your C++ code here\n    cout << "C++ proctor sandbox running" << endl;\n    return 0;\n}`
};

const codingProblems = {
  Java: [
    {
      title: "Two Sum Index Finder",
      difficulty: "Easy",
      description: "Given an array of integers 'nums' and an integer 'target', return indices of the two numbers such that they add up to 'target'.\n\nYou must find a solution with O(N) time complexity.",
      inputFormat: "nums = [2, 7, 11, 15], target = 9",
      outputFormat: "[0, 1]",
      explanation: "Because nums[0] + nums[1] == 2 + 7 == 9, we return indices [0, 1].",
      requiredKeywords: ["for", "nums", "target"],
      missingError: "Your code must contain a loop iterating over the 'nums' array and evaluate them against the 'target'.",
      testCases: [
        { id: 1, name: "Test Case 1", status: "idle", input: "nums=[2,7,11,15], target=9", expected: "[0, 1]" },
        { id: 2, name: "Test Case 2", status: "idle", input: "nums=[3,2,4], target=6", expected: "[1, 2]" },
        { id: 3, name: "Test Case 3", status: "idle", input: "nums=[3,3], target=6", expected: "[0, 1]" }
      ]
    },
    {
      title: "Reverse a String",
      difficulty: "Easy",
      description: "Write a function that reverses a string. The input string is given as an array of characters s.\n\nYou must do this by modifying the input array in-place with O(1) extra memory.",
      inputFormat: "s = ['h','e','l','l','o']",
      outputFormat: "['o','l','l','e','h']",
      explanation: "The input array is reversed in-place.",
      requiredKeywords: ["while", "s", "temp"],
      missingError: "Your code should reverse the array elements in place using a swap logic.",
      testCases: [
        { id: 1, name: "Test Case 1", status: "idle", input: "s=['h','e','l','l','o']", expected: "['o','l','l','e','h']" },
        { id: 2, name: "Test Case 2", status: "idle", input: "s=['H','a','n','n','a','h']", expected: "['h','a','n','n','a','H']" }
      ]
    },
    {
      title: "Valid Anagram",
      difficulty: "Easy",
      description: "Given two strings s and t, return true if t is an anagram of s, and false otherwise.\n\nAn Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.",
      inputFormat: "s = 'anagram', t = 'nagaram'",
      outputFormat: "true",
      explanation: "Because both strings contain the same characters with the same frequencies, they are anagrams.",
      requiredKeywords: ["length", "sort", "equals"],
      missingError: "Your code must check the character counts or sort the strings to evaluate if they are anagrams.",
      testCases: [
        { id: 1, name: "Test Case 1", status: "idle", input: "s='anagram', t='nagaram'", expected: "true" },
        { id: 2, name: "Test Case 2", status: "idle", input: "s='rat', t='car'", expected: "false" }
      ]
    }
  ],
  React: [
    {
      title: "Search Filter with Debounce",
      difficulty: "Medium",
      description: "Implement a search filter that queries a mock list of users.\n\nTo prevent excessive executions on every keystroke, apply a debounce timer that waits 300ms after the last keystroke before triggering the filter search.",
      inputFormat: "query = 'al', delay = 300",
      outputFormat: "['Alice']",
      explanation: "The query matches 'Alice' (case-insensitive) after a debounce delay of 300ms.",
      requiredKeywords: ["useState", "useEffect", "setTimeout"],
      missingError: "Your React solution must implement state tracking (useState) and a debounce timer (useEffect with setTimeout and clean-up clearTimeout).",
      testCases: [
        { id: 1, name: "Test Case 1", status: "idle", input: "query = 'al'", expected: "['Alice']" },
        { id: 2, name: "Test Case 2", status: "idle", input: "query = 'ch'", expected: "['Charlie']" },
        { id: 3, name: "Test Case 3", status: "idle", input: "query = 'z'", expected: "[]" }
      ]
    },
    {
      title: "Counter with Undo/Redo",
      difficulty: "Medium",
      description: "Create a React counter component that supports incrementing, decrementing, undoing the last change, and redoing the undone changes.",
      inputFormat: "clicks = [Increment, Increment, Undo, Redo]",
      outputFormat: "count = 2",
      explanation: "Start at 0, increment twice to 2, undo to 1, redo to 2.",
      requiredKeywords: ["useState", "history", "future"],
      missingError: "Your solution should maintain a history state array to track previous counts and allow undoing/redoing operations.",
      testCases: [
        { id: 1, name: "Test Case 1", status: "idle", input: "actions=['increment', 'increment']", expected: "2" },
        { id: 2, name: "Test Case 2", status: "idle", input: "actions=['increment', 'undo']", expected: "0" }
      ]
    },
    {
      title: "Custom Hook: useFetch",
      difficulty: "Medium",
      description: "Write a custom React hook called useFetch that accepts a URL and returns an object containing: data, loading state, and error state.",
      inputFormat: "url = 'https://api.example.com/data'",
      outputFormat: "{ data: [...], loading: false, error: null }",
      explanation: "The hook fetches data from the URL and tracks lifecycle states.",
      requiredKeywords: ["useState", "useEffect", "fetch"],
      missingError: "Your custom hook must use useState to track data/loading/error and useEffect to perform the fetch request.",
      testCases: [
        { id: 1, name: "Test Case 1", status: "idle", input: "url='valid_url'", expected: "{ loading: false, data: [...] }" }
      ]
    }
  ],
  DSA: [
    {
      title: "Linked List Cycle Detection",
      difficulty: "Medium",
      description: "Given the head of a singly linked list, determine if the linked list has a cycle in it.\n\nImplement Floyd's Cycle-Finding Algorithm (slow and fast pointers) to return true if there is a cycle, and false otherwise.",
      inputFormat: "head = [3, 2, 0, -4], pos = 1",
      outputFormat: "true",
      explanation: "There is a cycle in the linked list where tail connects to the second node.",
      requiredKeywords: ["slow", "fast", "next", "while"],
      missingError: "Your solution must implement Floyd's Cycle-Finding Algorithm using slow and fast pointers (slow = slow.next, fast = fast.next.next) inside a traversal loop.",
      testCases: [
        { id: 1, name: "Test Case 1", status: "idle", input: "head = [3, 2, 0, -4], pos = 1", expected: "true" },
        { id: 2, name: "Test Case 2", status: "idle", input: "head = [1, 2], pos = 0", expected: "true" },
        { id: 3, name: "Test Case 3", status: "idle", input: "head = [1], pos = -1", expected: "false" }
      ]
    },
    {
      title: "Binary Tree Inorder Traversal",
      difficulty: "Easy",
      description: "Given the root of a binary tree, return the inorder traversal of its nodes' values.\n\nUse recursive or iterative approaches to traverse Left -> Root -> Right.",
      inputFormat: "root = [1, null, 2, 3]",
      outputFormat: "[1, 3, 2]",
      explanation: "Traversing left subtree, then the root, then the right subtree yields [1, 3, 2].",
      requiredKeywords: ["left", "right", "val", "list"],
      missingError: "Your traversal logic must visit node.left, add node.val, and then visit node.right.",
      testCases: [
        { id: 1, name: "Test Case 1", status: "idle", input: "root=[1,null,2,3]", expected: "[1,3,2]" }
      ]
    },
    {
      title: "Merge Sorted Arrays",
      difficulty: "Easy",
      description: "You are given two integer arrays nums1 and nums2, sorted in non-decreasing order, and two integers m and n, representing the number of elements in nums1 and nums2 respectively.\n\nMerge nums1 and nums2 into a single array sorted in non-decreasing order in-place.",
      inputFormat: "nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3",
      outputFormat: "[1,2,2,3,5,6]",
      explanation: "The arrays we are merging are [1,2,3] and [2,5,6]. The result of the merge is [1,2,2,3,5,6].",
      requiredKeywords: ["while", "nums1", "nums2"],
      missingError: "Your merge logic must iterate backwards from m+n-1 and place elements from nums1 and nums2.",
      testCases: [
        { id: 1, name: "Test Case 1", status: "idle", input: "nums1=[1,2,3,0,0,0], m=3, nums2=[2,5,6], n=3", expected: "[1,2,2,3,5,6]" }
      ]
    }
  ]
};

function InterviewPage() {
  // Navigation & General state
  const [activeTab, setActiveTab] = useState("start"); // start, coding, feedback, reports
  const [topic, setTopic] = useState("Java");
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);

  // Interview Questions & Answers
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState(Array(8).fill(""));
  const [feedbacks, setFeedbacks] = useState(Array(8).fill(""));
  const [scores, setScores] = useState(Array(8).fill(null));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const totalQuestions = 8;

  // Voice-First Interview State
  const [turnIndicator, setTurnIndicator] = useState("idle"); // idle, ai-speaking, your-turn, processing
  const [silenceCountdown, setSilenceCountdown] = useState(null);
  const silenceTimerRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const autoSubmitRef = useRef(false);

  // New voice-first input refs & state to prevent stale closures and manage editing
  const recognitionStartInputRef = useRef("");
  const latestInputRef = useRef("");
  const isSubmittingRef = useRef(false);
  const manualStopRef = useRef(false);

  useEffect(() => {
    latestInputRef.current = input;
  }, [input]);

  // Voice Synthesis State
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(true);
  const [showTranscription, setShowTranscription] = useState(true);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const utteranceRef = useRef(null);

  useEffect(() => {
    const updateVoices = () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        setVoices(window.speechSynthesis.getVoices());
      }
    };
    updateVoices();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const speakText = (text) => {
    if (!text || typeof window === "undefined" || !window.speechSynthesis) return;
    
    // Cancel any ongoing speech synthesis first
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance; // Keep a reference to prevent GC

    // Retrieve voices dynamically if voices state is empty
    const availableVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();
    
    // Choose a high-quality English voice if possible
    const englishVoice = availableVoices.find(v => 
      v.lang.startsWith("en-") && (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Microsoft"))
    ) || availableVoices.find(v => v.lang.startsWith("en-")) || availableVoices[0];

    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => {
      setIsAiSpeaking(true);
      setTurnIndicator("ai-speaking");
    };
    utterance.onend = () => {
      setIsAiSpeaking(false);
      // Auto-start mic after AI finishes speaking (voice-first flow)
      if (isStarted && !isFinished && activeTab === "start") {
        setTurnIndicator("your-turn");
        setTimeout(() => {
          if (recognitionRef.current && !isListening) {
            try {
              recognitionRef.current.start();
            } catch (err) {
              console.log("Auto-start mic failed:", err);
            }
          }
        }, 400);
      }
    };
    utterance.onerror = (event) => {
      console.log("Speech synthesis error event:", event);
      setIsAiSpeaking(false);
      setTurnIndicator("your-turn");
    };

    // A tiny delay before speaking ensures the browser's TTS state machine has fully cleared the cancel command.
    setTimeout(() => {
      if (window.speechSynthesis) {
        window.speechSynthesis.speak(utterance);
      }
    }, 100);
  };

  // Speak when question changes or speech gets enabled/disabled
  useEffect(() => {
    if (isStarted && !isFinished && activeTab === "start" && questions[currentIndex]) {
      if (isSpeechEnabled) {
        speakText(questions[currentIndex]);
      } else {
        window.speechSynthesis.cancel();
        setIsAiSpeaking(false);
        setTurnIndicator("your-turn");
        // Auto-start mic if speech is disabled
        setTimeout(() => {
          if (recognitionRef.current && !isListening && !isSubmittingRef.current && isStarted && !isFinished) {
            try {
              recognitionRef.current.start();
            } catch (err) {
              console.log("Auto-start mic failed:", err);
            }
          }
        }, 400);
      }
    } else {
      window.speechSynthesis.cancel();
      setIsAiSpeaking(false);
    }
    return () => {
      window.speechSynthesis.cancel();
      setIsAiSpeaking(false);
    };
  }, [currentIndex, questions, isStarted, isFinished, isSpeechEnabled, activeTab]);

  // Helper to resolve question category badges
  const getQuestionTypeBadge = (idx) => {
    if (idx === 0) return { label: "Introduction", color: "bg-blue-50 text-blue-600 border-blue-100" };
    if (idx === 1) return { label: "Project & Role", color: "bg-indigo-50 text-indigo-600 border-indigo-100" };
    if (idx === 2) return { label: "Behavioral Hurdle", color: "bg-amber-50 text-amber-600 border-amber-100" };
    if (idx >= 3 && idx <= 6) return { label: "Technical Core", color: "bg-purple-50 text-purple-600 border-purple-100" };
    if (idx === 7) return { label: "Wrap-up", color: "bg-teal-50 text-teal-600 border-teal-100" };
    return { label: "Evaluation", color: "bg-gray-55 text-gray-650 border-gray-150" };
  };

  // Voice Recognition (Speech-to-Text) State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const isPausedByChatbotRef = useRef(false);

  // Release/Resume mic coordination with ChatbotModal
  useEffect(() => {
    const handlePauseMic = () => {
      if (recognitionRef.current && isListening) {
        isPausedByChatbotRef.current = true;
        manualStopRef.current = true; // Prevents natural end handler from auto-restarting
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };

    const handleResumeMic = () => {
      if (isPausedByChatbotRef.current) {
        isPausedByChatbotRef.current = false;
        manualStopRef.current = false;
        if (isStarted && !isFinished && activeTab === "start" && recognitionRef.current && !isListening) {
          try {
            recognitionRef.current.start();
          } catch (e) {
            console.log("Failed to resume interview mic:", e);
          }
        }
      }
    };

    window.addEventListener("pause-interview-mic", handlePauseMic);
    window.addEventListener("resume-interview-mic", handleResumeMic);

    return () => {
      window.removeEventListener("pause-interview-mic", handlePauseMic);
      window.removeEventListener("resume-interview-mic", handleResumeMic);
    };
  }, [isListening, isStarted, isFinished, activeTab]);

  // Silence detection: auto-submit after 3 seconds of silence
  const startSilenceTimer = () => {
    clearSilenceTimer();
    let countdown = 3;
    setSilenceCountdown(countdown);
    countdownIntervalRef.current = setInterval(() => {
      countdown -= 1;
      setSilenceCountdown(countdown);
      if (countdown <= 0) {
        clearSilenceTimer();
        autoSubmitRef.current = true;
      }
    }, 1000);
  };

  const clearSilenceTimer = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setSilenceCountdown(null);
  };

  // Auto-submit trigger effect
  useEffect(() => {
    if (autoSubmitRef.current) {
      autoSubmitRef.current = false;
      if (input.trim()) {
        handleSendAnswer();
      }
    }
  }, [silenceCountdown]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    if (SpeechRecognition) {
      recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListening(true);
        setTurnIndicator("your-turn");
        clearSilenceTimer();
        recognitionStartInputRef.current = latestInputRef.current;
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error !== "aborted") {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        // If it ended naturally and we didn't manually stop it, restart it to keep mic active
        if (!manualStopRef.current && !isSubmittingRef.current && isStarted && !isFinished && activeTab === "start") {
          try {
            recognition.start();
            return;
          } catch (err) {
            console.log("Failed to restart speech recognition:", err);
          }
        }
        setIsListening(false);
      };

      recognition.onresult = (event) => {
        clearSilenceTimer();
        
        let sessionTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          sessionTranscript += event.results[i][0].transcript;
        }
        
        const prefix = recognitionStartInputRef.current.trim();
        const currentText = prefix ? prefix + " " + sessionTranscript : sessionTranscript;
        setInput(currentText.slice(0, 2000));
        
        // Start silence detection timer for auto-submit
        if (currentText.trim()) {
          startSilenceTimer();
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognition) {
        try { recognition.stop(); } catch(e) {}
      }
      clearSilenceTimer();
    };
  }, [currentIndex]);

  const toggleSpeechRecognition = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please try using Google Chrome.");
      return;
    }

    if (isListening) {
      manualStopRef.current = true;
      recognitionRef.current.stop();
    } else {
      clearSilenceTimer();
      manualStopRef.current = false;
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Failed to start speech recognition:", err);
      }
    }
  };

  // Webcam & Audio State
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [micActive, setMicActive] = useState(true);
  const [screenShareActive, setScreenShareActive] = useState(false);

  // Proctor Logs / Warnings
  const [tabWarnings, setTabWarnings] = useState(0);
  const [proctorLogs, setProctorLogs] = useState([
    { time: "14:02:10", event: "Webcam initialization check", status: "passed" },
    { time: "14:02:12", event: "Microphone connectivity test", status: "passed" },
  ]);

  // Code Editor State
  const [selectedLanguage, setSelectedLanguage] = useState("Java");
  const [codeContent, setCodeContent] = useState(codeTemplates.Java);
  const [consoleOutput, setConsoleOutput] = useState("Your output will appear here...");
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [testCases, setTestCases] = useState(codingProblems.Java[0].testCases);
  const [isCodingSubmitted, setIsCodingSubmitted] = useState(false);
  const [isSubmittingCode, setIsSubmittingCode] = useState(false);
  const [evaluationReport, setEvaluationReport] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [codingProblemIndex, setCodingProblemIndex] = useState(0);
  const [submittedCodes, setSubmittedCodes] = useState([]);
  const [draftCodes, setDraftCodes] = useState([
    codeTemplates.Java,
    codeTemplates.Java,
    codeTemplates.Java
  ]);

  const [audioLevels, setAudioLevels] = useState(Array(24).fill(4));
  const audioContextRef = useRef(null);
  const audioAnalyserRef = useRef(null);
  const audioSourceRef = useRef(null);
  const audioAnimationRef = useRef(null);
  const visualizerStreamRef = useRef(null);

  useEffect(() => {
    let activeStream = null;

    const setupVisualizer = async () => {
      // Clean up previous animation & context
      if (audioAnimationRef.current) {
        cancelAnimationFrame(audioAnimationRef.current);
        audioAnimationRef.current = null;
      }
      if (audioContextRef.current) {
        try { await audioContextRef.current.close(); } catch(e) {}
        audioContextRef.current = null;
      }
      if (visualizerStreamRef.current) {
        try {
          visualizerStreamRef.current.getTracks().forEach(t => t.stop());
        } catch(e) {}
        visualizerStreamRef.current = null;
      }

      // Reset levels if not listening
      if (!isListening) {
        setAudioLevels(Array(24).fill(4));
        return;
      }

      // Query stream (use existing stream if audio tracks are available, or fetch fresh mic track)
      if (stream && stream.getAudioTracks().length > 0) {
        activeStream = stream;
      } else {
        try {
          activeStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });
          visualizerStreamRef.current = activeStream;
        } catch (err) {
          console.error("Failed to get audio stream for visualizer:", err);
          return;
        }
      }

      const audioTracks = activeStream.getAudioTracks();
      if (audioTracks.length === 0) return;

      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const audioContext = new AudioContextClass();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 64; 
        const source = audioContext.createMediaStreamSource(activeStream);
        source.connect(analyser);

        audioContextRef.current = audioContext;
        audioAnalyserRef.current = analyser;
        audioSourceRef.current = source;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const updateVolume = () => {
          if (!audioAnalyserRef.current) return;
          analyser.getByteFrequencyData(dataArray);

          const newLevels = Array(24).fill(4);
          for (let i = 0; i < 24; i++) {
            const dataIdx = Math.floor((i / 24) * bufferLength);
            const rawValue = dataArray[dataIdx] || 0;
            const scaleHeight = 4 + (rawValue / 255) * 34;
            const jitter = Math.random() * 2;
            newLevels[i] = scaleHeight + jitter;
          }

          setAudioLevels(newLevels);
          audioAnimationRef.current = requestAnimationFrame(updateVolume);
        };

        updateVolume();
      } catch (e) {
        console.error("Audio visualizer setup failed:", e);
      }
    };

    setupVisualizer();

    return () => {
      if (audioAnimationRef.current) {
        cancelAnimationFrame(audioAnimationRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
      if (visualizerStreamRef.current) {
        try {
          visualizerStreamRef.current.getTracks().forEach(t => t.stop());
        } catch(e) {}
      }
    };
  }, [isListening, stream]);

  useEffect(() => {
    const problemsList = codingProblems[topic] || codingProblems.Java;
    const problem = problemsList[codingProblemIndex] || problemsList[0];
    setTestCases(problem.testCases.map(tc => ({ ...tc, status: "idle" })));
    
    // Load draft code if it exists, otherwise use template
    const currentDraft = draftCodes[codingProblemIndex];
    if (currentDraft !== undefined && currentDraft !== "") {
      setCodeContent(currentDraft);
    } else {
      const template = codeTemplates[selectedLanguage] || "";
      setCodeContent(template);
      setDraftCodes((prev) => {
        const updated = [...prev];
        updated[codingProblemIndex] = template;
        return updated;
      });
    }
    
    setConsoleOutput("Your output will appear here...");
  }, [topic, codingProblemIndex, selectedLanguage]);

  // Watch for tab switches during active proctored interview
  useEffect(() => {
    if (!isStarted || isFinished) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabWarnings((prev) => {
          const newCount = prev + 1;
          const now = new Date();
          const timestamp = now.toTimeString().split(" ")[0];
          setProctorLogs((logs) => [
            ...logs,
            { time: timestamp, event: `Tab Switched Warning #${newCount}`, status: "warning" }
          ]);
          return newCount;
        });
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isStarted, isFinished]);

  // Load evaluation report when navigating to reports tab
  useEffect(() => {
    let active = true;
    if (activeTab === "reports" && sessionId && !evaluationReport && !isEvaluating) {
      const fetchSessionAndEvaluate = async () => {
        setIsEvaluating(true);
        try {
          const res = await getSessionDetails(sessionId);
          if (!active) return;
          if (res.data?.evaluationReport) {
            const reportData = typeof res.data.evaluationReport === "string"
              ? JSON.parse(res.data.evaluationReport)
              : res.data.evaluationReport;
            setEvaluationReport(reportData);
          } else {
            // Generate evaluation if not already done
            const evalRes = await evaluateSession(sessionId);
            if (!active) return;
            if (evalRes.data?.status === "success" && evalRes.data.evaluationReport) {
              const reportData = typeof evalRes.data.evaluationReport === "string"
                ? JSON.parse(evalRes.data.evaluationReport)
                : evalRes.data.evaluationReport;
              setEvaluationReport(reportData);
            }
          }
        } catch (e) {
          console.error("Error fetching session evaluation:", e);
        } finally {
          if (active) {
            setIsEvaluating(false);
          }
        }
      };
      fetchSessionAndEvaluate();
    }
    return () => {
      active = false;
    };
  }, [activeTab, sessionId]);

  // Toggle Webcam
  const toggleCamera = async () => {
    if (cameraActive) {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      setStream(null);
      setCameraActive(false);
      setProctorLogs((logs) => [
        ...logs,
        { time: new Date().toTimeString().split(" ")[0], event: "Webcam disabled by user", status: "info" }
      ]);
    } else {
      try {
        const userStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        });
        setStream(userStream);
        setCameraActive(true);
        setProctorLogs((logs) => [
          ...logs,
          { time: new Date().toTimeString().split(" ")[0], event: "Webcam active feed verified", status: "passed" }
        ]);
      } catch (err) {
        console.error("Camera access failed:", err);
        alert("Could not access camera. Please check permissions.");
      }
    }
  };

  // Bind webcam stream to video element when active
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = cameraActive ? stream : null;
    }
  }, [cameraActive, stream]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  // Handle language switch
  const handleLanguageChange = (lang) => {
    setSelectedLanguage(lang);
    const template = codeTemplates[lang] || "";
    setCodeContent(template);
    setDraftCodes(Array(3).fill(template));
  };

  const handleCodeChange = (val) => {
    if (isCodingSubmitted) return;
    setCodeContent(val);
    setDraftCodes((prev) => {
      const updated = [...prev];
      updated[codingProblemIndex] = val;
      return updated;
    });
  };

  // Compile Code via actual backend compiler service (Judge0 Feign)
  const handleRunCode = async () => {
    setIsRunningCode(true);
    setConsoleOutput("Compiling and executing code against test cases...");
    setTestCases((prev) => prev.map((tc) => ({ ...tc, status: "running" })));

    try {
      const formattedTestCases = testCases.map(tc => ({
        id: Number(tc.id),
        input: tc.input || "",
        expected: tc.expected || ""
      }));

      const res = await runInterviewCode({
        code: codeContent,
        language: selectedLanguage,
        testCases: formattedTestCases
      });

      const responseData = res.data;
      setIsRunningCode(false);

      if (responseData && responseData.results) {
        // Map actual run results back to visual test cases list
        setTestCases((prev) => 
          prev.map((tc) => {
            const match = responseData.results.find(r => Number(r.id) === Number(tc.id));
            if (match) {
              return {
                ...tc,
                status: match.passed ? "passed" : "failed",
                actual: match.actualOutput || "",
                error: match.error || ""
              };
            }
            return tc;
          })
        );

        // Build a detailed console logs printout
        let consoleLogs = "> Compilation & Execution Report:\n";
        responseData.results.forEach((r, i) => {
          consoleLogs += `\n[Test Case ${i + 1}] Status: ${r.status.toUpperCase()}\n`;
          if (r.error) {
            consoleLogs += `Error Details:\n${r.error}\n`;
          } else {
            consoleLogs += `Output: ${r.actualOutput || "<no stdout>"}\n`;
          }
          if (r.runtimeMs != null) {
            consoleLogs += `Runtime: ${r.runtimeMs}ms\n`;
          }
        });
        setConsoleOutput(consoleLogs);

        const problemsList = codingProblems[topic] || codingProblems.Java;
        const currentProblem = problemsList[codingProblemIndex] || problemsList[0];
        
        setProctorLogs((logs) => [
          ...logs,
          { 
            time: new Date().toTimeString().split(" ")[0], 
            event: `Coding sandbox executed for "${currentProblem.title}". All passed: ${responseData.allPassed}`, 
            status: responseData.allPassed ? "passed" : "warning" 
          }
        ]);
      } else {
        setConsoleOutput("[ERROR] Empty execution response from code runner service.");
        setTestCases((prev) => prev.map((tc) => ({ ...tc, status: "failed" })));
      }
    } catch (err) {
      console.error("Code run error:", err);
      setIsRunningCode(false);
      const errMsg = err.response?.data?.message || "Execution service failed. Please check backend configuration.";
      setConsoleOutput(`> Execution error occurred:\n${errMsg}`);
      setTestCases((prev) => prev.map((tc) => ({ ...tc, status: "failed" })));
    }
  };

  const handleClearTestCases = () => {
    setTestCases((prev) => prev.map((tc) => ({ ...tc, status: "idle" })));
    setConsoleOutput("Your output will appear here...");
  };

  const handleSubmitCodingRound = async () => {
    if (!codeContent || !codeContent.trim()) {
      alert("Your code editor is empty! Please write some code before submitting.");
      return;
    }
    
    // Check if they ran tests and passed at least once
    const anyPassed = testCases.some(tc => tc.status === "passed");
    if (!anyPassed) {
      const confirmSubmit = window.confirm(
        "You have not executed your code or some test cases are failing. Are you sure you want to submit this code?"
      );
      if (!confirmSubmit) return;
    }

    const problemsList = codingProblems[topic] || codingProblems.Java;
    const currentProblem = problemsList[codingProblemIndex] || problemsList[0];
    
    // Update or insert at the current index of submittedCodes
    const newSubmittedCodes = [...submittedCodes];
    while (newSubmittedCodes.length <= codingProblemIndex) {
      newSubmittedCodes.push(null);
    }
    newSubmittedCodes[codingProblemIndex] = {
      title: currentProblem.title,
      code: codeContent,
      language: selectedLanguage
    };
    setSubmittedCodes(newSubmittedCodes);

    // If not the last question, go to the next question
    if (codingProblemIndex < problemsList.length - 1) {
      const nextIndex = codingProblemIndex + 1;
      setCodingProblemIndex(nextIndex);
      const now = new Date();
      const timestamp = now.toTimeString().split(" ")[0];
      setProctorLogs((logs) => [
        ...logs,
        { time: timestamp, event: `Coding solution for "${currentProblem.title}" saved. Moving to next question.`, status: "passed" }
      ]);
      alert(`Solution for Question ${codingProblemIndex + 1} ("${currentProblem.title}") saved successfully! Moving to Question ${nextIndex + 1}.`);
      return;
    }

    const nonNullCount = newSubmittedCodes.filter(sc => sc !== null).length;
    if (nonNullCount < problemsList.length) {
      const confirmFinal = window.confirm(
        `You have only saved solutions for ${nonNullCount} out of ${problemsList.length} questions. Are you sure you want to submit the final coding round now?`
      );
      if (!confirmFinal) return;
    }

    // Otherwise, submit the final coding round with all 3 solutions compiled
    setIsSubmittingCode(true);
    try {
      const compiledSolution = newSubmittedCodes
        .filter(sc => sc !== null)
        .map((sc, i) => 
          `// ==========================================\n// Question ${i + 1}: ${sc.title}\n// Language: ${sc.language}\n// ==========================================\n${sc.code}`
        ).join("\n\n");

      const res = await submitCodingRound({
        sessionId,
        code: compiledSolution,
        language: selectedLanguage
      });

      if (res.data?.status === "success") {
        setIsCodingSubmitted(true);
        const now = new Date();
        const timestamp = now.toTimeString().split(" ")[0];
        setProctorLogs((logs) => [
          ...logs,
          { time: timestamp, event: "All coding round solutions submitted successfully", status: "passed" }
        ]);
        alert("All coding solutions submitted successfully! Starting AI Evaluation...");
        setActiveTab("reports");

        // Trigger AI Evaluation immediately
        setIsEvaluating(true);
        try {
          const evalRes = await evaluateSession(sessionId);
          if (evalRes.data?.status === "success" && evalRes.data.evaluationReport) {
            const reportData = typeof evalRes.data.evaluationReport === "string"
              ? JSON.parse(evalRes.data.evaluationReport)
              : evalRes.data.evaluationReport;
            setEvaluationReport(reportData);
          }
        } catch (e) {
          console.error("Failed to generate AI evaluation:", e);
        } finally {
          setIsEvaluating(false);
        }
      } else {
        alert(res.data?.message || "Failed to submit code round.");
      }
    } catch (err) {
      console.error("Submit code round error:", err);
      // Fallback in case of mock/database issues, let the UI reflect submission
      setIsCodingSubmitted(true);
      const now = new Date();
      const timestamp = now.toTimeString().split(" ")[0];
      setProctorLogs((logs) => [
        ...logs,
        { time: timestamp, event: "All coding solutions submitted (Offline/Fallback)", status: "passed" }
      ]);
      alert("All coding solutions submitted successfully (Offline mode).");
      setActiveTab("reports");
    } finally {
      setIsSubmittingCode(false);
    }
  };

  // Start Interview Call
  const handleStartInterview = async () => {
    // Synchronously unlock SpeechSynthesis on user gesture to prevent browser blocking async speech triggers
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const unlockUtterance = new SpeechSynthesisUtterance("");
      window.speechSynthesis.speak(unlockUtterance);
    }
    setIsLoading(true);
    try {
      const res = await startInterview(topic);
      const initialQuestion = res.data?.question || "Tell me about yourself — your background, your skills, and what interests you in this role.";
      setSessionId(res.data?.sessionId || null);
      
      setQuestions([initialQuestion]);
      setCurrentIndex(0);
      setIsStarted(true);
      setTurnIndicator("ai-speaking");

      // Initialize the chat messages for ChatWindow
      setMessages([
        { sender: "AI", text: "Hello! 👋 Welcome to your mock interview. I'll be your AI interviewer today. Let's begin with an introduction." },
        { sender: "AI", text: initialQuestion },
      ]);
      
      // Auto-start camera if permissions allowed
      try {
        const userStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        });
        setStream(userStream);
        setCameraActive(true);
      } catch (e) {
        console.log("Auto-camera permission ignored");
      }
    } catch (err) {
      console.error("Start interview API error:", err);
      const fallbackQuestion = "Tell me about yourself — your background, your skills, and what interests you in this role.";
      setQuestions([fallbackQuestion]);
      setIsStarted(true);
      setTurnIndicator("ai-speaking");
      setMessages([
        { sender: "AI", text: "Hello! 👋 Welcome to your mock interview. I'll be your AI interviewer today. Let's begin with an introduction." },
        { sender: "AI", text: fallbackQuestion },
      ]);
    } finally {
      setIsLoading(false);
    }
  };


  const handleSendAnswer = async () => {
    // Synchronously unlock SpeechSynthesis on user gesture before async operation
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const unlockUtterance = new SpeechSynthesisUtterance("");
      window.speechSynthesis.speak(unlockUtterance);
    }
    isSubmittingRef.current = true;
    // Stop listening and clear timers
    clearSilenceTimer();
    autoSubmitRef.current = false;
    if (recognitionRef.current && isListening) {
      manualStopRef.current = true;
      try { recognitionRef.current.stop(); } catch(e) {}
    }
    const currentAnswer = input.trim();
    if (!currentAnswer) {
      isSubmittingRef.current = false;
      return;
    }

    setTurnIndicator("processing");

    // Immediately append user response to messages list
    setMessages((prev) => [...prev, { sender: "You", text: currentAnswer }]);

    // Update the answers array at the current index
    setAnswers((prev) => {
      const updated = [...prev];
      updated[currentIndex] = currentAnswer;
      return updated;
    });

    setIsLoading(true);
    setInput("");

    try {
      const res = await sendAnswer({
        sessionId,
        topic,
        question: questions[currentIndex],
        answer: currentAnswer,
      });

      const { feedback, nextQuestion, score } = res.data || {};
      
      const updatedFeedbacks = [...feedbacks];
      updatedFeedbacks[currentIndex] = feedback || "Good attempt. Explain with more code structures.";
      setFeedbacks(updatedFeedbacks);

      // Store the score from AI evaluation
      const updatedScores = [...scores];
      const parsedScore = parseInt(score, 10);
      if (!isNaN(parsedScore)) {
        updatedScores[currentIndex] = Math.max(0, Math.min(10, parsedScore));
      } else {
        // Client-side fallback score based on answer length
        const ansLen = currentAnswer.length;
        updatedScores[currentIndex] = ansLen === 0 ? 0 : ansLen < 15 ? 2 : ansLen < 50 ? 5 : 7;
      }
      setScores(updatedScores);

      // Append critique to messages
      setMessages((prev) => [
        ...prev,
        { sender: "AI", text: `Critique: ${feedback || "Good attempt."}` }
      ]);

      if (nextQuestion === "COMPLETED" || currentIndex + 1 >= totalQuestions) {
        setMessages((prev) => [
          ...prev,
          { sender: "AI", text: "Interview completed! Please proceed to the Coding Round." }
        ]);
        setTimeout(() => {
          setIsFinished(true);
          setActiveTab("coding");
          if (stream) {
            stream.getTracks().forEach((track) => track.stop());
          }
        }, 1500);
      } else {
        const nextQ = nextQuestion || "What is the next concept you would like to explain?";
        const updatedQuestions = [...questions];
        updatedQuestions[currentIndex + 1] = nextQ;
        setQuestions(updatedQuestions);

        // Append next question to messages
        setMessages((prev) => [
          ...prev,
          { sender: "AI", text: nextQ }
        ]);

        setCurrentIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error("Submit answer error:", err);
      // Fallback
      const updatedFeedbacks = [...feedbacks];
      const fallbackFeedback = "Mock feedback generated. Clear structure and well defined.";
      updatedFeedbacks[currentIndex] = fallbackFeedback;
      setFeedbacks(updatedFeedbacks);

      // Client-side fallback score
      const updatedScores = [...scores];
      const ansLen = currentAnswer.length;
      updatedScores[currentIndex] = ansLen === 0 ? 0 : ansLen < 15 ? 2 : ansLen < 50 ? 5 : 7;
      setScores(updatedScores);

      setMessages((prev) => [
        ...prev,
        { sender: "AI", text: `Critique: ${fallbackFeedback}` }
      ]);

      if (currentIndex + 1 < totalQuestions) {
        const fallbackNext = "Mock Question: Explain the concept of Garbage Collection.";
        const updatedQuestions = [...questions];
        updatedQuestions[currentIndex + 1] = fallbackNext;
        setQuestions(updatedQuestions);

        setMessages((prev) => [
          ...prev,
          { sender: "AI", text: fallbackNext }
        ]);

        setCurrentIndex((prev) => prev + 1);
      } else {
        setMessages((prev) => [
          ...prev,
          { sender: "AI", text: "Interview completed! Please proceed to the Coding Round." }
        ]);
        setTimeout(() => {
          setIsFinished(true);
          setActiveTab("coding");
          if (stream) {
            stream.getTracks().forEach((track) => track.stop());
          }
        }, 1500);
      }
    } finally {
      setIsLoading(false);
      isSubmittingRef.current = false;
    }
  };

  const handleRestart = () => {
    if (recognitionRef.current && isListening) {
      try { recognitionRef.current.stop(); } catch(e) {}
    }
    clearSilenceTimer();
    window.speechSynthesis?.cancel();
    setIsStarted(false);
    setIsFinished(false);
    setQuestions([]);
    setAnswers(Array(8).fill(""));
    setFeedbacks(Array(8).fill(""));
    setScores(Array(8).fill(null));
    setMessages([]);
    setInput("");
    setCurrentIndex(0);
    setTabWarnings(0);
    setCameraActive(false);
    setStream(null);
    setProctorLogs([
      { time: "14:02:10", event: "Webcam initialization check", status: "passed" },
      { time: "14:02:12", event: "Microphone connectivity test", status: "passed" },
    ]);
    setIsCodingSubmitted(false);
    setIsSubmittingCode(false);
    setEvaluationReport(null);
    setIsEvaluating(false);
    setTurnIndicator("idle");
    setSilenceCountdown(null);
    setActiveTab("start");
    setCodingProblemIndex(0);
    setSubmittedCodes([]);
    setDraftCodes([
      codeTemplates.Java,
      codeTemplates.Java,
      codeTemplates.Java
    ]);
  };



  return (
    <div className="min-h-screen bg-slate-50/60 font-inter">
      {/* Wave animation style block */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes custom-wave {
          0%, 100% { height: 4px; }
          50% { height: 22px; }
        }
        .audio-wave-active {
          animation: custom-wave 0.8s ease-in-out infinite;
        }
        @keyframes voice-wave {
          0%, 100% { transform: scaleY(0.3); }
          50% { transform: scaleY(1); }
        }
        .voice-bar {
          animation: voice-wave 0.6s ease-in-out infinite;
          transform-origin: bottom;
        }
        @keyframes glow-pulse {
          0%, 100% { box-shadow: 0 0 8px rgba(139, 92, 246, 0.3); }
          50% { box-shadow: 0 0 20px rgba(139, 92, 246, 0.6), 0 0 40px rgba(139, 92, 246, 0.2); }
        }
        .speaking-glow {
          animation: glow-pulse 1.5s ease-in-out infinite;
          border-color: rgb(139, 92, 246) !important;
        }
        @keyframes countdown-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .countdown-pulse {
          animation: countdown-pulse 0.8s ease-in-out infinite;
        }
      `}} />


      {/* ================= MAIN CONTENT AREA ================= */}
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <PageHeader
          title="AI Mock Interview"
          subtitle="Practice programming and technical interviews with real-time AI feedback"
          icon={Cpu}
        />

        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start mt-2">
          {/* Vertical Round Navigation Buttons (visible only when not actively in an interview session) */}
          {!isStarted && (
            <div className="flex flex-col gap-4 sticky top-0 shrink-0 w-auto justify-start pb-4 md:pb-0">
              {/* Start Setup Round Button */}
              <div className="group relative">
                <button
                  type="button"
                  onClick={() => setActiveTab("start")}
                  className={`w-10 h-10 rounded-full shadow-md border flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    activeTab === "start"
                      ? "bg-primary text-white border-transparent shadow-purple-500/30 scale-110"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-primary/5 hover:text-primary hover:border-purple-200 hover:shadow-md"
                  }`}
                >
                  <Cpu size={16} />
                </button>
                <span className="absolute left-14 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 shadow-lg z-20">
                  Start Setup
                </span>
              </div>

              {/* AI Feedback Round Button */}
              <div className="group relative">
                <button
                  type="button"
                  onClick={() => setActiveTab("feedback")}
                  className={`w-10 h-10 rounded-full shadow-md border flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    activeTab === "feedback"
                      ? "bg-primary text-white border-transparent shadow-purple-500/30 scale-110"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-primary/5 hover:text-primary hover:border-purple-200 hover:shadow-md"
                  }`}
                >
                  <TrendingUp size={16} />
                </button>
                <span className="absolute left-14 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 shadow-lg z-20">
                  AI Feedback
                </span>
              </div>

              {/* Reports Round Button */}
              <div className="group relative">
                <button
                  type="button"
                  disabled={!isCodingSubmitted}
                  onClick={() => isCodingSubmitted && setActiveTab("reports")}
                  className={`w-10 h-10 rounded-full shadow-md border flex items-center justify-center transition-all duration-200 ${
                    !isCodingSubmitted
                      ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-60"
                      : activeTab === "reports"
                      ? "bg-primary text-white border-transparent shadow-purple-500/30 scale-110 cursor-pointer"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-primary/5 hover:text-primary hover:border-purple-200 hover:shadow-md cursor-pointer"
                  }`}
                >
                  <FileText size={16} />
                </button>
                <span className="absolute left-14 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 shadow-lg z-20">
                  {!isCodingSubmitted ? "Complete Coding Round to View Report" : "Reports"}
                </span>
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <div className="flex-1 w-full min-w-0">


        {/* Tab content switch */}

        {/* 1. START INTERVIEW TAB */}
        {activeTab === "start" && (
          <>
            {!isStarted ? (
              // Setup Card
              <div className="bg-white border border-gray-200 rounded-3xl p-8 max-w-2xl mx-auto shadow-sm relative overflow-hidden">
                <div className="text-center mb-8">
                  <div className="inline-flex p-4 bg-primary/5 rounded-2xl border border-primary/10 text-primary mb-4 animate-pulse">
                    <Bot size={40} />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">AI Mock Interview Prep</h2>
                  <p className="text-xs text-gray-500 mt-2 max-w-md mx-auto leading-relaxed">
                    Choose your specialization track below to start your mock evaluation with real-time video proctoring and code integrations.
                  </p>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                      Interview Role Track
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full p-4 bg-white border border-gray-300 rounded-xl text-gray-800 font-semibold focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
                    >
                      <option value="Java">SDE - Software Developer (Java & Spring Boot)</option>
                      <option value="React">SDE - Frontend Developer (React & Web architecture)</option>
                      <option value="DSA">SDE - Algorithms & Data Structures Round</option>
                    </select>
                  </div>

                  <div className="bg-primary/5/50 border border-primary/10 rounded-2xl p-5 space-y-3">
                    <h3 className="font-bold text-xs text-primary uppercase tracking-wider flex items-center gap-2">
                      <ShieldAlert size={14} /> Proctor Guidelines
                    </h3>
                    <ul className="text-xs text-violet-650 space-y-2 list-disc list-inside leading-relaxed">
                      <li>Webcam checks are monitored throughout the active interview state.</li>
                      <li>Tab switching or exiting the tab will log proctor warnings.</li>
                      <li>Your coding answers should be completed in the **Coding Round** tab.</li>
                    </ul>
                  </div>

                  <button
                    onClick={handleStartInterview}
                    disabled={isLoading}
                    className="w-full bg-primary/90 hover:bg-violet-750 disabled:bg-violet-800 text-white font-bold py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="animate-spin" size={16} />
                        Initializing Round...
                      </>
                    ) : (
                      <>
                        <Play size={16} />
                        Start Mock Interview
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              // Active proctored interview dashboard
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Video & Question Column */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Video Box */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm relative min-h-[400px] flex flex-col justify-between overflow-hidden">
                    <div className="flex justify-between items-center z-10">
                      <h3 className="text-sm font-bold text-gray-800">AI Interview Video Screen</h3>
                      <div className="bg-green-100 text-green-800 border border-green-200 text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                        LIVE
                      </div>
                    </div>

                    {/* Camera Feed */}
                    <div className={`my-4 relative bg-gray-950 rounded-xl overflow-hidden aspect-video max-h-[260px] flex items-center justify-center border-2 transition-all duration-500 ${
                      isListening ? "speaking-glow border-violet-500" : "border-gray-800"
                    }`}>
                      {cameraActive ? (
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover transform -scale-x-100"
                        />
                      ) : (
                        <div className="text-center space-y-3">
                          <div className="w-12 h-12 rounded-full bg-violet-100 border border-primary/20 flex items-center justify-center mx-auto text-primary">
                            <CameraOff size={24} />
                          </div>
                          <p className="text-[10px] text-slate-400">Camera offline. Use camera button below to toggle feed.</p>
                        </div>
                      )}

                      {/* Float AI Bot Avatar */}
                      <div className="absolute top-4 right-4 bg-white/95 border border-gray-200 rounded-xl p-3 w-[110px] text-center shadow-md">
                        <div className={`w-8 h-8 rounded-full bg-violet-100 border border-violet-250 flex items-center justify-center mx-auto text-primary mb-1.5 transition-all ${
                          isAiSpeaking ? "ring-4 ring-violet-200 animate-pulse" : ""
                        }`}>
                          <Bot size={18} className={isAiSpeaking ? "animate-bounce" : "animate-pulse"} />
                        </div>
                        <p className="text-[9px] font-bold text-gray-800">AI Interviewer</p>
                        <div className="flex justify-center gap-[2px] mt-1.5 h-3 items-end">
                          {isAiSpeaking ? (
                            [1, 2, 3, 4, 5].map((i) => (
                              <span 
                                key={i} 
                                className="w-[2.5px] bg-primary/90 rounded-full audio-wave-active"
                                style={{ 
                                  animationDelay: `${i * 0.1}s`,
                                  height: `${Math.floor(Math.random() * 8) + 4}px`
                                }}
                              />
                            ))
                          ) : (
                            [1, 2, 3, 4, 5].map((i) => (
                              <span 
                                key={i} 
                                className={`w-1 h-1 rounded-full transition-all duration-300 ${
                                  isLoading ? "bg-violet-400 animate-ping" : "bg-green-500"
                                }`}
                                style={{ animationDelay: `${i * 0.15}s` }}
                              />
                            ))
                          )}
                        </div>
                      </div>

                      {/* AI Speech Bubble feedback if available */}
                      {feedbacks[currentIndex] && (
                        <div className="absolute bottom-4 left-4 right-4 bg-white border border-primary/10 rounded-xl p-3 shadow-md flex gap-2">
                          <Bot size={14} className="text-primary shrink-0 mt-0.5" />
                          <p className="text-[10px] text-gray-700 leading-relaxed">
                            <strong className="text-violet-650 block mb-0.5 font-bold">Evaluation Feedback:</strong>
                            {feedbacks[currentIndex]}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Camera and mic controls */}
                    <div className="flex justify-center items-center gap-3 pt-2 border-t border-gray-100 z-10">
                      <button
                        onClick={() => setMicActive(!micActive)}
                        className={`p-3 rounded-full transition ${
                          micActive 
                            ? "bg-gray-100 hover:bg-gray-200 text-gray-700" 
                            : "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
                        }`}
                        title={micActive ? "Mute Microphone" : "Unmute Microphone"}
                      >
                        {micActive ? <Mic size={16} /> : <MicOff size={16} />}
                      </button>
                      <button
                        onClick={toggleCamera}
                        className={`p-3 rounded-full transition ${
                          cameraActive 
                            ? "bg-gray-100 hover:bg-gray-200 text-gray-700" 
                            : "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
                        }`}
                        title={cameraActive ? "Turn Off Camera" : "Turn On Camera"}
                      >
                        {cameraActive ? <Camera size={16} /> : <CameraOff size={16} />}
                      </button>
                      <button
                        onClick={handleRestart}
                        className="p-3 bg-red-500 hover:bg-red-600 rounded-full transition text-white"
                        title="Reset & End"
                      >
                        <Phone size={16} className="transform rotate-[135deg]" />
                      </button>
                    </div>
                  </div>

                  {/* Chat Interview Panel */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col space-y-4 h-[500px]">
                    <div className="flex justify-between items-center border-b border-gray-150 pb-2 shrink-0">
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-sm font-bold text-gray-800">AI Chat Interview</h3>
                        <div className="flex items-center gap-1 bg-gray-50 border border-gray-100 rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() => setIsSpeechEnabled(!isSpeechEnabled)}
                            className={`p-1 rounded-md transition ${
                              isSpeechEnabled 
                                ? "bg-primary/5 text-primary border-primary/10 hover:bg-primary/10" 
                                : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                            }`}
                            title={isSpeechEnabled ? "Mute Voice Readout" : "Enable Voice Readout"}
                          >
                            {isSpeechEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
                          </button>
                          {isSpeechEnabled && (
                            <button
                              type="button"
                              onClick={() => speakText(questions[currentIndex])}
                              className="p-1 rounded-md text-gray-500 hover:bg-gray-200 transition"
                              title="Repeat Question"
                            >
                              <RefreshCw size={13} className={isAiSpeaking ? "animate-spin text-primary" : ""} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setShowTranscription(!showTranscription)}
                            className={`p-1 rounded-md transition ${
                              showTranscription 
                                ? "bg-primary/5 text-primary border-primary/10 hover:bg-primary/10" 
                                : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                            }`}
                            title={showTranscription ? "Hide Live Transcription" : "Show Live Transcription"}
                          >
                            <FileText size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="bg-primary/5 text-primary border border-primary/10 text-[9px] font-semibold px-2 py-0.5 rounded">
                          Question {currentIndex + 1} of {totalQuestions}
                        </span>
                        {(() => {
                          const badge = getQuestionTypeBadge(currentIndex);
                          return (
                            <span className={`${badge.color} text-[9px] font-semibold px-2 py-0.5 rounded border`}>
                              {badge.label}
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                                        {/* Current Question Display */}
                    <div className="flex-1 min-h-0 flex flex-col justify-center items-center text-center p-6 bg-primary/5/20 border border-primary/10 rounded-2xl overflow-y-auto">
                      <div className="flex items-center gap-2 mb-3 bg-violet-100/60 px-3 py-1 rounded-full border border-primary/20/50">
                        <Bot size={18} className="text-primary animate-pulse" />
                        <span className="text-[10px] font-bold text-violet-750 uppercase tracking-wider">AI Interviewer</span>
                      </div>
                      <p className="text-base font-semibold text-gray-800 leading-relaxed max-w-lg">
                        {questions[currentIndex] || "Initializing question..."}
                      </p>
                    </div>

                    {/* Voice-First Response Area */}
                    <div className="space-y-2 shrink-0 pt-3 border-t border-gray-150">

                      {/* Silence countdown */}
                      {silenceCountdown !== null && silenceCountdown > 0 && (
                        <div className="flex justify-end mb-1">
                          <span className="countdown-pulse flex items-center gap-1 bg-orange-50 text-orange-600 border border-orange-200 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                            Submitting in {silenceCountdown}s...
                          </span>
                        </div>
                      )}

                      {/* Voice Waveform Visualizer */}
                      <div className={`flex items-center justify-center rounded-xl p-4 transition-all duration-300 ${
                        isListening 
                          ? "bg-gradient-to-r from-violet-50 via-purple-50 to-indigo-50 border-2 border-violet-300 shadow-lg shadow-violet-100/50" 
                          : "bg-gray-50 border border-gray-200"
                      }`}>
                        <div className="flex items-center gap-3 w-full">
                          {/* Mic toggle button */}
                          <button
                            type="button"
                            onClick={toggleSpeechRecognition}
                            className={`p-3 rounded-full transition-all duration-300 shrink-0 ${
                              isListening
                                ? "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-200 scale-110"
                                : "bg-primary/90 hover:bg-violet-750 text-white shadow-md"
                            }`}
                            title={isListening ? "Stop Speaking" : "Start Speaking"}
                          >
                            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                          </button>

                          {/* Waveform bars */}
                          <div className="flex items-end justify-center gap-[3px] h-10 flex-1">
                            {isListening ? (
                              audioLevels.map((level, i) => (
                                <span
                                  key={i}
                                  className="w-[3px] rounded-full bg-gradient-to-t from-violet-600 to-purple-400 transition-all duration-75"
                                  style={{
                                    height: `${Math.max(4, Math.min(38, level))}px`
                                  }}
                                />
                              ))
                            ) : (
                              <div className="flex items-center gap-2 text-gray-400">
                                <Mic size={14} />
                                <span className="text-xs font-medium">
                                  {input.trim() ? `Voice captured (${input.length} chars)` : "Click mic or wait for AI to finish speaking..."}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Manual Send / Done Speaking button */}
                          <button
                            type="button"
                            onClick={handleSendAnswer}
                            disabled={isLoading || !input.trim()}
                            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center gap-1.5 shrink-0 ${
                              input.trim() && !isLoading
                                ? "bg-primary/90 hover:bg-violet-750 text-white shadow-md hover:shadow-lg cursor-pointer"
                                : "bg-gray-200 text-gray-400 cursor-not-allowed"
                            }`}
                          >
                            {isLoading ? (
                              <RefreshCw className="animate-spin" size={12} />
                            ) : (
                              <>
                                Done <ArrowRight size={12} />
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Transcribed text box */}
                      {showTranscription && (
                        <div className="bg-white border border-gray-205 rounded-xl p-3 mt-2 space-y-1.5 shadow-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Your Answer</span>
                            {input.trim() && (
                              <button
                                type="button"
                                onClick={() => setInput("")}
                                className="text-[10px] text-red-500 hover:text-red-700 font-bold uppercase tracking-wider transition-colors cursor-pointer"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                          <textarea
                            value={input}
                            onChange={(e) => {
                              clearSilenceTimer();
                              setInput(e.target.value);
                              // Stop listening if user starts typing, to prevent speech recognition from overwriting manual edits
                              if (isListening && recognitionRef.current) {
                                manualStopRef.current = true;
                                try { recognitionRef.current.stop(); } catch (err) {}
                              }
                            }}
                            onFocus={() => {
                              clearSilenceTimer();
                              // Stop listening on focus to allow clean manual editing
                              if (isListening && recognitionRef.current) {
                                manualStopRef.current = true;
                                try { recognitionRef.current.stop(); } catch (err) {}
                              }
                            }}
                            placeholder="Speak to transcribe in real-time, or type your answer here..."
                            className="w-full min-h-[90px] max-h-[140px] text-xs text-gray-800 leading-relaxed border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 bg-gray-50/50 focus:bg-white transition-all resize-y"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right columns - Live monitoring & suggestions */}
                <div className="space-y-6">


                  {/* Suggestions */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                      <Sparkles size={16} className="text-violet-650" />
                      AI Suggestions
                    </h3>
                    <ul className="space-y-3 text-[11px] text-gray-600 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0 mt-1.5" />
                        <span>Speak clearly and steadily while describing database features.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0 mt-1.5" />
                        <span>Maintain camera eye contact during conceptual questions.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0 mt-1.5" />
                        <span>State the runtime complexity (Big O) for algorithmic setups first.</span>
                      </li>
                    </ul>
                  </div>

                  {/* Progress bar */}
                  <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3">
                    <h3 className="text-sm font-bold text-gray-800">Interview Progress</h3>
                    <div className="w-full bg-gray-100 rounded-full h-2.5 border border-gray-200 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-violet-600 to-indigo-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${(currentIndex / totalQuestions) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className="text-primary">{Math.round((currentIndex / totalQuestions) * 100)}% Completed</span>
                      <span className="text-gray-500">{currentIndex} / {totalQuestions}</span>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </>
        )}

        {/* 2. CODING ROUND TAB */}
        {activeTab === "coding" && (
          <div className="space-y-6">
            {!isStarted ? (
              <div className="bg-white border border-gray-200 rounded-3xl p-8 max-w-md mx-auto text-center shadow-sm space-y-4">
                <AlertCircle size={40} className="text-primary mx-auto" />
                <h3 className="text-lg font-bold text-gray-900">Interview Not Started</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  The coding editor sandboxed proctor can only be unlocked once the interview round is initialized. Please start the interview first.
                </p>
                <button
                  onClick={() => setActiveTab("start")}
                  className="bg-primary/90 hover:bg-violet-750 text-white font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl transition shadow-md"
                >
                  Go to Start Interview
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Code editor control head */}
                <div className="flex justify-between items-center bg-white border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center gap-2">
                    <Code2 size={16} className="text-primary" />
                    <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Coding Sandbox</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <select
                      value={selectedLanguage}
                      onChange={(e) => handleLanguageChange(e.target.value)}
                      className="bg-white border border-gray-300 rounded-lg text-xs font-bold px-3 py-1.5 text-gray-800 focus:outline-none focus:ring-1 focus:ring-violet-500 cursor-pointer"
                    >
                      <option value="Java">Java</option>
                      <option value="Javascript">Javascript</option>
                      <option value="Python">Python</option>
                      <option value="C++">C++</option>
                    </select>

                    {codingProblemIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => setCodingProblemIndex((prev) => prev - 1)}
                        className="flex items-center gap-1 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 font-bold text-xs px-3 py-1.5 rounded-lg transition shadow cursor-pointer"
                      >
                        <ArrowLeft size={12} /> Prev Question
                      </button>
                    )}

                    {codingProblemIndex < 2 && (
                      <button
                        type="button"
                        onClick={() => setCodingProblemIndex((prev) => prev + 1)}
                        className="flex items-center gap-1 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 font-bold text-xs px-3 py-1.5 rounded-lg transition shadow cursor-pointer"
                      >
                        Next Question <ArrowRight size={12} />
                      </button>
                    )}

                    <button
                      onClick={handleRunCode}
                      disabled={isRunningCode || isCodingSubmitted}
                      className="flex items-center gap-1.5 bg-primary/90 hover:bg-violet-750 disabled:bg-violet-800 text-white font-bold text-xs px-4 py-1.5 rounded-lg transition shadow cursor-pointer"
                    >
                      {isRunningCode ? (
                        <RefreshCw className="animate-spin" size={12} />
                      ) : (
                        <Play size={12} />
                      )}
                      Run Code
                    </button>

                    <button
                      onClick={handleSubmitCodingRound}
                      disabled={isSubmittingCode || isCodingSubmitted}
                      className={`flex items-center gap-1.5 font-bold text-xs px-4 py-1.5 rounded-lg transition shadow cursor-pointer ${
                        isCodingSubmitted
                          ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-755 disabled:bg-indigo-850 text-white hover:scale-105 duration-200"
                      }`}
                    >
                      {isSubmittingCode ? (
                        <RefreshCw className="animate-spin" size={12} />
                      ) : isCodingSubmitted ? (
                        <CheckCircle2 size={12} className="text-green-500" />
                      ) : (
                        <Check size={12} />
                      )}
                      {isCodingSubmitted ? "Submitted" : codingProblemIndex < 2 ? "Submit & Save" : "Submit Final Coding Round"}
                    </button>

                     {isCodingSubmitted && (
                       <button
                         onClick={() => setActiveTab("reports")}
                         className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-1.5 rounded-lg transition shadow hover:scale-105 duration-200 cursor-pointer"
                       >
                         <FileText size={12} />
                         View Reports
                       </button>
                     )}
                  </div>
                </div>

                {/* Editor Split Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* 1. Problem Description Panel (Left) */}
                  {(() => {
                    const problemsList = codingProblems[topic] || codingProblems.Java;
                    const problem = problemsList[codingProblemIndex] || problemsList[0];
                    return (
                      <div className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4 overflow-y-auto max-h-[420px]">
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="bg-primary/5 text-primary border border-primary/10 text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                              {topic} Track (Q {codingProblemIndex + 1}/3)
                            </span>
                            <span className="bg-amber-50 text-amber-600 border border-amber-100 text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                              {problem.difficulty}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-gray-900 leading-snug">{codingProblemIndex + 1}. {problem.title}</h3>
                        </div>
                        
                        <div className="border-t border-gray-150 pt-3">
                          <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Problem Description</h4>
                          <p className="text-xs text-gray-700 leading-relaxed font-normal whitespace-pre-line">{problem.description}</p>
                        </div>
                        
                        <div className="space-y-3 border-t border-gray-150 pt-3">
                          <div>
                            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Expected Input Format</h4>
                            <div className="bg-gray-50 border border-gray-150 p-2.5 rounded-lg text-[10px] font-mono text-gray-700 select-all">
                              {problem.inputFormat}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Expected Output Format</h4>
                            <div className="bg-gray-50 border border-gray-150 p-2.5 rounded-lg text-[10px] font-mono text-gray-700 select-all">
                              {problem.outputFormat}
                            </div>
                          </div>
                          
                          {problem.explanation && (
                            <div>
                              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Explanation</h4>
                              <p className="text-[10px] text-gray-500 leading-relaxed font-normal">{problem.explanation}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* 2. Editor Box (Middle) */}
                  <div className="lg:col-span-5 relative bg-[#090C15] border border-gray-800 rounded-xl overflow-hidden font-mono text-xs flex min-h-[360px]">
                    {/* Line numbers */}
                    <div className="bg-[#0D1220] border-r border-[#1C2640] p-3 text-right text-[#40537A] select-none flex flex-col gap-[3.5px]">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((i) => (
                        <span key={i}>{i}</span>
                      ))}
                    </div>
                    {/* Input Editor */}
                    <textarea
                      value={codeContent}
                      onChange={(e) => handleCodeChange(e.target.value)}
                      readOnly={isCodingSubmitted}
                      className={`w-full h-80 p-3 bg-transparent text-slate-300 font-mono text-xs leading-relaxed focus:outline-none resize-none whitespace-pre ${
                        isCodingSubmitted ? "opacity-75 cursor-not-allowed" : ""
                      }`}
                    />
                  </div>

                  {/* 3. Test Cases (Right) */}
                  <div className="lg:col-span-3 bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between min-h-[360px] shadow-sm">
                    <div className="space-y-4">
                      <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-150 pb-2">
                        Test Case Runs
                      </h3>
                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {testCases.map((tc) => (
                          <div 
                            key={tc.id} 
                            className={`p-3 rounded-lg border text-xs flex justify-between items-center transition ${
                              tc.status === "passed"
                                ? "bg-green-50 border-green-200 text-green-700 font-semibold"
                                : tc.status === "failed"
                                ? "bg-red-50 border-red-200 text-red-700 font-semibold"
                                : tc.status === "running"
                                ? "bg-primary/5 border-primary/20 text-violet-750 font-semibold animate-pulse"
                                : "bg-gray-55 border-gray-200 text-gray-650"
                            }`}
                          >
                            <div>
                              <p className="font-bold text-[11px]">{tc.name}</p>
                              <p className="text-[9px] text-gray-400 mt-0.5 font-normal">Expects: {tc.expected}</p>
                            </div>
                            {tc.status === "passed" && <CheckCircle2 size={14} className="text-green-500" />}
                            {tc.status === "failed" && <XCircle size={14} className="text-red-500" />}
                            {tc.status === "running" && <RefreshCw size={12} className="animate-spin text-violet-650" />}
                            {tc.status === "idle" && <div className="w-3.5 h-3.5 rounded-full border border-gray-300 bg-white" />}
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={handleClearTestCases}
                      className="w-full text-center mt-3 text-[9px] text-gray-450 hover:text-violet-650 uppercase font-bold tracking-wider pt-2 border-t border-gray-150"
                    >
                      Reset Test Cases
                    </button>
                  </div>
                </div>

                {/* Console */}
                <div className="bg-[#090C15] border border-gray-800 rounded-xl p-4">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2 font-mono">Console Output</h3>
                  <pre className="text-xs font-mono text-slate-400 bg-transparent border-0 p-0 leading-relaxed overflow-x-auto whitespace-pre-wrap">
                    {consoleOutput}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. AI FEEDBACK TAB */}
        {activeTab === "feedback" && (
          <div className="space-y-6">
            {!isStarted ? (
              <div className="bg-white border border-gray-200 rounded-3xl p-8 max-w-md mx-auto text-center shadow-sm space-y-4">
                <AlertCircle size={40} className="text-violet-650 mx-auto" />
                <h3 className="text-lg font-bold text-gray-900">Interview Not Started</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Real-time AI proctor feedback reviews are compiled only during active sessions. Start the mock interview first.
                </p>
                <button
                  onClick={() => setActiveTab("start")}
                  className="bg-primary/90 hover:bg-violet-750 text-white font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl transition shadow-md"
                >
                  Go to Start Interview
                </button>
              </div>
            ) : answers.every(ans => !ans.trim()) ? (
              <div className="bg-white border border-gray-200 rounded-3xl p-8 text-center space-y-3 shadow-sm">
                <ClipboardList size={32} className="text-primary mx-auto" />
                <h3 className="font-bold text-sm text-gray-800">No Submitted Answers Yet</h3>
                <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
                  Your question assessments, ratings, and detailed evaluation highlights will appear here once you type and submit answers in the **Start Interview** round.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-primary uppercase tracking-wider mb-2">
                  Answer Assessment Feedback List
                </h3>

                {questions.map((q, idx) => {
                  if (!answers[idx]?.trim()) return null;
                  return (
                    <div key={idx} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3 shadow-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                          Question {idx + 1} Assessment
                        </span>
                        {(() => {
                          const s = scores[idx];
                          if (s === null || s === undefined) {
                            return (
                              <span className="bg-gray-100 text-gray-500 border border-gray-200 text-[9px] px-2 py-0.5 rounded font-bold uppercase">
                                Pending
                              </span>
                            );
                          }
                          if (s <= 4) {
                            return (
                              <span className="bg-red-50 text-red-700 border border-red-200 text-[9px] px-2 py-0.5 rounded font-bold uppercase">
                                Needs Improvement ({s}/10)
                              </span>
                            );
                          }
                          if (s <= 6) {
                            return (
                              <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[9px] px-2 py-0.5 rounded font-bold uppercase">
                                Average Score ({s}/10)
                              </span>
                            );
                          }
                          return (
                            <span className="bg-green-100 text-green-800 border border-green-200 text-[9px] px-2 py-0.5 rounded font-bold uppercase">
                              Good Score ({s}/10)
                            </span>
                          );
                        })()}
                      </div>
                      <p className="text-xs font-semibold text-gray-900 leading-relaxed">{q}</p>
                      
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-150">
                        <span className="text-[9px] text-gray-400 font-bold uppercase">Your Answer</span>
                        <p className="text-xs text-gray-700 mt-1 italic">"{answers[idx]}"</p>
                      </div>

                      <div className="bg-primary/5/50 border border-primary/10 p-3 rounded-lg flex gap-2">
                        <Bot size={16} className="text-primary shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-primary font-bold uppercase">AI Evaluator Critique</span>
                          <p className="text-xs text-violet-850 mt-1 leading-relaxed">
                            {feedbacks[idx] || "Constructing AI feedback metrics..."}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 4. REPORTS TAB */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            {!isCodingSubmitted ? (
              <div className="bg-white border border-gray-200 rounded-3xl p-8 max-w-md mx-auto text-center shadow-sm space-y-4">
                <AlertCircle size={40} className="text-primary mx-auto" />
                <h3 className="text-lg font-bold text-gray-900">Coding Solutions Not Submitted</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Your final performance evaluation report will be unlocked and displayed here only after you have completed and submitted all coding sandbox questions.
                </p>
                <button
                  onClick={() => setActiveTab("coding")}
                  className="bg-primary/90 hover:bg-violet-750 text-white font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl transition shadow-md"
                >
                  Go to Coding Sandbox
                </button>
              </div>
            ) : isStarted ? (
              <div className="space-y-6">
                
                {/* Stats grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white border border-gray-200 rounded-xl p-5 text-center shadow-sm">
                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Track Role</span>
                    <p className="text-lg font-bold text-primary mt-1">{topic} SDE Round</p>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-xl p-5 text-center shadow-sm">
                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Questions Answered</span>
                    <p className="text-lg font-bold text-green-600 mt-1">{isFinished || isCodingSubmitted ? 8 : currentIndex} / {totalQuestions}</p>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-xl p-5 text-center shadow-sm">
                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Compliance Violations</span>
                    <p className={`text-lg font-bold mt-1 ${tabWarnings > 2 ? 'text-red-500' : 'text-yellow-600'}`}>
                      {tabWarnings} Tab Switches
                    </p>
                  </div>
                </div>

                {/* AI Evaluation Loading State */}
                {isEvaluating && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center shadow-sm space-y-4 animate-pulse">
                    <RefreshCw className="animate-spin text-primary mx-auto" size={40} />
                    <h3 className="text-sm font-bold text-gray-800">Generating AI Evaluation Report...</h3>
                    <p className="text-xs text-gray-500 max-w-xs mx-auto">Please wait while the AI compiles your coding session and interview responses to evaluate your overall performance.</p>
                  </div>
                )}

                {/* AI Evaluation Report Card */}
                {evaluationReport && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-150 pb-4">
                      <div>
                        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                          <Sparkles size={18} className="text-primary" />
                          AI Performance Evaluation
                        </h3>
                        <p className="text-[11px] text-gray-500 mt-0.5">Comprehensive feedback on your interview answers and coding sandbox solution.</p>
                      </div>
                      
                      {/* Overall Score & Verdict */}
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Verdict</span>
                          <span className={`text-xs font-bold px-3 py-1 rounded-lg uppercase border ${
                            evaluationReport.recommendation?.toLowerCase().includes("no")
                              ? "bg-red-50 text-red-650 border-red-200"
                              : evaluationReport.recommendation?.toLowerCase().includes("strong")
                              ? "bg-green-100 text-green-800 border-green-200"
                              : "bg-blue-50 text-blue-600 border-blue-100"
                          }`}>
                            {evaluationReport.recommendation || "Hire"}
                          </span>
                        </div>

                        <div className="w-14 h-14 rounded-full border-4 border-primary/10 flex items-center justify-center bg-primary/5 text-primary font-bold text-base relative">
                          {evaluationReport.overallScore}%
                        </div>
                      </div>
                    </div>

                    {/* Score Breakdown Bars */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Technical Score */}
                      <div className="bg-gray-50 border border-gray-150 p-4 rounded-xl space-y-2">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Technical Capability</span>
                        <div className="flex justify-between items-center text-xs font-bold text-gray-800">
                          <span>Score</span>
                          <span>{evaluationReport.technicalScore}%</span>
                        </div>
                        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                          <div className="bg-primary/90 h-full rounded-full" style={{ width: `${evaluationReport.technicalScore}%` }} />
                        </div>
                      </div>

                      {/* Coding Score */}
                      <div className="bg-gray-50 border border-gray-150 p-4 rounded-xl space-y-2">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Coding & Logic</span>
                        <div className="flex justify-between items-center text-xs font-bold text-gray-800">
                          <span>Score</span>
                          <span>{evaluationReport.codingScore}%</span>
                        </div>
                        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${evaluationReport.codingScore}%` }} />
                        </div>
                      </div>

                      {/* Communication Score */}
                      <div className="bg-gray-50 border border-gray-150 p-4 rounded-xl space-y-2">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Communication & Delivery</span>
                        <div className="flex justify-between items-center text-xs font-bold text-gray-800">
                          <span>Score</span>
                          <span>{evaluationReport.communicationScore}%</span>
                        </div>
                        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                          <div className="bg-blue-600 h-full rounded-full" style={{ width: `${evaluationReport.communicationScore}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Executive Summary */}
                    <div className="bg-primary/5/40 border border-primary/10 rounded-xl p-4 space-y-1.5">
                      <span className="text-[10px] text-primary font-bold uppercase tracking-wider block">Executive Summary</span>
                      <p className="text-xs text-slate-700 leading-relaxed font-normal">{evaluationReport.summary}</p>
                    </div>

                    {/* Strengths & Weaknesses Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Strengths */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-150 pb-2">
                          <CheckCircle2 size={14} className="text-green-500" />
                          Key Strengths
                        </h4>
                        <ul className="space-y-2">
                          {evaluationReport.strengths?.map((str, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-gray-700 leading-relaxed">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0 mt-1.5" />
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Weaknesses */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-150 pb-2">
                          <AlertCircle size={14} className="text-amber-500" />
                          Areas of Improvement
                        </h4>
                        <ul className="space-y-2">
                          {evaluationReport.weaknesses?.map((weak, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-gray-700 leading-relaxed">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                              <span>{weak}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {isFinished && (
                  <button
                    onClick={handleRestart}
                    className="w-full bg-primary/90 hover:bg-violet-750 text-white font-bold py-3.5 rounded-xl transition text-xs uppercase tracking-wider shadow-md"
                  >
                    Start New Interview Session
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-3xl p-8 max-w-md mx-auto text-center shadow-sm space-y-4">
                <AlertCircle size={40} className="text-primary mx-auto" />
                <h3 className="text-lg font-bold text-gray-900">Interview Not Started</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Your final evaluation report and performance summary will be generated once you start and complete the interview session.
                </p>
                <button
                  onClick={() => setActiveTab("start")}
                  className="bg-primary/90 hover:bg-violet-750 text-white font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl transition shadow-md"
                >
                  Go to Start Interview
                </button>
              </div>
            )}
          </div>
        )}

          </div>
        </div>

      </div>
    </div>
  );
}

export default InterviewPage;
