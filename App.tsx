
import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, Menu, X, HelpCircle, Lock, Unlock, Zap, Moon, Sun, Paperclip, Loader2, Image as ImageIcon, FileText, Trash2, UserCog, Database, ScanLine, Scan, TextSelect } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import { ChatSession, Message } from './types';
import { streamChatCompletion, getStoredConfig } from './services/ollamaService';
import { SUGGESTIONS, API_BASE_URL, MODEL_NAME, DEFAULT_SYSTEM_PROMPT } from './constants';
import Tesseract from 'tesseract.js';

const Typewriter = ({ onComplete }: { onComplete: () => void }) => {
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [phase, setPhase] = useState(0); 
  const [suffixIndex, setSuffixIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);
  
  const suffixes = ["BaD X", "Chatbox", "X-community"];
  const finalMessage = "How can I help you today?";

  useEffect(() => {
    let timeout: any;
    if (phase === 0) {
        const target = "Welcome to ";
        if (prefix.length < target.length) {
            timeout = setTimeout(() => {
                setPrefix(target.slice(0, prefix.length + 1));
            }, 50);
        } else {
            setPhase(1);
        }
    } else if (phase === 1) {
        const currentSuffix = suffixes[suffixIndex];
        if (suffix.length < currentSuffix.length) {
            timeout = setTimeout(() => {
                setSuffix(currentSuffix.slice(0, suffix.length + 1));
            }, 80);
        } else {
            setPhase(2);
        }
    } else if (phase === 2) {
        timeout = setTimeout(() => {
            setPhase(3);
        }, 1200);
    } else if (phase === 3) {
        if (suffix.length > 0) {
            timeout = setTimeout(() => {
                setSuffix(suffix.slice(0, -1));
            }, 40);
        } else {
            if (suffixIndex < suffixes.length - 1) {
                setSuffixIndex(prev => prev + 1);
                setPhase(1); 
            } else {
                setPhase(4); 
            }
        }
    } else if (phase === 4) {
        if (prefix.length > 0) {
            timeout = setTimeout(() => {
                setPrefix(prefix.slice(0, -1));
            }, 30);
        } else {
            setPhase(5);
        }
    } else if (phase === 5) {
        if (suffix.length < finalMessage.length) {
            timeout = setTimeout(() => {
                setSuffix(finalMessage.slice(0, suffix.length + 1));
            }, 60);
        } else {
            setShowCursor(false);
            onComplete();
        }
    }
    return () => clearTimeout(timeout);
  }, [prefix, suffix, phase, suffixIndex]);

  return (
    <h2 className="text-3xl md:text-5xl font-bold mb-8 text-center text-gray-800 dark:text-white tracking-tight h-[80px] flex items-center justify-center">
        <span>{prefix}{suffix}</span>
        {showCursor && <span className="animate-pulse text-red-500 ml-1">|</span>}
    </h2>
  );
};

// --- POWERFUL SCANNING MODAL COMPONENT ---
interface ScanModalProps {
    imageSrc: string;
    progress: number;
    status: string;
}

