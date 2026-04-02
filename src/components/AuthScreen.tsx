import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, User, Phone, Eye, EyeOff, Loader2 } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, set, get } from 'firebase/database';

export default function AuthScreen({ onLogin }: { onLogin: () => void; key?: string }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const userRef = ref(db, 'users/' + user.uid);
        const snapshot = await get(userRef);
        
        let dbName = "User", dbPhone = "", premiumExpiry = null;
        if(snapshot.exists()) {
            let data = snapshot.val();
            dbName = data.name || "User"; 
            dbPhone = data.phone || ""; 
            premiumExpiry = data.premiumExpiry || null; 
        }
        
        localStorage.setItem('moviePlayUser', JSON.stringify({ 
            name: dbName, email: email, phone: dbPhone, uid: user.uid, premiumExpiry: premiumExpiry
        }));
        onLogin();
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        const userRef = ref(db, 'users/' + user.uid);
        await set(userRef, {
            name, email, phone, uid: user.uid,
            deviceLimit: 1, premiumExpiry: null, devices: {}, sessionToken: "session_" + Date.now(), createdAt: Date.now()
        });
        localStorage.setItem('moviePlayUser', JSON.stringify({ 
            name, email, phone, uid: user.uid, premiumExpiry: null
        }));
        onLogin();
      }
    } catch (err: any) {
      let msg = err.message;
      if(msg.includes('email-already-in-use')) msg = "This email is already registered.";
      else if(msg.includes('invalid-credential') || msg.includes('wrong-password')) msg = "Incorrect Email or Password!";
      else if(msg.includes('weak-password')) msg = "Password must be at least 6 characters.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    const randomNum = Math.floor(Math.random() * 10000);
    const guestUid = 'guest_' + Date.now();
    localStorage.setItem('moviePlayUser', JSON.stringify({ 
        name: 'Guest User', email: `guest${randomNum}@movieplay.com`, phone: '', uid: guestUid, premiumExpiry: null
    }));
    onLogin();
  };

  return (
    <div className="fixed inset-0 bg-[url('https://image.tmdb.org/t/p/original/nvK6gYa4diCnQkDVN42uoYXPrdT.jpg')] bg-cover bg-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl w-full max-w-md border border-white/10 shadow-2xl"
        >
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center text-4xl font-black shadow-[0_0_20px_rgba(229,9,20,0.5)]">
              M
            </div>
          </div>

          <h2 className="text-2xl font-bold text-center mb-6">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-xl mb-4 text-center">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {!isLogin && (
              <>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all" required />
                </div>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Mobile Number" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all" required />
                </div>
              </>
            )}
            
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all" required />
            </div>
            
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-12 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all" required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {isLogin && (
              <div className="text-right">
                <button type="button" className="text-sm text-slate-400 hover:text-red-500 transition-colors">Forgot Password?</button>
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-[0_0_15px_rgba(229,9,20,0.3)] flex justify-center items-center gap-2 disabled:opacity-50 disabled:hover:scale-100">
              {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'Login' : 'Sign Up')}
            </button>

            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-slate-500 text-sm">OR</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            <button type="button" onClick={handleGuestLogin} className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center gap-2">
              <User size={20} /> Continue as Guest
            </button>
          </form>

          <p className="text-center mt-6 text-slate-400 text-sm">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-red-500 font-semibold hover:underline">
              {isLogin ? 'Sign Up' : 'Login'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
