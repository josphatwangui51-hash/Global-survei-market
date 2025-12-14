import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  PlayCircle, 
  User, 
  Settings, 
  HelpCircle, 
  LogOut, 
  TrendingUp, 
  Award, 
  ChevronRight, 
  Activity, 
  Target, 
  Loader2, 
  MapPin, 
  ExternalLink, 
  History, 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight, 
  X, 
  Check, 
  Zap, 
  Lock, 
  Clock, 
  Sparkles, 
  CalendarClock, 
  Globe2, 
  CreditCard, 
  Unlock, 
  Timer, 
  PauseCircle, 
  Play, 
  Share2, 
  Copy, 
  MessageCircle, 
  Smartphone,
  Bell,
  Crown,
  Star,
  Shield,
  AlertTriangle
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import ProfileForm from './ProfileForm';
import SettingsView from './SettingsView';
import HelpView from './HelpView';
import ChatSupport from './ChatSupport';
import { UserData, UserStats, EarningEntry, MpesaMessage, PremiumTransaction } from '../App';

interface DashboardProps {
  onLogout: () => void;
  currentUser: UserData;
  onUpdateUser: (data: Partial<UserData>) => void;
  onRequestWithdrawal: (amount: number) => void;
  mpesaMessages: MpesaMessage[];
}

type ViewState = 'home' | 'profile' | 'settings' | 'help' | 'history' | 'survey' | 'survey-list' | 'upgrade-limit' | 'invite' | 'messages' | 'upgrade-payment';

interface MapLocation {
  title: string;
  uri: string;
}

interface SurveyQuestion {
  id: number;
  text: string;
  options: string[];
}

interface SurveyOption {
  id: string;
  title: string;
  category: string;
  timeMinutes: number;
  reward: number;
  description: string;
  requiredTier?: number; 
}

interface GlobalStats {
  date: string;
  count: number;
}

interface TierInfo {
    level: number;
    cost: number;
    potential: number;
    name: string;
    dailyCountLimit: number;
}

