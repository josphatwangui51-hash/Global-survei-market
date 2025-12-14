import React, { useState } from 'react';
import { UserData, Withdrawal } from '../App';
import { ArrowLeft, Users, DollarSign, Activity, PieChart, CreditCard, Receipt, Copy, Ban, CheckCircle, Trash2, ShieldAlert, X, AlertTriangle, Clock, Check, RefreshCcw, Pencil, MapPin, ChevronDown } from 'lucide-react';
import ProfileForm from './ProfileForm';

interface AdminDashboardProps {
  users: UserData[];
  withdrawals: Withdrawal[];
  onBack: () => void;
  onManageUser: (action: 'toggle-status' | 'delete', username: string, reason?: string) => void;
  onUpdateUser: (username: string, data: Partial<UserData>) => void;
  onApproveWithdrawal: (id: number) => void;
}

export default function AdminDashboard({ users, withdrawals, onBack, onManageUser, onUpdateUser, onApproveWithdrawal }: AdminDashboardProps) {
  const [suspensionModal, setSuspensionModal] = useState<{isOpen: boolean, username: string}>({isOpen: false, username: ''});
  const [suspensionReason, setSuspensionReason] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'withdrawals'>('withdrawals');
  const [editingUser, setEditingUser] = useState<UserData | null>(null);

  const totalUsers = users.length;
  const totalEarnings = users.reduce(
    (sum, u) => sum + (u.stats?.earnings || 0),
    0
  );
  
  const activeUsers = users.filter(u => (u.stats?.surveysCompleted || 0) > 0).length;
  
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');
  const pastWithdrawals = withdrawals.filter(w => w.status !== 'pending');

  const getPaymentDetails = (user: UserData) => {
    if (!user.profile?.paymentMethod) return <span className="text-slate-400 italic text-xs">Profile incomplete</span>;
    
    switch (user.profile.paymentMethod) {
        case 'mpesa': 
            return (
                <div className="flex flex-col">
                    <span className="font-bold text-emerald-700 text-xs uppercase">M-Pesa</span>
                    <span className="font-mono text-xs">{user.profile.mpesaNumber}</span>
                </div>
            );
        case 'airtel': 
            return (
                <div className="flex flex-col">
                    <span className="font-bold text-red-600 text-xs uppercase">Airtel</span>
                    <span className="font-mono text-xs">{user.profile.airtelNumber}</span>
                </div>
            );
        case 'paypal': 
            return (
                <div className="flex flex-col">
                    <span className="font-bold text-blue-600 text-xs uppercase">PayPal</span>
                    <span className="text-xs truncate max-w-[120px]" title={user.profile.paypalEmail}>{user.profile.paypalEmail}</span>
                </div>
            );
        case 'bank': 
            return (
                <div className="flex flex-col">
                    <span className="font-bold text-slate-700 text-xs uppercase">{user.profile.bankName}</span>
                    <span className="font-mono text-xs truncate max-w-[120px]" title={user.profile.bankAccountNumber}>{user.profile.bankAccountNumber}</span>
                </div>
            );
        default: 
            return <span className="text-xs">{user.profile.paymentMethod}</span>;
    }
  };

  const handleToggleStatusClick = (user: UserData) => {
    if (user.isDisabled) {
        // Enable account - no reason needed
        onManageUser('toggle-status', user.username);
    } else {
        // Suspend account - open modal
        setSuspensionReason('Violation of Terms');
        setSuspensionModal({ isOpen: true, username: user.username });
    }
  };

  const handleViewLocation = (user: UserData) => {
    if (user.lastKnownLocation) {
        window.open(`https://www.google.com/maps?q=${user.lastKnownLocation.lat},${user.lastKnownLocation.lng}`, '_blank');
    } else if (user.profile?.city || user.profile?.country) {
         const query = [user.profile?.city, user.profile?.country].filter(Boolean).join(',');
         window.open(`https://www.google.com/maps?q=${encodeURIComponent(query)}`, '_blank');
    } else {
        alert("No location data available for this user.");
    }
  };

  const confirmSuspension = (e: React.FormEvent) => {
      e.preventDefault();
      onManageUser('toggle-status', suspensionModal.username, suspensionReason);
      setSuspensionModal({ isOpen: false, username: '' });
  };

  if (editingUser) {
      return (
          <ProfileForm 
            onBack={() => setEditingUser(null)}
            initialData={editingUser}
            isAdminOverride={true}
            onUpdateUser={(data) => {
                onUpdateUser(editingUser.username, data);
            }}
          />
      );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 relative">
      <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="bg-emerald-500/20 p-2 rounded-lg">
                <PieChart size={24} className="text-emerald-400" />
             </div>
             <div>
                <h1 className="text-xl font-bold text-white leading-tight">Admin Portal</h1>
                <p className="text-xs text-slate-400">Global Online Survey Market</p>
             </div>
          </div>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors text-sm font-medium"
          >
            <ArrowLeft size={16} />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-4 bg-blue-50 rounded-full text-blue-600">
                <Users size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold text-slate-800">{totalUsers}</p>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-4 bg-emerald-50 rounded-full text-emerald-600">
                <DollarSign size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-sm font-medium">Total Payouts (KES)</p>
                <p className="text-3xl font-bold text-slate-800">{totalEarnings.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className="p-4 bg-purple-50 rounded-full text-purple-600">
                <Activity size={24} />
            </div>
            <div>
                <p className="text-slate-500 text-sm font-medium">Active Surveyors</p>
                <p className="text-3xl font-bold text-slate-800">{activeUsers}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-4 mb-6 border-b border-slate-200">
            <button 
                onClick={() => setActiveTab('withdrawals')}
                className={`pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'withdrawals' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <CreditCard size={16} />
                Withdrawals
                {pendingWithdrawals.length > 0 && (
                    <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{pendingWithdrawals.length}</span>
                )}
            </button>
            <button 
                onClick={() => setActiveTab('users')}
                className={`pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'users' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <Users size={16} />
                User Database
            </button>
        </div>

        {/* WITHDRAWALS TABLE */}
        {activeTab === 'withdrawals' && (
            <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-amber-50/50">
                        <h2 className="font-bold text-amber-800 text-lg flex items-center gap-2">
                            <Clock size={20} className="text-amber-600" /> Pending Requests
                        </h2>
                    </div>
                    {pendingWithdrawals.length === 0 ? (
                        <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                            <CheckCircle size={48} className="text-slate-300 mb-4" />
                            <p>No pending withdrawals.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4">User</th>
                                        <th className="px-6 py-4">Amount</th>
                                        <th className="px-6 py-4">Destination (M-Pesa)</th>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {pendingWithdrawals.map((w) => (
                                        <tr key={w.id} className="hover:bg-slate-50/50">
                                            <td className="px-6 py-4 font-bold text-slate-800">{w.username}</td>
                                            <td className="px-6 py-4 font-mono font-bold text-emerald-600">KES {w.amount.toLocaleString()}</td>
                                            <td className="px-6 py-4 font-mono text-slate-600">{w.mpesaCode}</td>
                                            <td className="px-6 py-4 text-slate-500">{w.date}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button 
                                                    onClick={() => onApproveWithdrawal(w.id)}
                                                    className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm flex items-center gap-2 ml-auto"
                                                >
                                                    <Check size={14} /> Approve
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden opacity-80 hover:opacity-100 transition-opacity">
                    <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h2 className="font-bold text-slate-700 text-lg flex items-center gap-2">
                            <RefreshCcw size={20} /> Transaction History
                        </h2>
                    </div>
                    {pastWithdrawals.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 text-sm">No past transactions.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-3">User</th>
                                        <th className="px-6 py-3">Amount</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {pastWithdrawals.slice(0, 10).map((w) => (
                                        <tr key={w.id}>
                                            <td className="px-6 py-3 text-slate-700">{w.username}</td>
                                            <td className="px-6 py-3 font-medium">KES {w.amount.toLocaleString()}</td>
                                            <td className="px-6 py-3">
                                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                                                    w.status === 'paid' ? 'bg-green-100 text-green-700' : 
                                                    w.status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                                }`}>
                                                    {w.status === 'paid' ? 'PAID' : w.status === 'approved' ? 'PROCESSING' : w.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 text-slate-400 text-xs">{w.date}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* USERS TABLE */}
        {activeTab === 'users' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                <h2 className="font-bold text-slate-800 text-lg">Registered Users Database</h2>
                <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{users.length} Records</span>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                    <tr>
                        <th className="px-6 py-4">User & Referral Code</th>
                        <th className="px-6 py-4">Payment History</th>
                        <th className="px-6 py-4">Withdrawal Info</th>
                        <th className="px-6 py-4">Earnings</th>
                        <th className="px-6 py-4">Performance</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                    {users.map((user, idx) => (
                        <tr key={idx} className={`transition-colors ${user.isDisabled ? 'bg-red-50 hover:bg-red-100' : 'hover:bg-slate-50/50'}`}>
                        <td className="px-6 py-4">
                            <div className="flex flex-col gap-0.5">
                                <span className="font-bold text-slate-800 text-base flex items-center gap-2 flex-wrap">
                                    {user.username}
                                    {user.username === 'admin' && <span className="text-[10px] bg-slate-800 text-white px-1.5 py-0.5 rounded align-middle">ADMIN</span>}
                                </span>
                                {user.isDisabled && (
                                    <div className="mt-1 inline-flex flex-col items-start gap-0.5 animate-in fade-in zoom-in duration-300">
                                        <span className="text-[10px] bg-red-100 text-red-700 border border-red-200 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold">
                                            <ShieldAlert size={10} /> SUSPENDED
                                        </span>
                                        {user.suspensionReason && (
                                            <span className="text-[10px] text-red-600 italic px-0.5 max-w-[180px] break-words leading-tight">
                                                Reason: {user.suspensionReason}
                                            </span>
                                        )}
                                    </div>
                                )}
                                {!user.isDisabled && (
                                    <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                        <Copy size={10} />
                                        Ref Code: <span className="font-mono text-slate-500">{user.username}</span>
                                    </span>
                                )}
                                {user.lastKnownLocation && (
                                    <span className="text-[10px] text-emerald-600 flex items-center gap-0.5 mt-0.5">
                                        <MapPin size={10} /> Location Tracked
                                    </span>
                                )}
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="space-y-2">
                                {/* Registration Fee */}
                                <div className="flex items-center justify-between gap-3 text-xs bg-slate-50 p-2 rounded border border-slate-100">
                                    <span className="text-slate-500 font-medium">REGISTRATION</span>
                                    <div className="text-right">
                                        <p className="font-mono font-bold text-slate-700">{user.mpesaCode || 'N/A'}</p>
                                        <p className="text-[10px] text-slate-400">KES 49</p>
                                    </div>
                                </div>

                                {/* Premium Upgrades History */}
                                {user.premiumTransactions && user.premiumTransactions.map((tx) => (
                                    <div key={tx.id} className="flex items-center justify-between gap-3 text-xs bg-amber-50 p-2 rounded border border-amber-100">
                                        <span className="text-amber-700 font-bold uppercase flex items-center gap-1">
                                            {tx.tierName}
                                        </span>
                                        <div className="text-right">
                                            <p className="font-mono font-bold text-amber-900">{tx.mpesaCode}</p>
                                            <p className="text-[10px] text-amber-600">KES {tx.amount}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-slate-100 p-2 rounded text-slate-600">
                                    <CreditCard size={16} />
                                </div>
                                {getPaymentDetails(user)}
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="font-medium text-slate-800">
                                KES {(user.stats?.earnings || 0).toLocaleString()}
                            </div>
                            <div className="text-xs text-slate-400">
                                {user.stats?.surveysCompleted || 0} Surveys
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                                <div className="flex flex-col w-20 gap-1">
                                    <div className="flex justify-between text-[10px] text-slate-500">
                                        <span>Score</span>
                                        <span>{user.stats?.performance || 0}%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                        <div 
                                            style={{width: `${user.stats?.performance || 0}%`}} 
                                            className={`h-full rounded-full ${
                                                (user.stats?.performance || 0) > 75 ? 'bg-emerald-500' : 
                                                (user.stats?.performance || 0) > 40 ? 'bg-amber-500' : 'bg-red-400'
                                            }`}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                            {user.username !== 'admin' && (
                                <div className="flex items-center justify-end gap-2">
                                     <button
                                        onClick={() => handleViewLocation(user)}
                                        title="View Location"
                                        className="p-2 rounded-lg bg-indigo-100 text-indigo-600 hover:bg-indigo-200 transition-colors"
                                    >
                                        <MapPin size={16} />
                                    </button>
                                     <button
                                        onClick={() => setEditingUser(user)}
                                        title="Edit User Details"
                                        className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                                    >
                                        <Pencil size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleToggleStatusClick(user)}
                                        title={user.isDisabled ? "Enable Account" : "Disable Account"}
                                        className={`p-2 rounded-lg transition-colors ${
                                            user.isDisabled 
                                            ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200' 
                                            : 'bg-amber-100 text-amber-600 hover:bg-amber-200'
                                        }`}
                                    >
                                        {user.isDisabled ? <CheckCircle size={16} /> : <Ban size={16} />}
                                    </button>
                                    <button
                                        onClick={() => onManageUser('delete', user.username)}
                                        title="Delete Account"
                                        className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            )}
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            {users.length === 0 && (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                    <Users size={48} className="text-slate-300 mb-4" />
                    <p>No registered users found in the database.</p>
                </div>
            )}
            </div>
        )}
      </main>

      {/* Suspension Modal */}
      {suspensionModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
             <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm animate-in zoom-in duration-200">
                 <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                     <h3 className="font-bold text-slate-800 flex items-center gap-2">
                         <AlertTriangle className="text-amber-500" size={20} />
                         Suspend User
                     </h3>
                     <button onClick={() => setSuspensionModal({isOpen: false, username: ''})} className="text-slate-400 hover:text-slate-600">
                         <X size={20} />
                     </button>
                 </div>
                 
                 <form onSubmit={confirmSuspension} className="p-5">
                     <p className="text-sm text-slate-600 mb-4">
                         You are about to suspend <strong>{suspensionModal.username}</strong>. They will not be able to login.
                     </p>
                     
                     <div className="mb-4">
                         <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Reason for Suspension</label>
                         <textarea
                            required
                            value={suspensionReason}
                            onChange={(e) => setSuspensionReason(e.target.value)}
                            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none text-sm min-h-[80px]"
                            placeholder="e.g., Violation of Terms, Fraudulent Activity..."
                         ></textarea>
                     </div>

                     <div className="flex gap-3">
                         <button 
                             type="button"
                             onClick={() => setSuspensionModal({isOpen: false, username: ''})}
                             className="flex-1 py-2.5 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50"
                         >
                             Cancel
                         </button>
                         <button 
                             type="submit"
                             className="flex-1 py-2.5 rounded-lg bg-red-600 text-white font-bold hover:bg-red-700 shadow-md shadow-red-100"
                         >
                             Confirm Suspension
                         </button>
                     </div>
                 </form>
             </div>
        </div>
      )}
    </div>
  );
}