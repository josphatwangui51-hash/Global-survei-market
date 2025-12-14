import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import PaymentInfo from './components/PaymentInfo';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';

/* ===================== TYPES ===================== */
export interface UserStats {
  earnings: number;
  performance: number;
  eligibility: number;
  surveysCompleted: number;
  dailyCount?: number;
  lastSurveyDate?: string;
  dailyEarnings?: number;
  dailyLimit?: number;
}

export interface EarningEntry {
  id: number;
  date: string;
  amount: number;
  title: string;
}

export interface PremiumTransaction {
  id: number;
  date: string;
  amount: number;
  mpesaCode: string;
  tierName: string; // 'Premium' or 'Elite'
}

export interface UserSettings {
  notifications: {
    email: boolean;
    sms: boolean;
    marketing: boolean;
  };
  language: string;
}

export interface UserData {
  username: string;
  password?: string; // ⚠️ mock only – not secure for production
  mpesaCode?: string;
  profile?: Record<string, any>;
  stats?: UserStats;
  earningsHistory?: EarningEntry[];
  settings?: UserSettings;
  isDisabled?: boolean;
  suspensionReason?: string;
  lastKnownLocation?: {
    lat: number;
    lng: number;
    timestamp: string;
  };
  premiumTier?: number; // 0 = Free, 1 = Silver (Paid 80), 2 = Gold (Paid 2000)
  premiumTransactions?: PremiumTransaction[];
}

export interface Withdrawal {
  id: number;
  username: string;
  amount: number;
  mpesaCode: string;
  status: 'pending' | 'approved' | 'paid' | 'failed';
  processed: boolean;
  date: string;
}

export interface MpesaMessage {
  id: number;
  phone: string;
  amount: number;
  status: 'sent' | 'success' | 'failed';
  message: string;
  date: string;
}

/* ===================== HOOKS ===================== */
function useSurveyNotifications(user: UserData | null) {
  useEffect(() => {
    if (!user || user.username === 'admin' || !('Notification' in window)) return;

    let interval: any;

    const startNotifications = async () => {
      if (Notification.permission === 'default') {
        try {
          await Notification.requestPermission();
        } catch {
          return;
        }
      }

      if (Notification.permission === 'granted') {
        interval = setInterval(() => {
          if (Math.random() > 0.6) {
            const rewards = [80, 150, 250, 400];
            const reward = rewards[Math.floor(Math.random() * rewards.length)];

            const notif = new Notification('New Premium Survey Match!', {
              body: `Earn KES ${reward} by completing a new survey now.`,
              tag: 'survey-alert',
              renotify: true
            } as any);

            notif.onclick = () => {
              window.focus();
              notif.close();
            };
          }
        }, 45000);
      }
    };

    startNotifications();
    return () => interval && clearInterval(interval);
  }, [user]);
}

export function useMpesaSimulation(
  withdrawals: Withdrawal[],
  setWithdrawals: (w: Withdrawal[]) => void,
  messages: MpesaMessage[],
  setMessages: (m: MpesaMessage[]) => void,
  currentUser: UserData | null
) {
  useEffect(() => {
    const pendingApproval = withdrawals.find(w => w.status === 'approved' && !w.processed);

    if (!pendingApproval) return;

    const timer = setTimeout(() => {
      const success = Math.random() > 0.2; // 80% success rate

      const mpesaMessage: MpesaMessage = {
        id: Date.now(),
        phone: pendingApproval.mpesaCode || '07XXXXXXXX',
        amount: pendingApproval.amount,
        status: success ? 'success' : 'failed',
        message: success
          ? `Confirmed. You have received KES ${pendingApproval.amount} from Global Survey Market.`
          : `Payment of KES ${pendingApproval.amount} failed. Try again later.`,
        date: new Date().toLocaleString('en-KE')
      };

      // Update withdrawal as processed
      const updatedWithdrawals = withdrawals.map(w =>
        w.id === pendingApproval.id
          ? { ...w, processed: true, status: (success ? 'paid' : 'failed') as Withdrawal['status'] }
          : w
      );

      setWithdrawals(updatedWithdrawals);
      
      // Only show messages relevant to the logged in user or global if debug
      if (!currentUser || currentUser.username === pendingApproval.username) {
        setMessages([mpesaMessage, ...messages]);
      }

    }, 4000); // simulate network delay

    return () => clearTimeout(timer);
  }, [withdrawals, setWithdrawals, messages, setMessages, currentUser]);
}