function HistoryView({ onBack, history }: { onBack: () => void, history: EarningEntry[] }) {
    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-xl font-bold text-slate-800">History</h1>
                </div>
            </header>
            <main className="max-w-lg mx-auto px-4 py-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    {history.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">No activity yet.</div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {history.map((item) => (
                                <div key={item.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                                    <div>
                                        <p className="font-semibold text-slate-800 text-sm">{item.title}</p>
                                        <p className="text-xs text-slate-400">{item.date}</p>
                                    </div>
                                    <span className={`font-bold text-sm ${item.amount < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                        {item.amount > 0 ? '+' : ''} KES {item.amount}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

function MessagesView({ onBack, messages }: { onBack: () => void, messages: MpesaMessage[] }) {
    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-xl font-bold text-slate-800">M-Pesa Messages</h1>
                </div>
            </header>
            <main className="max-w-lg mx-auto px-4 py-6 space-y-4">
                 {messages.length === 0 ? (
                     <div className="text-center p-10 text-slate-400">
                         <MessageCircle size={48} className="mx-auto mb-4 opacity-50" />
                         <p>No messages yet.</p>
                     </div>
                 ) : (
                     messages.map(msg => (
                         <div key={msg.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                             <div className="flex justify-between items-start mb-2">
                                 <span className="text-[10px] font-bold bg-green-600 text-white px-2 py-0.5 rounded uppercase">M-PESA</span>
                                 <span className="text-xs text-slate-400">{msg.date}</span>
                             </div>
                             <p className="text-sm text-slate-700 font-mono leading-relaxed">
                                 {msg.message}
                             </p>
                         </div>
                     ))
                 )}
            </main>
        </div>
    );
}

function SurveySelectionView({ onBack, surveys, onSelect, isLoading, userTier }: { onBack: () => void, surveys: SurveyOption[], onSelect: (s: SurveyOption) => void, isLoading: boolean, userTier: number }) {
    return (
        <div className="min-h-screen bg-slate-50 pb-20">
             <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
                    <button onClick={onBack} disabled={isLoading} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600 disabled:opacity-50">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-xl font-bold text-slate-800">Available Surveys</h1>
                </div>
            </header>
            <main className="max-w-lg mx-auto px-4 py-6 grid gap-4">
                {isLoading && (
                    <div className="fixed inset-0 bg-white/80 z-50 flex flex-col items-center justify-center">
                        <Loader2 size={48} className="text-emerald-600 animate-spin mb-4" />
                        <p className="text-slate-600 font-medium">Generating Survey...</p>
                    </div>
                )}
                {surveys.map(survey => {
                    const isLocked = (survey.requiredTier || 0) > userTier;
                    
                    return (
                        <button 
                            key={survey.id}
                            onClick={() => onSelect(survey)}
                            disabled={isLoading}
                            className={`p-5 rounded-xl shadow-sm border text-left transition-all group relative overflow-hidden ${
                                isLocked 
                                ? 'bg-slate-50 border-slate-200' 
                                : 'bg-white border-slate-100 hover:border-emerald-500 hover:shadow-md'
                            }`}
                        >
                            {isLocked && (
                                <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center text-center p-4">
                                     <div className="bg-slate-900 text-white p-3 rounded-full mb-2 shadow-lg">
                                         <Lock size={20} />
                                     </div>
                                     <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">Locked Content</p>
                                     <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                                         Tap to Upgrade
                                     </span>
                                </div>
                            )}

                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wide ${
                                    survey.category === 'Premium' ? 'bg-amber-100 text-amber-700' :
                                    survey.category === 'Elite' ? 'bg-purple-100 text-purple-700' :
                                    survey.category === 'Standard' ? 'bg-slate-100 text-slate-700' :
                                    'bg-emerald-50 text-emerald-700'
                                }`}>
                                    {survey.category}
                                </span>
                                <span className="flex items-center gap-1 text-slate-400 text-xs font-medium">
                                    <Clock size={12} /> {survey.timeMinutes} min
                                </span>
                            </div>
                            <h3 className="font-bold text-slate-800 text-lg mb-1 group-hover:text-emerald-700 transition-colors">
                                {survey.title}
                            </h3>
                            <p className="text-slate-500 text-sm mb-4 line-clamp-2">
                                {survey.description}
                            </p>
                            <div className="flex items-center justify-between border-t border-slate-200/50 pt-3">
                                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                                    <span className="text-xs text-slate-400 font-normal">Up to:</span>
                                    <span className={isLocked ? "text-slate-400" : "text-emerald-600"}>KES {survey.reward.toLocaleString()}</span>
                                </div>
                                <div className={`rounded-full p-1.5 transition-colors ${isLocked ? 'bg-slate-200 text-slate-400' : 'bg-slate-100 text-slate-600 group-hover:bg-emerald-600 group-hover:text-white'}`}>
                                    {isLocked ? <Lock size={16} /> : <ChevronRight size={16} />}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </main>
        </div>
    );
}

function UpgradePaymentView({ onBack, targetTier, onSuccess }: { onBack: () => void, targetTier: TierInfo, onSuccess: (code: string) => void }) {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [step, setStep] = useState<'input' | 'processing' | 'verify'>('input');
    const [isLoading, setIsLoading] = useState(false);
    const [code, setCode] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);

    const handlePay = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Simulate STK push init
        setTimeout(() => {
            setIsLoading(false);
            setStep('processing');
            // Simulate waiting for user to pay
            setTimeout(() => setStep('verify'), 5000);
        }, 2000);
    };

    const handleVerify = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Strict M-Pesa Code Validation (e.g. QK...)
        const mpesaRegex = /^[A-Z0-9]{10}$/;
        if (!mpesaRegex.test(code)) {
            alert("Invalid Transaction Code. It must be exactly 10 alphanumeric characters.");
            return;
        }

        setIsVerifying(true);

        // Simulation of verification network request
        setTimeout(() => {
            setIsVerifying(false);
            // In a real app, this is where we check the backend
            // For now, we assume if they entered a valid format code, it verified
            alert(`Payment Verified! Unlocked ${targetTier.name} Access.`);
            onSuccess(code);
        }, 2500);
    };

    const isCodeValid = /^[A-Z0-9]{10}$/.test(code);

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
             <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-xl font-bold text-slate-800">Unlock {targetTier.name}</h1>
                </div>
            </header>
            <main className="max-w-lg mx-auto px-4 py-8">
                 <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden mb-6">
                     <div className="bg-slate-900 p-6 text-center text-white relative overflow-hidden">
                         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 to-yellow-600"></div>
                         <Crown size={48} className="mx-auto mb-3 text-amber-400" />
                         <h2 className="text-2xl font-bold mb-1">Upgrade Access</h2>
                         <p className="text-slate-400 text-sm">Surveys up to <span className="text-white font-bold">KES {targetTier.potential.toLocaleString()}</span></p>
                         <p className="text-emerald-400 text-xs font-bold mt-1 uppercase tracking-wide">Daily Limit: {targetTier.dailyCountLimit} Surveys</p>
                     </div>
                     <div className="p-6">
                         <div className="flex justify-between items-center mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                             <span className="text-slate-500 font-medium">Upgrade Fee</span>
                             <span className="text-xl font-bold text-slate-800">KES {targetTier.cost.toLocaleString()}</span>
                         </div>

                         {step === 'input' && (
                             <form onSubmit={handlePay}>
                                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">M-Pesa Number</label>
                                 <div className="relative mb-4">
                                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                         <Smartphone size={18} />
                                     </div>
                                     <input 
                                         type="tel" 
                                         required
                                         placeholder="07..."
                                         value={phoneNumber}
                                         onChange={e => setPhoneNumber(e.target.value)}
                                         className="w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                     />
                                 </div>
                                 <button disabled={isLoading} className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2">
                                     {isLoading ? <Loader2 className="animate-spin" /> : <>Pay KES {targetTier.cost}</>}
                                 </button>
                             </form>
                         )}

                         {step === 'processing' && (
                             <div className="text-center py-4">
                                 <Loader2 size={40} className="animate-spin text-emerald-600 mx-auto mb-4" />
                                 <p className="font-bold text-slate-800">Processing Payment...</p>
                                 <p className="text-xs text-slate-500 mt-2">Check your phone for the M-Pesa prompt.</p>
                             </div>
                         )}

                         {step === 'verify' && (
                             <form onSubmit={handleVerify} className="animate-in fade-in slide-in-from-bottom-4">
                                  <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-xs text-amber-800 mb-4 flex gap-2">
                                      <AlertTriangle size={16} className="shrink-0" />
                                      <p>If the prompt didn't appear, pay manually to <strong>0796 335 209</strong> and enter code below.</p>
                                  </div>
                                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">M-Pesa Transaction Code</label>
                                 <input 
                                     type="text" 
                                     required
                                     placeholder="e.g. QK..."
                                     value={code}
                                     onChange={e => setCode(e.target.value.toUpperCase())}
                                     className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none mb-4 font-mono uppercase"
                                     maxLength={10}
                                 />
                                 <button 
                                    disabled={isVerifying || !isCodeValid}
                                    className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                 >
                                     {isVerifying ? <Loader2 className="animate-spin" /> : 'Verify Payment'}
                                 </button>
                             </form>
                         )}
                     </div>
                 </div>
                 <div className="text-center">
                     <button onClick={onBack} className="text-slate-400 text-sm hover:text-slate-600">Cancel Payment</button>
                 </div>
            </main>
        </div>
    )
}

function InviteView({ onBack, username }: { onBack: () => void, username: string }) {
    const link = `${window.location.origin}?ref=${username}`;
    const [copied, setCopied] = useState(false);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
             <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-xl font-bold text-slate-800">Invite Friends</h1>
                </div>
            </header>
            <main className="max-w-lg mx-auto px-4 py-6 text-center">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 mb-6">
                    <div className="w-20 h-20 bg-pink-100 text-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Share2 size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Invite & Earn</h2>
                    <p className="text-slate-500 text-sm mb-6">
                        Share your unique link with friends. When they register, you'll get a <strong>KES 50</strong> bonus added to your earnings!
                    </p>
                    
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between gap-3 mb-4">
                        <code className="text-xs text-slate-600 font-mono truncate">{link}</code>
                        <button onClick={copyToClipboard} className="text-emerald-600 hover:text-emerald-700">
                            {copied ? <Check size={18} /> : <Copy size={18} />}
                        </button>
                    </div>

                    <button 
                        onClick={copyToClipboard}
                        className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-emerald-700 transition-all"
                    >
                        {copied ? 'Copied!' : 'Copy Referral Link'}
                    </button>
                </div>
            </main>
        </div>
    )
}