const ScanModal: React.FC<ScanModalProps> = ({ imageSrc, progress, status }) => {
    return (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4 backdrop-blur-xl">
            {/* Cyberpunk Container */}
            <div className="relative w-full max-w-lg bg-[#0a0a0a] rounded-2xl overflow-hidden border border-red-500/30 shadow-[0_0_50px_rgba(220,38,38,0.2)]">
                
                {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-red-500 z-20"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-red-500 z-20"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-red-500 z-20"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-red-500 z-20"></div>

                {/* Header */}
                <div className="bg-gradient-to-r from-red-900/40 to-black p-4 border-b border-red-500/20 flex items-center justify-between z-10 relative">
                    <div className="flex items-center gap-3 text-red-400">
                        <div className="relative">
                            <Scan size={20} className="text-red-500 animate-[spin_4s_linear_infinite]"/>
                            <div className="absolute inset-0 bg-red-500/50 blur-sm animate-pulse"></div>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs font-mono font-bold tracking-[0.2em] uppercase text-white">Neural Handwriting Scan</span>
                            <span className="text-[10px] text-red-400/70 font-mono">ENHANCED-OCR V10.0 (BN/EN)</span>
                        </div>
                    </div>
                    <span className="text-red-500 font-mono text-lg font-bold shadow-red-500/50 drop-shadow-md">{Math.round(progress * 100)}%</span>
                </div>

                {/* Image Area with High-Tech Scanner */}
                <div className="relative aspect-[4/3] w-full bg-[#030303] flex items-center justify-center overflow-hidden group">
                    <img 
                        src={imageSrc} 
                        alt="Scanning" 
                        className="max-w-full max-h-full object-contain opacity-60 filter contrast-150 grayscale transition-opacity duration-300"
                    />
                    
                    {/* Scanning Laser Beam */}
                    <div className="absolute left-0 right-0 h-2 bg-red-500/80 shadow-[0_0_30px_rgba(239,68,68,1),0_0_10px_rgba(255,255,255,0.8)] animate-[scan_1.5s_ease-in-out_infinite] z-10 mix-blend-screen"></div>
                    
                    {/* Digital Noise / Grid Overlay */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,0,0,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,0,0,0.05)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none"></div>
                </div>

                {/* Footer / Status Console */}
                <div className="p-4 bg-black border-t border-red-500/20">
                     <div className="w-full h-1.5 bg-gray-900 rounded-full mb-4 overflow-hidden relative">
                         <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/20 to-transparent animate-[shimmer_1s_infinite]"></div>
                         <div className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-300 ease-linear shadow-[0_0_10px_rgba(220,38,38,0.5)]" style={{width: `${progress * 100}%`}}></div>
                     </div>
                     <div className="flex items-center justify-between font-mono text-xs">
                         <div className="flex items-center gap-2 text-red-400">
                             <Loader2 size={12} className="animate-spin" />
                             <span className="animate-pulse uppercase tracking-wide truncate max-w-[250px]">{status}</span>
                         </div>
                         <span className="text-gray-600">AI-PROCESSOR</span>
                     </div>
                </div>
            </div>
        </div>
    );
};

const App: React.FC = () => {
  // State
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Scanning State (Replacing File Attachment)
  const [isScanning, setIsScanning] = useState(false);
  const [scanImage, setScanImage] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState('Initializing vision model...');
  
  // Settings State
  const [showSettings, setShowSettings] = useState(false);
  const [configUrl, setConfigUrl] = useState('');
  const [configModel, setConfigModel] = useState('');
  // Custom instructions state removed as requested
  
  // Admin/Security State
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');

  // Refs
  const abortControllerRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
      if (bottomRef.current) {
          bottomRef.current.scrollIntoView({ behavior: 'smooth' });
      }
  };

  useEffect(() => {
    const savedSessions = localStorage.getItem('deepseek-sessions');
    if (savedSessions) {
      setSessions(JSON.parse(savedSessions));
    }
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
    
    const { model } = getStoredConfig();
    setConfigUrl(localStorage.getItem('ollama_url') || API_BASE_URL); 
    setConfigModel(model);

    if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('deepseek-sessions', JSON.stringify(sessions));
  }, [sessions]);

  const handleSaveSettings = () => {
    localStorage.setItem('ollama_url', configUrl);
    localStorage.setItem('ollama_model', configModel);
    setShowSettings(false);
    setIsAdminUnlocked(false);
  };

  const handleClearAllChats = () => {
      if(window.confirm('Are you sure you want to delete all chat history? This cannot be undone.')) {
          setSessions([]);
          setCurrentSessionId(null);
          localStorage.removeItem('deepseek-sessions');
          setShowSettings(false);
      }
  };

  const handleAdminUnlock = () => {
    if (passwordInput === 'root') {
        setIsAdminUnlocked(true);
        setShowPasswordPrompt(false);
        setPasswordInput('');
    } else {
        alert("Incorrect password");
        setPasswordInput('');
    }
  };

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  const handleContentClick = () => {
      if (isSidebarOpen && window.innerWidth < 768) {
          setIsSidebarOpen(false);
      }
      if (isSidebarOpen && window.innerWidth >= 768) {
          setIsSidebarOpen(false);
      }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  useEffect(() => {
     scrollToBottom();
  }, [sessions, currentSessionId, isLoading]);

  const getCurrentSession = () => sessions.find((s) => s.id === currentSessionId);
  const currentMessages = getCurrentSession()?.messages || [];
  const isWelcomeScreen = currentMessages.length === 0;

  const handleNewChat = () => {
    setCurrentSessionId(null);
    setInput('');
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSessions = sessions.filter((s) => s.id !== id);
    setSessions(newSessions);
    if (currentSessionId === id) {
      setCurrentSessionId(null);
    }
  };

  const createSessionIfNeeded = (firstMessage: string) => {
    if (currentSessionId) return currentSessionId;
    
    const newId = uuidv4();
    const newSession: ChatSession = {
      id: newId,
      title: firstMessage.slice(0, 30) + (firstMessage.length > 30 ? '...' : ''),
      messages: [],
      createdAt: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newId);
    return newId;
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  // --- AI IMAGE PREPROCESSING HELPER ---
  const preprocessImage = (imageFile: File): Promise<string> => {
      return new Promise((resolve) => {
          const img = new Image();
          img.src = URL.createObjectURL(imageFile);
          img.onload = () => {
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              if (!ctx) { resolve(img.src); return; }

              canvas.width = img.width;
              canvas.height = img.height;
              
              // Draw original
              ctx.drawImage(img, 0, 0);
              
              // Get data for pixel manipulation
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const data = imgData.data;
              
              // Binarization (Thresholding) logic for better handwriting detection
              // This acts as a sensor filter to sharpen faint text
              for (let i = 0; i < data.length; i += 4) {
                  // Grayscale
                  const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                  // Increase contrast: if darker than threshold, make black, else white
                  // Threshold of 160 works well for varied handwriting
                  const color = avg > 140 ? 255 : 0; 
                  data[i] = data[i + 1] = data[i + 2] = color;
              }
              
              ctx.putImageData(imgData, 0, 0);
              resolve(canvas.toDataURL('image/jpeg', 0.9));
          };
          img.onerror = () => resolve(URL.createObjectURL(imageFile));
      });
  };

  // --- OCR SCANNING LOGIC ---
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Reset
      setScanProgress(0);
      setScanStatus('Initializing neural sensors...');
      setIsScanning(true);
      
      // 1. Show raw image first, then replace with processed
      const rawPreview = URL.createObjectURL(file);
      setScanImage(rawPreview);

      try {
          // 2. Preprocess image (Enhance Handwriting)
          setScanStatus('Optimizing image topology for bad handwriting...');
          const processedImageSrc = await preprocessImage(file);
          setScanImage(processedImageSrc); // Update preview to show what AI sees

          // 3. Configure Tesseract for Bangla + English + Handwriting
          // "ben" is Bengali. 
          const LANGUAGES = 'eng+ben';
          
          const { data: { text } } = await Tesseract.recognize(
              processedImageSrc,
              LANGUAGES,
              {
                  logger: m => {
                      if(m.status === 'recognizing text') {
                          setScanProgress(m.progress);
                          setScanStatus(`Decrypting font/handwriting data... ${Math.round(m.progress * 100)}%`);
                      } else if (m.status === 'loading tesseract core') {
                           setScanStatus('Loading Neural Core...');
                      } else if (m.status.includes('loading language')) {
                           setScanStatus('Loading Language Packs (Bangla/English)...');
                      } else {
                          setScanStatus(m.status);
                      }
                  }
              }
          );

          setScanStatus('Data extracted. Formatting...');
          setScanProgress(1);

          // Small delay to show completion
          setTimeout(() => {
              if (text && text.trim().length > 0) {
                  setInput(prev => {
                      const separator = prev.length > 0 ? '\n\n' : '';
                      return prev + separator + text.trim(); 
                  });
              } else {
                  alert("Scan failed: No readable text vectors found. Try better lighting.");
              }
              
              // Cleanup
              setIsScanning(false);
              setScanImage(null);
          }, 800);

      } catch (err) {
          console.error(err);
          setScanStatus('CRITICAL ERROR: Sensor malfunction.');
          setTimeout(() => setIsScanning(false), 2000);
      }
      
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerFileUpload = () => {
      if (fileInputRef.current) {
          fileInputRef.current.click();
      }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (isLoading) {
      stopGeneration();
      return;
    }

    if (!input.trim()) return;

    const userMessageContent = input.trim();

    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    const sessionId = createSessionIfNeeded(userMessageContent);
    const userMessage: Message = { role: 'user', content: userMessageContent };
    
    setSessions(prev => prev.map(session => {
        if (session.id === sessionId) {
            return { ...session, messages: [...session.messages, userMessage] };
        }
        return session;
    }));

    setIsLoading(true);
    abortControllerRef.current = new AbortController();

    let botResponse = '';

    try {
      const currentSession = sessions.find(s => s.id === sessionId) || { messages: [] };
      const apiMessages = [...currentSession.messages, userMessage];

      await streamChatCompletion(
        apiMessages,
        (chunk) => {
          botResponse += chunk;
          scrollToBottom();
          setSessions(prev => prev.map(s => {
            if (s.id === sessionId) {
              const lastMsg = s.messages[s.messages.length - 1];
              const otherMsgs = s.messages.slice(0, -1);
              
              if (lastMsg.role === 'user') {
                 return { ...s, messages: [...s.messages, { role: 'assistant', content: botResponse }]};
              } else {
                 return { ...s, messages: [...otherMsgs, { role: 'assistant', content: botResponse }]};
              }
            }
            return s;
          }));
        },
        abortControllerRef.current.signal
      );
    } catch (error: any) {
      console.error("Chat error details:", error);
      setShowSettings(true);
      const errorMsg = error.message || 'Failed to fetch';
      const displayMessage = `**System Failure:** \n\n${errorMsg}\n\nCheck connection settings.`;
      
      setSessions(prev => prev.map(s => {
        if (s.id === sessionId) {
             const lastMsg = s.messages[s.messages.length - 1];
             if (lastMsg.role === 'assistant') {
                 return { ...s, messages: [...s.messages.slice(0, -1), { role: 'assistant', content: lastMsg.content + '\n\n' + displayMessage }]};
             } else {
                 return { ...s, messages: [...s.messages, { role: 'assistant', content: displayMessage }]};
             }
        }
        return s;
      }));
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
      scrollToBottom();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // REDUCED WIDTH for Input Area (Fixed Overflow)
  const renderInputArea = (isWelcome: boolean) => (
      <div className={`w-full max-w-2xl mx-auto relative transition-all duration-300 z-20 ${isWelcome ? 'mb-8' : ''}`} onClick={e => e.stopPropagation()}>
        <div className={`relative flex flex-col w-full p-2 bg-gray-100 dark:bg-[#2f2f2f] rounded-[24px] overflow-hidden group focus-within:ring-1 focus-within:ring-gray-300 dark:focus-within:ring-gray-500 transition-all duration-500 ease-out shadow-lg
            ${isWelcome ? 'w-[90%] md:w-full mx-auto focus-within:scale-105' : 'w-full mx-auto'}
        `}>
          
          <div className="flex items-end gap-2">
            {/* Scanner Button */}
            <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileSelect}
                className="hidden"
                accept="image/*"
            />
            <button
                onClick={triggerFileUpload}
                className="ml-1 mb-1.5 p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex-shrink-0 group/scan"
                title="AI Handwriting Scan"
            >
                <ScanLine size={18} className="transition-transform group-hover/scan:scale-110"/>
            </button>

            <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isScanning ? "AI Analyzing..." : "Type or scan..."}
                className="w-full max-h-[150px] py-3 bg-transparent border-none outline-none resize-none text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 text-sm md:text-base"
                rows={1}
                style={{ minHeight: '24px' }}
                autoFocus={isWelcome}
                readOnly={isScanning}
            />
            
            <button
                onClick={() => handleSubmit()}
                disabled={!input.trim() && !isLoading}
                className={`mb-1 mr-1 rounded-full transition-all duration-200 flex items-center justify-center h-9 w-9 flex-shrink-0 ${
                (input.trim() || isLoading)
                    ? 'bg-black dark:bg-white text-white dark:text-black hover:opacity-80 shadow-md'
                    : 'bg-gray-300 dark:bg-[#505050] text-white dark:text-gray-900 cursor-not-allowed'
                }`}
            >
                {isLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-t-transparent border-current"></div>
                ) : (
                    <ArrowUp size={18} strokeWidth={3} />
                )}
            </button>
          </div>
        </div>
      </div>
  );

  return (
    <div className="flex h-screen bg-white dark:bg-[#212121] text-gray-900 dark:text-gray-100 overflow-hidden font-sans">
      
      {/* OCR Scanning Modal */}
      {isScanning && scanImage && (
          <ScanModal imageSrc={scanImage} progress={scanProgress} status={scanStatus} />
      )}

      {/* Password Prompt Modal */}
      {showPasswordPrompt && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-100 backdrop-blur-sm" onClick={() => setShowPasswordPrompt(false)}>
             <div className="bg-white dark:bg-[#2f2f2f] rounded-lg shadow-2xl p-6 w-full max-w-sm border border-gray-200 dark:border-white/10" onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-2 mb-4">
                    <Lock size={20} className="text-red-500"/>
                    <h3 className="text-lg font-bold">Admin Verification</h3>
                </div>
                <input 
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter Password"
                  className="w-full p-3 mb-4 rounded-lg border bg-gray-50 dark:bg-black/40 dark:border-white/10 focus:ring-2 focus:ring-red-500 outline-none"
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                    <button onClick={() => setShowPasswordPrompt(false)} className="px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-white/5 rounded">Cancel</button>
                    <button onClick={handleAdminUnlock} className="bg-red-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-red-700">Unlock</button>
                </div>
             </div>
          </div>
      )}

      {/* Settings Modal - ChatGPT Style */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200 backdrop-blur-sm" onClick={() => setShowSettings(false)}>
            <div className="bg-white dark:bg-[#2f2f2f] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-gray-200 dark:border-white/10 flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-white/10">
                    <h3 className="font-bold text-xl">Settings</h3>
                    <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full p-1 transition-colors">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="p-0 overflow-y-auto">
                    
                    {/* General Section */}
                    <div className="p-5 border-b border-gray-100 dark:border-white/5 space-y-4">
                         <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                             <Database size={14} /> General
                         </div>
                         <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Theme</span>
                            <button
                                onClick={toggleTheme}
                                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-black/30 rounded-lg border border-transparent hover:border-gray-300 dark:hover:border-white/20 text-sm transition-all"
                            >
                                {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
                                <span>{isDarkMode ? 'Light' : 'Dark'}</span>
                            </button>
                        </div>
                    </div>

                    {/* Admin/Connection Section */}
                    <div className="p-5 border-b border-gray-100 dark:border-white/5 space-y-4">
                         <div className="flex items-center justify-between">
                             <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">
                                <Zap size={14} /> Connection
                             </div>
                             <button 
                                onClick={() => isAdminUnlocked ? setIsAdminUnlocked(false) : setShowPasswordPrompt(true)}
                                className="text-xs text-blue-500 hover:underline"
                             >
                                {isAdminUnlocked ? 'Lock Settings' : 'Unlock Admin'}
                             </button>
                         </div>
                         
                         {isAdminUnlocked ? (
                             <div className="space-y-3 animate-in slide-in-from-top-2">
                                <div>
                                    <label className="block text-xs font-medium mb-1 text-gray-500">Ollama API URL</label>
                                    <input 
                                        type="text" 
                                        value={configUrl}
                                        onChange={(e) => setConfigUrl(e.target.value)}
                                        className="w-full p-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium mb-1 text-gray-500">Model Name</label>
                                    <input 
                                        type="text" 
                                        value={configModel}
                                        onChange={(e) => setConfigModel(e.target.value)}
                                        className="w-full p-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent text-sm"
                                    />
                                </div>
                             </div>
                         ) : (
                             <div className="text-sm text-gray-400 italic">Connection settings are locked.</div>
                         )}
                    </div>

                     {/* Data Controls */}
                     <div className="p-5 space-y-4">
                         <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                             <Trash2 size={14} /> Data Controls
                         </div>
                         <button 
                            onClick={handleClearAllChats}
                            className="w-full text-left px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-sm transition-colors border border-red-200 dark:border-red-900/30"
                         >
                            Delete all chats
                         </button>
                     </div>

                </div>
                <div className="p-5 border-t border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-black/20 flex justify-end">
                    <button 
                        onClick={handleSaveSettings}
                        className="bg-black dark:bg-white text-white dark:text-black px-5 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={(id) => {
             setCurrentSessionId(id);
             if (window.innerWidth < 768) setIsSidebarOpen(false);
        }}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        onOpenSettings={() => setShowSettings(true)}
      />

      {/* Main Chat Area */}
      <div 
        className="flex-1 flex flex-col relative h-full"
        onClick={handleContentClick}
      >
        
        {/* Mobile Header */}
        <div className="flex md:hidden items-center p-3 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#212121] z-10">
            <button onClick={(e) => { e.stopPropagation(); setIsSidebarOpen(true); }} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800">
                <Menu size={24} />
            </button>
            <span className="ml-2 font-medium truncate">{getCurrentSession()?.title || 'New Chat'}</span>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto w-full relative custom-scrollbar scroll-smooth">
          
          {isWelcomeScreen ? (
            /* Welcome Screen Layout */
            <div className="h-full flex flex-col items-center justify-center px-4 pb-16">
              
              {/* Typewriter Animation */}
              <Typewriter onComplete={() => {}} />
              
              {/* Input is in the middle here */}
              <div className="w-full max-w-2xl z-10" onClick={e => e.stopPropagation()}>
                  {renderInputArea(true)}
              </div>

              {/* Suggestions */}
              <div className="grid grid-cols-2 md:grid-cols-2 gap-2 md:gap-3 max-w-2xl w-full mt-6 order-first md:order-last mb-8 md:mb-0">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    onClick={(e) => {
                        e.stopPropagation();
                        setInput(`${s.title} ${s.subtitle}`);
                        textareaRef.current?.focus();
                    }}
                    className="p-3 md:p-4 border border-gray-200 dark:border-white/10 rounded-xl hover:bg-gray-50 dark:hover:bg-[#2f2f2f] text-left transition-colors"
                  >
                    <div className="font-medium text-xs md:text-sm text-gray-800 dark:text-gray-200">{s.title}</div>
                    <div className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 truncate">{s.subtitle}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Chat Screen Layout */
            <div className="flex flex-col pb-32 pt-4">
              {currentMessages.map((msg, idx) => (
                <ChatMessage key={idx} message={msg} />
              ))}
              {isLoading && currentMessages.length > 0 && currentMessages[currentMessages.length-1].role === 'user' && (
                 <div className="w-full py-4 px-2 md:px-4">
                    <div className="max-w-4xl mx-auto flex gap-4">
                         {/* Loading Animation: Spinner */}
                         <div className="flex-shrink-0 flex items-center pt-1 pl-1">
                             <div className="flex space-x-1">
                                <Loader2 className="animate-spin text-gray-500 dark:text-gray-400 w-5 h-5" />
                             </div>
                         </div>
                    </div>
                 </div>
              )}
              <div ref={bottomRef} className="h-4" />
            </div>
          )}
        </div>

        {/* Input Area (Chat Mode Position: Bottom) */}
        {!isWelcomeScreen && (
            <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white to-transparent dark:from-[#212121] dark:via-[#212121] pb-6 pt-10 px-4" onClick={e => e.stopPropagation()}>
                {renderInputArea(false)}
                <div className="text-center mt-2 text-[10px] text-gray-400 dark:text-gray-500">
                    X-Community AI v3.1. Unauthorized access granted.
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default App;