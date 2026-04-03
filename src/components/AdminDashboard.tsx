import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search, 
  Filter, 
  User, 
  Hash, 
  Smartphone, 
  Banknote,
  AlertTriangle,
  RefreshCcw,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { db } from '../firebase';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  updateDoc, 
  orderBy,
  where,
  getDoc,
  setDoc
} from 'firebase/firestore';
import { Transaction, TransactionStatus } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AdminDashboardProps {
  onClose: () => void;
  isFullPage?: boolean;
}

export default function AdminDashboard({ onClose, isFullPage = false }: AdminDashboardProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<TransactionStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'transactions'),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      setTransactions(txs);
      setLoading(false);
    }, (error) => {
      console.error("Admin Dashboard Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleApprove = async (tx: Transaction) => {
    try {
      // 1. Update transaction status
      await updateDoc(doc(db, 'transactions', tx.id), {
        status: 'approved'
      });

      // 2. Update user role and pro status
      const userRef = doc(db, 'users', tx.userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        await updateDoc(userRef, {
          isPro: true,
          role: 'pro'
        });
      } else {
        await setDoc(userRef, {
          isPro: true,
          role: 'pro',
          userName: tx.userEmail.split('@')[0]
        });
      }
    } catch (error) {
      console.error("Approval Error:", error);
    }
  };

  const handleReject = async (tx: Transaction, reason: string = "Invalid transaction") => {
    try {
      await updateDoc(doc(db, 'transactions', tx.id), {
        status: 'rejected',
        rejectionReason: reason
      });
    } catch (error) {
      console.error("Rejection Error:", error);
    }
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesFilter = filter === 'all' || tx.status === filter;
    const matchesSearch = 
      tx.trxId.toLowerCase().includes(search.toLowerCase()) ||
      tx.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      tx.senderNumber.includes(search);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className={cn(
      isFullPage ? "flex-1 flex flex-col h-full" : "fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl"
    )}>
      <motion.div
        initial={{ opacity: 0, scale: isFullPage ? 1 : 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "w-full glass border border-white/10 overflow-hidden flex flex-col",
          isFullPage ? "h-full rounded-2xl" : "max-w-5xl h-[85vh] rounded-3xl shadow-[0_0_100px_rgba(0,0,0,0.5)]"
        )}
      >
        {/* Header */}
        <div className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-sans font-bold text-white uppercase tracking-tight">Admin Control Terminal</h2>
              <p className="text-[10px] font-mono text-white/60 uppercase tracking-widest">Transaction Verification Protocol v4.2</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white/5 rounded-xl transition-all text-white/40 hover:text-white border border-transparent hover:border-white/10">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-white/10 glass flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
            <input 
              type="text"
              placeholder="Search TrxID, Email, or Number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500/50 transition-all font-mono"
            />
          </div>
          
          <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
            {(['all', 'pending', 'verifying', 'approved', 'rejected'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-[10px] font-sans font-bold uppercase tracking-widest transition-all",
                  filter === s ? "bg-white text-black" : "text-white/60 hover:text-white hover:bg-white/10"
                )}
              >
                {s}
              </button>
            ))}
          </div>

          <button className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-white transition-all">
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full" />
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-white/20 space-y-4">
              <AlertTriangle className="w-16 h-16" />
              <p className="font-sans uppercase tracking-widest text-sm">No transactions found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              <AnimatePresence mode="popLayout">
                {filteredTransactions.map((tx) => (
                  <motion.div
                    key={tx.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={cn(
                      "p-5 rounded-2xl border bg-white/10 backdrop-blur-md flex items-center justify-between gap-6 group transition-all hover:bg-white/20",
                      tx.suspicious ? "border-rose-500/50" : "border-white/10"
                    )}
                  >
                    <div className="flex items-center gap-5 flex-1">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shadow-lg",
                        tx.status === 'approved' ? "bg-emerald-500/20 text-emerald-500" :
                        tx.status === 'rejected' ? "bg-rose-500/20 text-rose-500" :
                        "bg-amber-500/20 text-amber-500"
                      )}>
                        {tx.status === 'approved' ? <CheckCircle2 className="w-6 h-6" /> :
                         tx.status === 'rejected' ? <XCircle className="w-6 h-6" /> :
                         <Clock className="w-6 h-6 animate-pulse" />}
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-2 flex-1">
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest flex items-center gap-1.5">
                            <User className="w-3 h-3" /> User
                          </p>
                          <p className="text-xs font-bold text-white truncate max-w-[150px]">{tx.userEmail}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest flex items-center gap-1.5">
                            <Hash className="w-3 h-3" /> TrxID
                          </p>
                          <p className="text-xs font-mono font-bold text-blue-400 uppercase">{tx.trxId}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest flex items-center gap-1.5">
                            <Smartphone className="w-3 h-3" /> Sender
                          </p>
                          <p className="text-xs font-mono font-bold text-white">{tx.senderNumber}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest flex items-center gap-1.5">
                            <Banknote className="w-3 h-3" /> Amount
                          </p>
                          <p className={cn(
                            "text-xs font-bold",
                            tx.amount === 199 ? "text-emerald-400" : "text-rose-400"
                          )}>{tx.amount} BDT</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {tx.status === 'pending' || tx.status === 'verifying' ? (
                        <>
                          <button
                            onClick={() => handleReject(tx)}
                            className="px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-[10px] font-sans font-bold uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleApprove(tx)}
                            className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-sans font-bold uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all shadow-lg shadow-emerald-500/10"
                          >
                            Approve
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-2 text-[10px] font-sans font-bold uppercase tracking-widest text-white/50">
                          {tx.status}
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-black/60 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-white/20 uppercase tracking-widest">
          <div className="flex items-center gap-4">
            <span>Total: {transactions.length}</span>
            <span>Pending: {transactions.filter(t => t.status === 'pending').length}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            System Synchronized
          </div>
        </div>
      </motion.div>
    </div>
  );
}