function ActiveSurveyView({ questions, onComplete, onCancel, onReward, title }: { questions: SurveyQuestion[], onComplete: () => void, onCancel: () => void, onReward: () => number, title?: string }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [earned, setEarned] = useState(0);

    const handleAnswer = (option: string) => {
        setAnswers(prev => ({ ...prev, [questions[currentIndex].id]: option }));
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            handleSubmit();
        }
    };

    const handleSubmit = () => {
        setIsSubmitting(true);
        setTimeout(() => {
            const amount = onReward();
            setEarned(amount);
            setIsSubmitting(false);
            setIsFinished(true);
        }, 2000);
    };

    if (isFinished) {
        return (
            <div className="min-h-screen bg-emerald-600 flex items-center justify-center p-6">
                <div className="bg-white rounded-3xl p-8 text-center max-w-sm w-full animate-in zoom-in duration-300 shadow-2xl">
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Award size={40} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Survey Complete!</h2>
                    <p className="text-slate-500 mb-6">Thank you for your feedback.</p>
                    
                    <div className="bg-emerald-50 rounded-xl p-4 mb-6 border border-emerald-100">
                        <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">You Earned</p>
                        <p className="text-4xl font-bold text-emerald-600">KES {earned}</p>
                    </div>

                    <button 
                        onClick={onComplete}
                        className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
                    >
                        Collect Reward
                    </button>
                </div>
            </div>
        );
    }

    const currentQ = questions[currentIndex];
    const progress = ((currentIndex + 1) / questions.length) * 100;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="bg-white px-4 py-4 shadow-sm flex items-center justify-between sticky top-0 z-10">
                 <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
                     <X size={24} />
                 </button>
                 <div className="text-center">
                     <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Question {currentIndex + 1} of {questions.length}</span>
                     {title && <p className="text-xs text-slate-500 font-medium truncate max-w-[200px]">{title}</p>}
                 </div>
                 <div className="w-6"></div> {/* Spacer */}
            </header>

            <div className="h-1 bg-slate-200 w-full">
                <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>

            <main className="flex-grow flex flex-col justify-center p-6 max-w-lg mx-auto w-full">
                {isSubmitting ? (
                    <div className="text-center">
                        <Loader2 size={48} className="animate-spin text-emerald-600 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-800">Processing Results...</h3>
                        <p className="text-slate-500">Calculating your reward</p>
                    </div>
                ) : (
                    <>
                        <h2 className="text-xl font-bold text-slate-800 mb-8 leading-relaxed">
                            {currentQ.text}
                        </h2>

                        <div className="space-y-3 mb-8">
                            {currentQ.options.map((opt, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleAnswer(opt)}
                                    className={`w-full text-left p-4 rounded-xl border-2 transition-all font-medium ${
                                        answers[currentQ.id] === opt 
                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 shadow-sm' 
                                        : 'border-slate-100 bg-white text-slate-600 hover:border-slate-300'
                                    }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={handleNext}
                            disabled={!answers[currentQ.id]}
                            className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-auto"
                        >
                            {currentIndex === questions.length - 1 ? 'Submit Survey' : 'Next Question'}
                            <ArrowRight size={20} />
                        </button>
                    </>
                )}
            </main>
        </div>
    );
}

function LimitUpgradeView({ onBack, currentLimit, onUpgrade }: { onBack: () => void, currentLimit: number, onUpgrade: (limit: number) => void }) {
    const options = [
        { limit: 500, cost: 50 },
        { limit: 1000, cost: 100 },
        { limit: 5000, cost: 400 },
        { limit: 10000, cost: 800 },
        { limit: 50000, cost: 1500 }
    ];

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
             <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-xl font-bold text-slate-800">Increase Daily Limit</h1>
                </div>
            </header>
            <main className="max-w-lg mx-auto px-4 py-6 space-y-4">
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 mb-4 text-center">
                    <p className="text-xs text-emerald-600 uppercase font-bold tracking-wider mb-1">Current Daily Cap</p>
                    <p className="text-3xl font-bold text-emerald-700">KES {currentLimit.toLocaleString()}</p>
                </div>

                <div className="text-sm text-slate-500 mb-2 px-2">
                    Upgrade your account to earn more per day. Payments are deducted from your balance or can be paid via M-Pesa.
                </div>

                {options.map((opt) => (
                    <button 
                        key={opt.limit}
                        onClick={() => {
                            if (confirm(`Upgrade limit to KES ${opt.limit.toLocaleString()}?`)) {
                                onUpgrade(opt.limit);
                            }
                        }}
                        disabled={opt.limit <= currentLimit}
                        className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                            opt.limit <= currentLimit 
                            ? 'bg-slate-50 border-slate-100 opacity-50 cursor-not-allowed' 
                            : 'bg-white border-slate-200 hover:border-emerald-500 hover:shadow-md'
                        }`}
                    >
                        <div>
                            <p className="font-bold text-slate-800">Limit: KES {opt.limit.toLocaleString()}</p>
                            <p className="text-xs text-slate-500">Tier Upgrade</p>
                        </div>
                        <div className="bg-slate-100 p-2 rounded-full">
                            <ChevronRight size={16} />
                        </div>
                    </button>
                ))}
            </main>
        </div>
    );
}

