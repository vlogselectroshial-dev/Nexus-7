import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Crown, 
  Check, 
  Smartphone, 
  CreditCard, 
  ShieldCheck, 
  AlertCircle, 
  MessageSquare, 
  Send, 
  Copy, 
  CheckCircle2, 
  Clock, 
  Loader2,
  AlertTriangle,
  ChevronRight,
  Info,
  XCircle
} from 'lucide-react';
import { db, auth } from '../firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  onSnapshot, 
  doc, 
  getDoc,
  limit,
  orderBy,
  Timestamp,
  updateDoc
} from 'firebase/firestore';
import { Transaction, TransactionStatus } from '../types';
import { cn } from '../lib/utils';

interface SubscriptionModalProps {
  onConfirm: () => void;
  onClose: () => void;
}

export default function SubscriptionModal({ onConfirm, onClose }: SubscriptionModalProps) {
  const [step, setStep] = useState<'plan' | 'payment' | 'status'>('plan');
  const [trxId, setTrxId] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [amount, setAmount] = useState('199');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTransaction, setActiveTransaction] = useState<Transaction | null>(null);
  const [verificationStep, setVerificationStep] = useState(0);
  const verificationSteps = [
    "Establishing Secure Gateway...",
    "Decrypting bKash Payload...",
    "Cross-referencing Global Ledger...",
    "Validating TrxID Signature...",
    "Neural Verification Syncing...",
    "Finalizing Cognitive Upgrade..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeTransaction?.status === 'verifying' || activeTransaction?.status === 'pending') {
      interval = setInterval(() => {
        setVerificationStep(prev => (prev + 1) % verificationSteps.length);
      }, 2500);
    } else {
      setVerificationStep(0);
    }
    return () => clearInterval(interval);
  }, [activeTransaction?.status]);
  const [copied, setCopied] = useState(false);

  const bkashNumber = "01709138300";

  useEffect(() => {
    if (!auth.currentUser) return;

    // Check for existing pending/verifying transactions
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const tx = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Transaction;
        if (tx.status !== 'approved' && tx.status !== 'rejected') {
          setActiveTransaction(tx);
          setStep('status');
        } else if (tx.status === 'approved') {
          onConfirm();
        }
      }
    });

    return () => unsubscribe();
  }, [onConfirm]);

  const handleCopy = () => {
    navigator.clipboard.writeText(bkashNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const validateForm = async () => {
    if (!trxId.trim() || !senderNumber.trim() || !amount.trim()) {
      setError("All fields are required");
      return false;
    }
    if (amount !== '199') {
      setError("Amount must be exactly 199 BDT");
      return false;
    }
    if (senderNumber.length < 11) {
      setError("Invalid bKash number");
      return false;
    }

    // Anti-fraud: Check for duplicate TrxID
    const q = query(collection(db, 'transactions'), where('trxId', '==', trxId.toUpperCase()));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      setError("This Transaction ID has already been used");
      return false;
    }

    // Anti-fraud: Rate limiting (max 3 per hour)
    const oneHourAgo = Date.now() - 3600000;
    const rateQuery = query(
      collection(db, 'transactions'),
      where('userId', '==', auth.currentUser?.uid),
      where('timestamp', '>', oneHourAgo)
    );
    const rateSnapshot = await getDocs(rateQuery);
    if (rateSnapshot.size >= 3) {
      setError("Too many attempts. Please try again later.");
      return false;
    }

    return true;
  };

  const handlePaymentSubmit = async () => {
    if (!auth.currentUser) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const isValid = await validateForm();
      if (!isValid) {
        setIsSubmitting(false);
        return;
      }

      const txData: Omit<Transaction, 'id'> = {
        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email || 'anonymous',
        senderNumber,
        trxId: trxId.toUpperCase(),
        amount: 199,
        status: 'pending',
        timestamp: Date.now()
      };

      const docRef = await addDoc(collection(db, 'transactions'), txData);
      setActiveTransaction({ id: docRef.id, ...txData });
      setStep('status');

    } catch (err) {
      console.error("Payment Submission Error:", err);
      setError("Failed to submit transaction. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Separate effect for simulation of "Verifying"
  useEffect(() => {
    if (activeTransaction && activeTransaction.status === 'pending') {
      const timer = setTimeout(async () => {
        try {
          const txRef = doc(db, 'transactions', activeTransaction.id);
          await updateDoc(txRef, { status: 'verifying' });
        } catch (e) {
          console.error("Simulation Error:", e);
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [activeTransaction]);

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-zinc-950 border border-white/10 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]"
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
          <h2 className="text-xl font-display font-bold flex items-center gap-3 text-white uppercase tracking-tight">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Crown className="w-6 h-6 text-black" />
            </div>
            Nexus Pro
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-white/40">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {step === 'plan' && (
              <motion.div
                key="plan"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <div className="text-5xl font-display font-bold text-white">199<span className="text-sm text-white/40 font-normal ml-1">BDT/life</span></div>
                  <p className="text-xs text-white/40 uppercase tracking-widest font-mono">Neural Architecture Upgrade</p>
                </div>

                <div className="space-y-3 p-4 bg-white/5 rounded-2xl border border-white/5">
                  <FeatureItem text="Advanced 'Pro' Cognitive Core" />
                  <FeatureItem text="Unlimited High-Priority Processing" />
                  <FeatureItem text="Custom Neural Personalization" />
                  <FeatureItem text="Early Access to 2061 Features" />
                </div>

                <button
                  onClick={() => setStep('payment')}
                  className="w-full py-4 rounded-2xl bg-white text-black font-display font-bold uppercase tracking-widest transition-all hover:bg-blue-50 active:scale-95 shadow-xl"
                >
                  Initialize Upgrade
                </button>
              </motion.div>
            )}

            {step === 'payment' && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Instruction Card */}
                <div className="p-5 bg-gradient-to-br from-pink-600/20 to-purple-600/20 border border-pink-500/30 rounded-2xl space-y-4 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Smartphone className="w-16 h-16 rotate-12" />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-pink-600 flex items-center justify-center text-white font-display font-bold text-lg shadow-lg shadow-pink-600/20">b</div>
                      <div>
                        <h3 className="font-display font-bold text-pink-500 text-sm uppercase tracking-tight">bKash Manual Send</h3>
                        <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Personal Account</p>
                      </div>
                    </div>
                    <button 
                      onClick={handleCopy}
                      className={cn(
                        "p-2 rounded-lg transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest",
                        copied ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-white/5 text-white/40 hover:text-white border border-white/10"
                      )}
                    >
                      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-white/60">Send <span className="text-white font-bold">199 BDT</span> to:</p>
                    <p className="text-2xl font-display font-bold text-white tracking-tighter">{bkashNumber}</p>
                  </div>

                  <div className="flex items-start gap-2 p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                    <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] text-amber-500/80 leading-relaxed font-bold uppercase tracking-tight">
                      Important: Use your User ID <span className="text-white">({auth.currentUser?.email?.split('@')[0]})</span> in the reference field.
                    </p>
                  </div>
                </div>

                {/* Submission Form */}
                <div className="space-y-4">
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3 text-rose-500 text-xs"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {error}
                    </motion.div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] text-white/30 font-mono uppercase tracking-widest ml-1">Sender bKash Number</label>
                    <div className="relative">
                      <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                      <input
                        type="text"
                        value={senderNumber}
                        onChange={(e) => setSenderNumber(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:border-pink-500/50 transition-all font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] text-white/30 font-mono uppercase tracking-widest ml-1">Transaction ID (TrxID)</label>
                      <input
                        type="text"
                        value={trxId}
                        onChange={(e) => setTrxId(e.target.value)}
                        placeholder="e.g. 8N7X9K2L"
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-pink-500/50 transition-all uppercase font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] text-white/30 font-mono uppercase tracking-widest ml-1">Amount (BDT)</label>
                      <input
                        type="text"
                        value={amount}
                        readOnly
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white/40 font-mono cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <button
                  disabled={isSubmitting}
                  onClick={handlePaymentSubmit}
                  className="w-full py-4 rounded-2xl bg-gradient-to-tr from-pink-600 to-purple-600 text-white font-display font-bold uppercase tracking-widest transition-all hover:shadow-[0_0_20px_rgba(219,39,119,0.3)] active:scale-95 flex items-center justify-center gap-3"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Submit Transaction
                    </>
                  )}
                </button>
              </motion.div>
            )}

            {step === 'status' && activeTransaction && (
              <motion.div
                key="status"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8 text-center py-4"
              >
                <div className="relative mx-auto w-24 h-24">
                  <AnimatePresence mode="wait">
                    {activeTransaction.status === 'pending' || activeTransaction.status === 'verifying' ? (
                      <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0"
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                          className={cn(
                            "absolute inset-0 rounded-full border-2 border-t-transparent",
                            activeTransaction.status === 'pending' ? "border-amber-500" : "border-blue-500"
                          )}
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          {activeTransaction.status === 'pending' ? (
                            <Clock className="w-10 h-10 text-amber-500 animate-pulse" />
                          ) : (
                            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                          )}
                        </div>
                      </motion.div>
                    ) : activeTransaction.status === 'approved' ? (
                      <motion.div
                        key="approved"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <div className="w-24 h-24 rounded-full bg-emerald-500/20 flex items-center justify-center border-2 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                          <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="rejected"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <div className="w-24 h-24 rounded-full bg-rose-500/20 flex items-center justify-center border-2 border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.3)]">
                          <XCircle className="w-12 h-12 text-rose-500" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-display font-bold uppercase tracking-widest border",
                      activeTransaction.status === 'pending' ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                      activeTransaction.status === 'verifying' ? "bg-blue-500/10 text-blue-500 border-blue-500/20" :
                      activeTransaction.status === 'approved' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                      "bg-rose-500/10 text-rose-500 border-rose-500/20"
                    )}>
                      {activeTransaction.status}
                    </span>
                  </div>
                  
                  <h3 className="text-2xl font-display font-bold text-white uppercase tracking-tight">
                    {activeTransaction.status === 'pending' ? "Payment Received" :
                     activeTransaction.status === 'verifying' ? "Neural Verification" :
                     activeTransaction.status === 'approved' ? "Pro Activated" :
                     "Verification Failed"}
                  </h3>
                  
                  <div className="h-10 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      {(activeTransaction.status === 'pending' || activeTransaction.status === 'verifying') ? (
                        <motion.p
                          key={verificationStep}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="text-[10px] font-mono text-blue-400/80 uppercase tracking-[0.2em] font-bold"
                        >
                          {verificationSteps[verificationStep]}
                        </motion.p>
                      ) : (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-xs text-white/40 leading-relaxed max-w-[280px] mx-auto"
                        >
                          {activeTransaction.status === 'approved' ? "Welcome to the future. Your Nexus Pro subscription is now active." :
                           activeTransaction.rejectionReason || "We couldn't verify this transaction. Please check your details and try again."}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-left space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Transaction Details</p>
                    <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest">{activeTransaction.trxId}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-white/40">Sender:</span>
                      <span className="text-white font-mono">{activeTransaction.senderNumber}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-white/40">Amount:</span>
                      <span className="text-emerald-400 font-bold">{activeTransaction.amount} BDT</span>
                    </div>
                  </div>
                </div>

                {activeTransaction.status === 'approved' && (
                  <button
                    onClick={onConfirm}
                    className="w-full py-4 rounded-2xl bg-emerald-500 text-black font-display font-bold uppercase tracking-widest transition-all hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
                  >
                    Enter Pro Terminal
                  </button>
                )}

                {activeTransaction.status === 'rejected' && (
                  <button
                    onClick={() => setStep('payment')}
                    className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-display font-bold uppercase tracking-widest transition-all hover:bg-white/10"
                  >
                    Try Again
                  </button>
                )}

                {(activeTransaction.status === 'pending' || activeTransaction.status === 'verifying') && (
                  <div className="flex items-center justify-center gap-2 text-[10px] text-white/20 font-mono uppercase tracking-widest">
                    <Info className="w-3 h-3" />
                    Admin is reviewing your payment
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="p-4 bg-black/40 flex items-center justify-center gap-2 text-[10px] text-white/20 font-mono uppercase tracking-widest">
          <ShieldCheck className="w-3 h-3" />
          Secure Neural Transaction Protocol
        </div>
      </motion.div>
    </div>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-white/80">
      <div className="w-5 h-5 rounded-full bg-amber-500/10 flex items-center justify-center flex-shrink-0">
        <Check className="w-3 h-3 text-amber-500" />
      </div>
      {text}
    </div>
  );
}