/* ===================== APP ===================== */
export default function App() {
  const [registeredUsers, setRegisteredUsers] = useState<UserData[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('global_survey_users') || '[]');
      
      // Filter out any existing admin to ensure we always use the latest code-defined credentials
      const realUsers = stored.filter((u: UserData) => u.username !== 'admin');
      
      const adminUser: UserData = { 
          username: 'admin', 
          password: 'Admin@2025', // Updated Secure Password
          mpesaCode: 'ADMIN12345', 
          stats: { earnings: 0, performance: 100, eligibility: 100, surveysCompleted: 0 } 
      };
      
      return [...realUsers, adminUser];
    } catch {
      return [];
    }
  });

  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('global_survey_withdrawals') || '[]');
    } catch {
      return [];
    }
  });

  const [mpesaMessages, setMpesaMessages] = useState<MpesaMessage[]>([]);

  const [currentUser, setCurrentUser] = useState<UserData | null>(() => {
    try {
      return JSON.parse(localStorage.getItem('global_survey_current_user') || 'null');
    } catch {
      return null;
    }
  });

  const [currentView, setCurrentView] = useState<'login' | 'register' | 'dashboard' | 'admin'>(() => {
    const savedUser = localStorage.getItem('global_survey_current_user');
    if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed.username === 'admin') return 'admin';
        return 'dashboard';
    }
    const params = new URLSearchParams(window.location.search);
    return params.get('ref') ? 'register' : 'login';
  });

  const referralCode = new URLSearchParams(window.location.search).get('ref');

  // INTEGRATION OF HOOKS
  useSurveyNotifications(currentUser);
  useMpesaSimulation(withdrawals, setWithdrawals, mpesaMessages, setMpesaMessages, currentUser);

  /* ===================== PERSISTENCE ===================== */
  useEffect(() => {
    localStorage.setItem('global_survey_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    localStorage.setItem('global_survey_withdrawals', JSON.stringify(withdrawals));
  }, [withdrawals]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('global_survey_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('global_survey_current_user');
    }
  }, [currentUser]);

  /* ===================== HANDLERS ===================== */
  const handleLoginSuccess = (user: UserData) => {
    setCurrentUser(user);
    
    // Attempt to capture location on login
    if (navigator.geolocation && user.username !== 'admin') {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const locData = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            timestamp: new Date().toLocaleString('en-KE')
          };
          
          const updatedUser = { ...user, lastKnownLocation: locData };
          setCurrentUser(updatedUser);
          setRegisteredUsers(prev => prev.map(u => u.username === user.username ? updatedUser : u));
        },
        (err) => console.log("Location access denied or error", err)
      );
    }

    if (user.username.toLowerCase() === 'admin') {
        setCurrentView('admin');
    } else {
        setCurrentView('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('login');
  };

  const handleRegisterSuccess = (newUser: UserData) => {
    const userWithDefaults: UserData = {
      ...newUser,
      stats: {
        earnings: 0,
        performance: 65,
        eligibility: 40,
        surveysCompleted: 0,
        dailyLimit: 250
      },
      earningsHistory: [],
      settings: {
        notifications: { email: true, sms: true, marketing: false },
        language: 'en'
      },
      premiumTier: 0, // Default to free tier
      premiumTransactions: [],
      isDisabled: false
    };

    let updatedUsers = [...registeredUsers, userWithDefaults];

    if (referralCode && referralCode !== newUser.username) {
      const refIndex = updatedUsers.findIndex(u => u.username === referralCode);
      if (refIndex !== -1) {
        const ref = updatedUsers[refIndex];
        const bonus = 50;

        updatedUsers[refIndex] = {
          ...ref,
          stats: {
            ...ref.stats!,
            earnings: (ref.stats?.earnings || 0) + bonus
          },
          earningsHistory: [
            {
              id: Date.now(),
              date: new Date().toLocaleString('en-KE'),
              amount: bonus,
              title: `Referral Bonus: ${newUser.username}`
            },
            ...(ref.earningsHistory || [])
          ]
        };
      }
    }

    setRegisteredUsers(updatedUsers);
    setCurrentUser(userWithDefaults);
    setCurrentView('dashboard');
  };

  const handleUpdateUser = (data: Partial<UserData>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...data };
    setCurrentUser(updated);
    setRegisteredUsers(users => users.map(u => u.username === updated.username ? updated : u));
  };
  
  // Specific handler for Admin to update any user
  const handleAdminUpdateUser = (username: string, data: Partial<UserData>) => {
      setRegisteredUsers(users => 
        users.map(u => {
            if (u.username === username) {
                return { ...u, ...data };
            }
            return u;
        })
      );
  };

  const handlePasswordReset = (username: string, newPass: string) => {
    setRegisteredUsers(prev => 
        prev.map(user => 
            user.username.toLowerCase() === username.toLowerCase() 
            ? { ...user, password: newPass }
            : user
        )
    );
  };

  const handleManageUser = (action: 'toggle-status' | 'delete', targetUsername: string, reason?: string) => {
    if (targetUsername === 'admin') {
      alert("Cannot modify the root administrator account.");
      return;
    }

    if (action === 'delete') {
      if (window.confirm(`Are you sure you want to PERMANENTLY delete user "${targetUsername}"? This action cannot be undone.`)) {
        setRegisteredUsers(prev => prev.filter(u => u.username !== targetUsername));
      }
    } else if (action === 'toggle-status') {
      setRegisteredUsers(prev => prev.map(u => {
        if (u.username === targetUsername) {
          const newStatus = !u.isDisabled;
          return { 
              ...u, 
              isDisabled: newStatus,
              suspensionReason: newStatus ? (reason || 'Administrative action') : undefined
          };
        }
        return u;
      }));
    }
  };

  const handleRequestWithdrawal = (amount: number) => {
    if (!currentUser) return;

    if ((currentUser.stats?.earnings || 0) < amount) {
        alert("Insufficient funds.");
        return;
    }

    // Deduct funds immediately from user earnings
    const updatedStats = {
        ...currentUser.stats!,
        earnings: (currentUser.stats?.earnings || 0) - amount
    };
    
    // Add history entry for deduction
    const deductionEntry: EarningEntry = {
        id: Date.now(),
        date: new Date().toLocaleString('en-KE'),
        amount: -amount,
        title: 'Withdrawal Request'
    };
    
    const updatedHistory = [deductionEntry, ...(currentUser.earningsHistory || [])];
    
    // Update User
    handleUpdateUser({ stats: updatedStats, earningsHistory: updatedHistory });

    // Determine Destination details based on Payment Method
    let destination = currentUser.profile?.mpesaNumber || currentUser.username;
    const p = currentUser.profile;
    if (p) {
        if (p.paymentMethod === 'mpesa' && p.mpesaNumber) destination = `${p.mpesaNumber}`; // Kept as pure number for automation/simulation logic mostly
        else if (p.paymentMethod === 'airtel' && p.airtelNumber) destination = `Airtel: ${p.airtelNumber}`;
        else if (p.paymentMethod === 'paypal' && p.paypalEmail) destination = `PayPal: ${p.paypalEmail}`;
        else if (p.paymentMethod === 'bank') destination = `Bank: ${p.bankName} - ${p.bankAccountNumber}`;
    }

    // Create Withdrawal Record
    const newWithdrawal: Withdrawal = {
        id: Date.now(),
        username: currentUser.username,
        amount: amount,
        mpesaCode: destination, // Storing destination info here for admin view
        status: 'pending',
        processed: false,
        date: new Date().toLocaleString('en-KE')
    };

    setWithdrawals([newWithdrawal, ...withdrawals]);
  };

  const handleApproveWithdrawal = (id: number) => {
      setWithdrawals(prev => prev.map(w => w.id === id ? { ...w, status: 'approved' } : w));
  };

  /* ===================== RENDER ===================== */
  if (currentView === 'admin' && currentUser?.username === 'admin') {
      return (
        <AdminDashboard 
            users={registeredUsers} 
            withdrawals={withdrawals}
            onBack={handleLogout} 
            onManageUser={handleManageUser}
            onUpdateUser={handleAdminUpdateUser}
            onApproveWithdrawal={handleApproveWithdrawal}
        />
      );
  }

  if (currentView === 'dashboard' && currentUser) {
    return (
        <Dashboard 
            onLogout={handleLogout} 
            currentUser={currentUser} 
            onUpdateUser={handleUpdateUser} 
            onRequestWithdrawal={handleRequestWithdrawal}
            mpesaMessages={mpesaMessages}
        />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 relative flex flex-col font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Background Pattern */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-emerald-400 opacity-20 blur-[100px]"></div>
        <div className="absolute right-0 bottom-0 -z-10 h-[310px] w-[310px] rounded-full bg-blue-400 opacity-20 blur-[100px]"></div>
      </div>

      <div className="relative z-10 flex-grow flex flex-col">
          <Header />
          <main className="flex-grow flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md bg-white/90 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
              <div className="p-8 md:p-10">
                {currentView === 'register' && <PaymentInfo />}

                {currentView === 'login' ? (
                  <LoginForm
                    onLoginSuccess={handleLoginSuccess}
                    onRegisterClick={() => setCurrentView('register')}
                    registeredUsers={registeredUsers}
                    onPasswordReset={handlePasswordReset}
                  />
                ) : (
                  <RegisterForm
                    onRegisterSuccess={handleRegisterSuccess}
                    onLoginClick={() => setCurrentView('login')}
                    registeredUsers={registeredUsers}
                  />
                )}
              </div>
              <div className="bg-slate-50/50 border-t border-slate-100 p-4 text-center text-xs text-slate-500 font-medium">
                Need help? <a className="text-emerald-600 hover:text-emerald-700 transition-colors" href="mailto:josphatwangui51@gmail.com">Contact Support</a>
              </div>
            </div>
          </main>
      </div>
    </div>
  );
}