export default function Dashboard({ onLogout, currentUser, onUpdateUser, onRequestWithdrawal, mpesaMessages }: DashboardProps) {
  const [view, setView] = useState<ViewState>('home');
  const [upgradeTarget, setUpgradeTarget] = useState<TierInfo | null>(null);

  const MIN_WITHDRAWAL = 5000;
  
  const GLOBAL_DAILY_CAP = 100000;
  
  // TIER DATA - DEFINITIONS
  const TIERS: Record<string, TierInfo> = {
      FREE: { level: 0, cost: 0, potential: 100, name: "Standard", dailyCountLimit: 3 },
      PREMIUM: { level: 1, cost: 80, potential: 500, name: "Premium", dailyCountLimit: 7 },
      PROFESSIONAL: { level: 2, cost: 200, potential: 1000, name: "Professional", dailyCountLimit: 9 },
      BUSINESS: { level: 3, cost: 500, potential: 2000, name: "Business", dailyCountLimit: 10 },
      EXECUTIVE: { level: 4, cost: 1000, potential: 5000, name: "Executive", dailyCountLimit: 12 },
      ELITE: { level: 5, cost: 2000, potential: 10000, name: "Elite", dailyCountLimit: 15 }
  };

  const currentTierLevel = currentUser.premiumTier || 0;
  
  // Helper to get current tier info object
  const getCurrentTierInfo = () => {
      const tiers = Object.values(TIERS);
      return tiers.find(t => t.level === currentTierLevel) || TIERS.FREE;
  };

  // Determine Daily Limits based on Tier
  // Free Tier Cap: 250 KES. Paid Tiers: calculated based on max potential * count (basically unlimited relative to free)
  const currentTierInfo = getCurrentTierInfo();
  const DAILY_SURVEY_LIMIT = currentTierInfo.dailyCountLimit;
  const DAILY_EARNING_CAP = currentTierLevel === 0 ? 250 : (currentTierInfo.potential * currentTierInfo.dailyCountLimit);

  // Global Survey Counter State
  const [globalStats, setGlobalStats] = useState<GlobalStats>(() => {
    const today = new Date().toDateString();
    try {
      const saved = localStorage.getItem('global_survey_market_daily');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.date !== today) return { date: today, count: 0 };
        return parsed;
      }
    } catch (e) {}
    return { date: today, count: 0 };
  });

  const [stats, setStats] = useState<UserStats>(() => {
    const today = new Date().toDateString();
    const current = currentUser.stats || {
      earnings: 0,
      performance: 65,
      eligibility: 40,
      surveysCompleted: 0,
      dailyCount: 0,
      lastSurveyDate: today,
      dailyEarnings: 0,
      dailyLimit: DAILY_EARNING_CAP
    };

    if (current.lastSurveyDate !== today) {
      return {
        ...current,
        dailyCount: 0,
        dailyEarnings: 0,
        lastSurveyDate: today,
        dailyLimit: DAILY_EARNING_CAP 
      };
    }
    
    return {
       ...current,
       dailyCount: current.dailyCount ?? 0,
       dailyEarnings: current.dailyEarnings ?? 0,
       lastSurveyDate: today,
       dailyLimit: DAILY_EARNING_CAP
    };
  });

  const [earningsHistory, setEarningsHistory] = useState<EarningEntry[]>(() => 
    currentUser.earningsHistory || []
  );

  const [isSurveying, setIsSurveying] = useState(false);
  const [lastEarned, setLastEarned] = useState<number | null>(null);
  
  const [activeQuestions, setActiveQuestions] = useState<SurveyQuestion[]>([]);
  const [selectedSurvey, setSelectedSurvey] = useState<SurveyOption | null>(null);

  const [isLocating, setIsLocating] = useState(false);
  const [nearbyHotspots, setNearbyHotspots] = useState<{text: string, locations: MapLocation[]} | null>(null);

  const unreadMessages = mpesaMessages.length; 

  useEffect(() => {
    localStorage.setItem('global_survey_market_daily', JSON.stringify(globalStats));
  }, [globalStats]);
  
  useEffect(() => {
      if (currentUser.stats) {
          setStats(prev => ({
              ...prev,
              earnings: currentUser.stats!.earnings,
          }));
          setEarningsHistory(currentUser.earningsHistory || []);
      }
  }, [currentUser]);

  const availableSurveys: SurveyOption[] = [
    {
      id: 'standard-basic',
      title: 'General Feedback',
      category: 'Standard',
      timeMinutes: 5,
      reward: 50,
      description: 'Quick consumer habit survey.',
      requiredTier: 0
    },
    {
      id: 'premium-tier',
      title: 'Product Review',
      category: 'Premium',
      timeMinutes: 10,
      reward: 500,
      description: 'Review new electronics and gadgets.',
      requiredTier: 1
    },
    {
      id: 'pro-tier',
      title: 'Market Analysis',
      category: 'Professional',
      timeMinutes: 15,
      reward: 1000,
      description: 'Detailed analysis of local market trends.',
      requiredTier: 2
    },
    {
      id: 'biz-tier',
      title: 'Business Strategy',
      category: 'Business',
      timeMinutes: 20,
      reward: 2000,
      description: 'Corporate strategy and brand positioning feedback.',
      requiredTier: 3
    },
    {
      id: 'exec-tier',
      title: 'Executive Insights',
      category: 'Executive',
      timeMinutes: 30,
      reward: 5000,
      description: 'High-level decision making and investment trends.',
      requiredTier: 4
    },
    {
      id: 'elite-tier',
      title: 'Global Trends',
      category: 'Elite',
      timeMinutes: 45,
      reward: 10000,
      description: 'Exclusive research for international conglomerates.',
      requiredTier: 5
    }
  ];

  const handleSurveySelect = async (survey: SurveyOption) => {
    const reqTier = survey.requiredTier || 0;
    const isLocked = reqTier > currentTierLevel;
    
    // Check Tier Lock - Direct Upgrade Logic
    if (isLocked) {
        // Find the specific tier info based on level
        const targetTierInfo = Object.values(TIERS).find(t => t.level === reqTier);
        
        if (targetTierInfo) {
            setUpgradeTarget(targetTierInfo);
            setView('upgrade-payment');
        } else {
            alert("Upgrade configuration error.");
        }
        return;
    }

    if (isSurveying) return;
    
    if (globalStats.count >= GLOBAL_DAILY_CAP) {
       alert("Global daily survey limit has been reached. Please try again tomorrow.");
       return;
    }

    // Check Personal Limits based on Current Tier
    const dailyEarned = stats.dailyEarnings || 0;
    const dailyCount = stats.dailyCount || 0;

    if (dailyEarned >= DAILY_EARNING_CAP) {
       if (currentTierLevel === 0) {
           alert("Free Tier Limit Reached (KES 250). Please upgrade to a higher tier to continue earning today.");
       } else {
           alert(`Daily earnings limit of KES ${DAILY_EARNING_CAP.toLocaleString()} reached for your current tier.`);
       }
       return;
    }

    if (dailyCount >= DAILY_SURVEY_LIMIT) {
        alert(`You have reached your daily limit of ${DAILY_SURVEY_LIMIT} surveys. Upgrade your tier to increase this limit.`);
        return;
    }
    
    setSelectedSurvey(survey);
    setIsSurveying(true);
    setLastEarned(null);
    
    setGlobalStats(prev => ({ ...prev, count: prev.count + 1 }));

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Generate a JSON array of 5 interesting multiple-choice survey questions about "${survey.title}" - ${survey.description}. 
        Each object in the array must have:
        - "id" (number)
        - "text" (the question string)
        - "options" (an array of 4 distinct string options)
        Return ONLY the raw JSON array, no markdown formatting.`,
        config: {
          responseMimeType: "application/json"
        }
      });

      const text = response.text || "[]";
      const jsonStr = text.replace(/```json|```/g, '').trim();
      const questions = JSON.parse(jsonStr);

      if (Array.isArray(questions) && questions.length > 0) {
        setActiveQuestions(questions);
        setView('survey');
      } else {
        throw new Error("Invalid survey format received");
      }
    } catch (e) {
      console.error("Survey generation failed", e);
      setActiveQuestions([
        { id: 1, text: "How relevant is this topic to you?", options: ["Very Relevant", "Somewhat Relevant", "Neutral", "Not Relevant"] },
        { id: 2, text: "How often do you engage with this industry?", options: ["Daily", "Weekly", "Monthly", "Rarely"] },
        { id: 3, text: "Rate the quality of current solutions", options: ["Excellent", "Good", "Average", "Poor"] },
        { id: 4, text: "Would you pay for premium features?", options: ["Yes, definitely", "Maybe", "No", "Unsure"] },
        { id: 5, text: "Overall satisfaction level?", options: ["High", "Medium", "Low", "None"] }
      ]);
      setView('survey');
    } finally {
      setIsSurveying(false);
    }
  };

  const handleProcessRewards = (): number => {
    const today = new Date().toDateString();

    // Reward calculation based on survey max potential
    const maxReward = selectedSurvey ? selectedSurvey.reward : 50;
    // Randomize slightly but keep it high for high tiers
    const variance = Math.floor(Math.random() * (maxReward * 0.1)); // 10% variance
    let earnedAmount = maxReward - variance;

    const currentDaily = stats.dailyEarnings || 0;
    
    // Cap earnings if it exceeds daily limit
    if (currentDaily + earnedAmount > DAILY_EARNING_CAP) {
       earnedAmount = Math.max(0, DAILY_EARNING_CAP - currentDaily);
    }

    const perfBoost = 2; 
    const eligBoost = 5; 

    const newStats: UserStats = {
      earnings: stats.earnings + earnedAmount,
      performance: Math.min(100, stats.performance + perfBoost),
      eligibility: Math.min(100, stats.eligibility + eligBoost),
      surveysCompleted: stats.surveysCompleted + 1,
      dailyCount: (stats.dailyCount || 0) + 1,
      dailyEarnings: currentDaily + earnedAmount,
      lastSurveyDate: today,
      dailyLimit: DAILY_EARNING_CAP
    };

    const newEntry: EarningEntry = {
      id: Date.now(),
      date: new Date().toLocaleDateString('en-KE', { 
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' 
      }),
      amount: earnedAmount,
      title: selectedSurvey ? selectedSurvey.title : `Survey #${newStats.surveysCompleted}`
    };
    
    const newHistory = [newEntry, ...earningsHistory];

    setStats(newStats);
    setEarningsHistory(newHistory);
    setLastEarned(earnedAmount);
    
    onUpdateUser({
      stats: newStats,
      earningsHistory: newHistory
    });

    return earnedAmount;
  };

  // Used for manual limit upgrades (legacy support, less used now with Tier system)
  const handleUpgradeLimit = (newLimit: number) => {
      // Just update the visual limit, but tier is main driver
      const newStats = { ...stats, dailyLimit: newLimit };
      setStats(newStats);
      onUpdateUser({ stats: newStats });
      setView('home');
  };

  const handleTierUnlockSuccess = (code: string) => {
      if (upgradeTarget) {
          const transaction: PremiumTransaction = {
            id: Date.now(),
            date: new Date().toLocaleString('en-KE'),
            amount: upgradeTarget.cost,
            mpesaCode: code,
            tierName: upgradeTarget.name
          };

          const existingTransactions = currentUser.premiumTransactions || [];
          
          // Calculate new caps based on the upgraded tier
          const newDailyLimit = upgradeTarget.potential * upgradeTarget.dailyCountLimit;

          // Update User State
          onUpdateUser({ 
            premiumTier: upgradeTarget.level,
            premiumTransactions: [transaction, ...existingTransactions],
            stats: {
                ...stats,
                dailyLimit: newDailyLimit // Instantly update limit
            }
          });
          
          // Update Local Stats immediately for UI
          setStats(prev => ({
              ...prev,
              dailyLimit: newDailyLimit
          }));
          
          setView('survey-list'); 
          setUpgradeTarget(null);
      }
  };

  const handleWithdrawalRequest = () => {
      if (stats.earnings < MIN_WITHDRAWAL) return;
      
      const amount = stats.earnings;
      const methodKey = currentUser.profile?.paymentMethod || 'mpesa';
      const methodLabel = methodKey === 'mpesa' ? 'M-Pesa' : 
                          methodKey === 'airtel' ? 'Airtel Money' : 
                          methodKey === 'paypal' ? 'PayPal' : 
                          methodKey === 'bank' ? 'Bank Transfer' : methodKey;
      
      if (confirm(`Initiate withdrawal of KES ${amount.toLocaleString()} via ${methodLabel}?`)) {
          onRequestWithdrawal(amount);
          // Standard message for user wait time
          alert("Withdrawal request sent to Admin for approval.\n\nPlease wait 30 minutes to 1 hour for processing and verification.");
      }
  }

  const handleFindNearbyHotspots = async () => {
    setIsLocating(true);
    setNearbyHotspots(null);

    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: "Find 3 nearby internet cafes, libraries, or co-working spaces suitable for doing online survey work. Briefly list them.",
          config: {
            tools: [{ googleMaps: {} }],
            toolConfig: {
              retrievalConfig: {
                latLng: {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude
                }
              }
            }
          },
        });

        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const locations: MapLocation[] = [];
        
        chunks.forEach((chunk: any) => {
          if (chunk.web?.uri && chunk.web?.title) {
             locations.push({ title: chunk.web.title, uri: chunk.web.uri });
          }
        });

        setNearbyHotspots({
          text: response.text || "Here are some locations found nearby.",
          locations: locations
        });

      } catch (error) {
        console.error("Error fetching map data:", error);
        alert("Could not find nearby locations at this time.");
      } finally {
        setIsLocating(false);
      }
    }, (error) => {
       console.error("Geo error:", error);
       alert("Please enable location services to use this feature.");
       setIsLocating(false);
    });
  };

  if (view === 'profile') {
    return (
      <ProfileForm 
        onBack={() => setView('home')} 
        onHelp={() => setView('help')}
        initialData={currentUser} 
        onUpdateUser={onUpdateUser}
      />
    );
  }

  if (view === 'settings') {
    return (
      <SettingsView 
        onBack={() => setView('home')} 
        currentUser={currentUser}
        onUpdateUser={onUpdateUser}
      />
    );
  }

  if (view === 'help') {
    return <HelpView onBack={() => setView('home')} />;
  }

  if (view === 'history') {
    return <HistoryView onBack={() => setView('home')} history={earningsHistory} />;
  }

  if (view === 'messages') {
      return (
          <MessagesView 
            onBack={() => setView('home')}
            messages={mpesaMessages}
          />
      )
  }

  if (view === 'survey-list') {
    return (
      <SurveySelectionView 
        onBack={() => setView('home')} 
        surveys={availableSurveys}
        onSelect={handleSurveySelect}
        isLoading={isSurveying}
        userTier={currentTierLevel}
      />
    );
  }

  if (view === 'upgrade-limit') {
    return (
        <LimitUpgradeView 
            onBack={() => setView('home')}
            currentLimit={stats.dailyLimit || 250}
            onUpgrade={handleUpgradeLimit}
        />
    )
  }

  if (view === 'upgrade-payment' && upgradeTarget) {
      return (
          <UpgradePaymentView 
              onBack={() => setView('survey-list')}
              targetTier={upgradeTarget}
              onSuccess={handleTierUnlockSuccess}
          />
      )
  }

  if (view === 'invite') {
    return (
      <InviteView 
        onBack={() => setView('home')}
        username={currentUser.username}
      />
    )
  }

  if (view === 'survey' && selectedSurvey) {
    if ((selectedSurvey.requiredTier || 0) > currentTierLevel) {
        setView('survey-list');
        alert("Unauthorized access detected. This survey is locked.");
        return null;
    }

    return (
      <ActiveSurveyView 
        questions={activeQuestions} 
        onComplete={() => setView('home')} 
        onCancel={() => setView('home')} 
        onReward={handleProcessRewards}
        title={selectedSurvey?.title}
      />
    );
  }

  const menuItems = [
    { 
      id: 'profile',
      title: 'My Profile', 
      icon: <User size={24} />, 
      desc: 'Manage account details',
      color: 'bg-blue-100 text-blue-600'
    },
    { 
      id: 'messages',
      title: 'M-Pesa Messages', 
      icon: <MessageCircle size={24} />, 
      desc: 'View payment notifications',
      color: 'bg-green-100 text-green-600'
    },
    { 
      id: 'history',
      title: 'Survey History', 
      icon: <History size={24} />, 
      desc: 'View full activity log',
      color: 'bg-indigo-100 text-indigo-600'
    },
    {
      id: 'invite',
      title: 'Invite a Friend',
      icon: <Share2 size={24} />,
      desc: 'Share & earn rewards',
      color: 'bg-pink-100 text-pink-600'
    },
    { 
      id: 'settings',
      title: 'Settings', 
      icon: <Settings size={24} />, 
      desc: 'App preferences',
      color: 'bg-slate-100 text-slate-600'
    },
    { 
      id: 'help',
      title: 'Help & Feedback', 
      icon: <HelpCircle size={24} />, 
      desc: 'FAQs and support',
      color: 'bg-purple-100 text-purple-600'
    }
  ];

  const recentHistory = earningsHistory.slice(0, 3);
  
  const remainingSurveys = Math.max(0, DAILY_SURVEY_LIMIT - (stats.dailyCount || 0));
  const remainingGlobal = Math.max(0, GLOBAL_DAILY_CAP - globalStats.count);
  const remainingEarnings = Math.max(0, DAILY_EARNING_CAP - (stats.dailyEarnings || 0));

  const isGlobalLimitReached = remainingGlobal === 0;
  const isUserLimitReached = remainingSurveys === 0;
  const isEarningsLimitReached = remainingEarnings < 10; 
  
  const isBlocked = isGlobalLimitReached || isUserLimitReached || isEarningsLimitReached;

  let blockReason = "";
  if (isGlobalLimitReached) blockReason = "Global 100k Limit Reached";
  else if (isUserLimitReached) blockReason = `Daily Limit (${DAILY_SURVEY_LIMIT}) Reached`;
  else if (isEarningsLimitReached) blockReason = `Earnings Cap (KES ${DAILY_EARNING_CAP}) Reached`;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-slate-900 text-white pt-10 pb-24 px-6 relative overflow-hidden rounded-b-[2.5rem] shadow-lg">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-green-500"></div>
        <div className="relative z-10 flex justify-between items-center max-w-lg mx-auto">
          <div className="flex items-center gap-4">
             {currentUser.profile?.avatar ? (
                <div className="w-12 h-12 rounded-full border-2 border-white/20 shadow-lg overflow-hidden flex-shrink-0">
                    <img src={currentUser.profile.avatar} alt="Profile" className="w-full h-full object-cover" />
                </div>
             ) : (
                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center border-2 border-white/10 flex-shrink-0">
                    <User size={24} className="text-emerald-300" />
                </div>
             )}
             <div>
               <p className="text-slate-400 text-xs font-medium mb-0.5 uppercase tracking-wide">Welcome back,</p>
               <h1 className="text-xl font-bold text-white leading-tight">{currentUser.username}</h1>
             </div>
          </div>
          
          <div className="flex items-center gap-3">
              <button 
                onClick={() => setView('messages')}
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors backdrop-blur-sm relative"
                aria-label="Messages"
              >
                <Bell size={20} className="text-slate-200" />
                {unreadMessages > 0 && (
                    <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border border-slate-900"></span>
                )}
              </button>
              <button 
                onClick={onLogout}
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors backdrop-blur-sm"
                aria-label="Logout"
              >
                <LogOut size={20} className="text-slate-200" />
              </button>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 -mt-16 space-y-6">
        
        <div className="bg-slate-800 rounded-xl p-3 flex items-center justify-between text-xs text-slate-300 border border-slate-700 shadow-md">
             <div className="flex items-center gap-2">
                 <Globe2 size={14} className="text-emerald-400" />
                 <span>Global Daily Surveys</span>
             </div>
             <div className="font-mono text-emerald-400 font-bold">
                 {remainingGlobal.toLocaleString()} <span className="text-slate-500">/ {GLOBAL_DAILY_CAP.toLocaleString()} left</span>
             </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-100 relative overflow-hidden transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Wallet size={120} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
               <div className="flex items-center gap-2 text-slate-500 text-sm font-medium uppercase tracking-wider">
                <Wallet size={16} className="text-emerald-500" />
                <span>Total Earnings</span>
              </div>
              {lastEarned && (
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full animate-pulse">
                  + KES {lastEarned}
                </span>
              )}
            </div>
           
            <div className="flex items-baseline gap-1">
              <span className="text-sm text-slate-400 font-semibold">KES</span>
              <span className="text-4xl font-bold text-slate-800 tabular-nums">
                {stats.earnings.toFixed(2)}
              </span>
            </div>

            <div className="mt-4 mb-5 p-4 bg-slate-50 rounded-xl border border-slate-100">
               <div className="flex justify-between text-xs mb-2 font-medium">
                  <div className="flex items-center gap-1.5">
                     <span className={stats.earnings >= MIN_WITHDRAWAL ? "text-emerald-600 font-bold" : "text-slate-500"}>
                        {stats.earnings >= MIN_WITHDRAWAL ? "Funds Unlocked" : `${((stats.earnings/MIN_WITHDRAWAL)*100).toFixed(0)}% to payout`}
                     </span>
                  </div>
                  <span className="text-slate-400 flex items-center gap-1">
                      Cap: KES {DAILY_EARNING_CAP.toLocaleString()}
                      {currentTierLevel === 0 && <button onClick={() => setView('survey-list')} className="text-emerald-600 hover:bg-emerald-50 rounded-full p-0.5"><Unlock size={12} /></button>}
                  </span>
               </div>
               <div className="w-full bg-slate-200 rounded-full h-2 mb-4 overflow-hidden shadow-inner">
                  <div 
                    className={`h-2 rounded-full transition-all duration-1000 ${stats.earnings >= MIN_WITHDRAWAL ? "bg-emerald-500" : "bg-blue-400"}`}
                    style={{ width: `${Math.min(100, (stats.earnings / MIN_WITHDRAWAL) * 100)}%` }}
                  ></div>
               </div>
               <div className="flex gap-2">
                   <button 
                      disabled={stats.earnings < MIN_WITHDRAWAL}
                      onClick={handleWithdrawalRequest}
                      className={`flex-grow py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                        stats.earnings >= MIN_WITHDRAWAL 
                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700 active:scale-95 cursor-pointer' 
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-200'
                      }`}
                   >
                      {stats.earnings >= MIN_WITHDRAWAL ? <Wallet size={16} /> : <Lock size={16} />}
                      {stats.earnings >= MIN_WITHDRAWAL ? "Withdraw Funds" : `Locked (Min KES ${MIN_WITHDRAWAL.toLocaleString()})`}
                   </button>
               </div>
            </div>
            
            <div className="flex gap-3 mb-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-lg text-xs font-medium text-emerald-700">
                <TrendingUp size={14} />
                <span>+{stats.surveysCompleted > 0 ? '12' : '0'}% this week</span>
              </div>
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${currentTierLevel > 0 ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-slate-50 text-slate-600'}`}>
                <Award size={14} />
                <span>{currentTierInfo.name} Tier</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Activity size={14} className="text-emerald-500" />
                    <span>Active Performance</span>
                  </div>
                  <span className={`text-xs font-bold ${currentTierLevel > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {stats.performance}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-2 rounded-full transition-all duration-1000 ease-out ${currentTierLevel > 0 ? 'bg-gradient-to-r from-amber-400 to-orange-500' : 'bg-gradient-to-r from-emerald-400 to-emerald-600'}`}
                    style={{ width: `${stats.performance}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Target size={14} className="text-blue-500" />
                    <span>Survey Eligibility</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600">{stats.eligibility}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: `${stats.eligibility}%` }}
                  ></div>
                </div>
              </div>
            </div>

          </div>
        </div>

        <button 
          onClick={() => {
             // Allow viewing list even if blocked to see upgrade options
             setView('survey-list');
          }}
          className={`w-full text-left rounded-2xl p-6 shadow-lg text-white relative overflow-hidden group transition-transform transform ${
             isBlocked
             ? 'bg-slate-700 cursor-pointer' // Allow clicking to see upgrade options
             : 'bg-gradient-to-br from-emerald-600 to-green-600 hover:scale-[1.02] active:scale-[0.98] cursor-pointer'
          }`}
        >
          {isBlocked ? (
            <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 bg-white/10 rounded-full p-8">
                {isEarningsLimitReached ? (
                    <Unlock size={64} className="text-white/30" />
                ) : (
                    <CalendarClock size={64} className="text-white/30" />
                )}
            </div>
          ) : (
             <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 bg-white/10 rounded-full p-8 group-hover:scale-110 transition-transform duration-500">
                 <PlayCircle size={64} className="text-white/30" />
             </div>
          )}
          
          <h2 className="text-xl font-bold mb-1 relative z-10">
            {isBlocked 
                ? (isUserLimitReached ? "Daily Limit Reached" : "Upgrade to Continue") 
                : "Start New Survey"}
          </h2>
          <p className="text-emerald-100 text-sm mb-4 relative z-10 max-w-[70%]">
            {isBlocked 
                ? (isEarningsLimitReached 
                    ? `You've hit the cap of KES ${DAILY_EARNING_CAP}. Tap to upgrade.` 
                    : `Used ${DAILY_SURVEY_LIMIT} daily slots. Tap to upgrade.`)
                : `${availableSurveys.length} surveys available for your profile.`}
          </p>
          
          <div className={`relative z-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm shadow-sm transition-colors ${
              isBlocked ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-white text-emerald-700 hover:bg-emerald-50'
          }`}>
               {isBlocked ? (
                   <>
                     Upgrade Tier
                     <ArrowRight size={16} />
                   </>
               ) : (
                   <>
                    Select Survey
                    <ChevronRight size={16} />
                   </>
               )}
          </div>
          
          {!isBlocked && (
              <div className="absolute top-4 right-4 bg-emerald-800/40 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border border-white/20 flex flex-col items-end">
                  <span>{remainingSurveys} left today</span>
                  <span className="text-sm text-emerald-200">KES {remainingEarnings.toFixed(0)} cap left</span>
              </div>
          )}
        </button>

        {/* Latest Message Card - New Section */}
        {mpesaMessages.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-2">
             <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="bg-green-100 p-2 rounded-lg text-green-600">
                    <MessageCircle size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Latest M-Pesa Message</h3>
                    <p className="text-xs text-slate-500">Payment notification</p>
                  </div>
                </div>
                <button 
                    onClick={() => setView('messages')}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                >
                    View All
                </button>
             </div>
             
             <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                 <div className="flex justify-between items-start mb-2">
                     <span className="text-[10px] font-bold bg-green-600 text-white px-2 py-0.5 rounded uppercase">M-PESA</span>
                     <span className="text-xs text-slate-400">{mpesaMessages[0].date}</span>
                 </div>
                 <p className="text-sm text-slate-700 font-mono leading-relaxed line-clamp-2">
                     {mpesaMessages[0].message}
                 </p>
             </div>
          </div>
        )}
        
        {earningsHistory.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
             <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                    <History size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Recent Activity</h3>
                    <p className="text-xs text-slate-500">Latest surveys</p>
                  </div>
                </div>
                {earningsHistory.length > 3 && (
                  <button 
                    onClick={() => setView('history')}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                  >
                    View All
                  </button>
                )}
             </div>
             
             <div className="space-y-3">
               {recentHistory.map((item) => (
                 <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-colors">
                   <div className="flex items-center gap-3">
                     <div className="bg-white p-2 rounded-full border border-slate-100 shadow-sm text-emerald-500">
                       <CheckCircle2 size={16} />
                     </div>
                     <div>
                       <p className="font-semibold text-slate-800 text-sm">{item.title}</p>
                       <p className="text-xs text-slate-400">{item.date}</p>
                     </div>
                   </div>
                   <span className={`font-bold text-sm bg-opacity-10 px-2 py-1 rounded border ${item.amount < 0 ? 'text-red-600 bg-red-100 border-red-200' : 'text-emerald-600 bg-emerald-50 border-emerald-100'}`}>
                     {item.amount > 0 ? '+' : ''} KES {item.amount}
                   </span>
                 </div>
               ))}
             </div>
          </div>
        )}

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-2">
                <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">Survey Hotspots</h3>
                  <p className="text-xs text-slate-500">Find internet cafes nearby</p>
                </div>
             </div>
             <button 
               onClick={handleFindNearbyHotspots}
               disabled={isLocating}
               className="text-xs bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full font-semibold hover:bg-orange-100 transition-colors"
             >
               {isLocating ? 'Locating...' : 'Find Nearby'}
             </button>
          </div>
          
          {nearbyHotspots && (
            <div className="mt-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
               <p className="text-sm text-slate-600 mb-3 leading-relaxed">{nearbyHotspots.text}</p>
               {nearbyHotspots.locations.length > 0 && (
                 <div className="space-y-2">
                   {nearbyHotspots.locations.map((loc, idx) => (
                     <a 
                       key={idx}
                       href={loc.uri} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="flex items-center justify-between text-xs bg-white p-2 rounded border border-slate-200 hover:border-emerald-300 hover:shadow-sm transition-all"
                     >
                       <span className="font-medium text-slate-700 truncate mr-2">{loc.title}</span>
                       <ExternalLink size={12} className="text-emerald-500 flex-shrink-0" />
                     </a>
                   ))}
                 </div>
               )}
            </div>
          )}
        </div>

        <div className="grid gap-4">
          <h3 className="text-slate-800 font-bold text-lg px-1">Menu</h3>
          {menuItems.map((item) => (
            <button 
              key={item.id}
              onClick={() => {
                if (item.id === 'profile') setView('profile');
                if (item.id === 'settings') setView('settings');
                if (item.id === 'help') setView('help');
                if (item.id === 'history') setView('history');
                if (item.id === 'invite') setView('invite');
                if (item.id === 'messages') setView('messages');
              }}
              className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4 hover:bg-slate-50 transition-colors text-left group"
            >
              <div className={`p-3 rounded-full ${item.color} group-hover:scale-110 transition-transform duration-300`}>
                {item.icon}
              </div>
              <div className="flex-grow">
                <h4 className="font-semibold text-slate-800">{item.title}</h4>
                <p className="text-slate-400 text-xs">{item.desc}</p>
              </div>
              <ChevronRight size={18} className="text-slate-300 group-hover:text-slate-400" />
            </button>
          ))}
        </div>
        
        {/* Support Chat Component - Integrated into the main dashboard view */}
        <ChatSupport username={currentUser.username} />
      </div>
    </div>
  );
}