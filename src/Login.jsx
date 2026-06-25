import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_URL } from './config';

function Login({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fillDemoAccount = (user, pass) => {
    setUsername(user);
    setPassword(pass);
    setError(""); 
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (username.toLowerCase().trim() === 'admin' && password === 'admin123') {
      const adminUserData = {
        staffName: "Thant Zin Oo",
        username: "admin",
        role: "admin"
      };

      localStorage.setItem("user", JSON.stringify(adminUserData));
      setUser(adminUserData); 
      setLoading(false);
      navigate("/"); 
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/login`, {
        username: username.toLowerCase().trim(),
        password: password
      });

      const staffUserData = res.data.user; 
      
      localStorage.setItem("user", JSON.stringify(staffUserData));
      setUser(staffUserData);
      
      if (staffUserData.role === 'kitchen') {
        navigate("/kitchen");
      } else {
        navigate("/");
      }

    } catch (err) {
      setError(err.response?.data?.error || "Username သို့မဟုတ် Password မှားယွင်းနေပါသည်");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 font-sans p-4">
      <form 
        onSubmit={handleLogin} 
        className="bg-white p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] shadow-xl w-full sm:w-[450px] border border-slate-100 relative overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-2 bg-blue-600"></div>

        <h2 className="text-2xl sm:text-3xl font-black mb-1 sm:mb-2 text-center text-slate-800 tracking-tighter">LOGIN</h2>
        <p className="text-center text-[10px] sm:text-xs text-slate-400 font-bold mb-6 sm:mb-8 uppercase tracking-widest">စနစ်အတွင်းသို့ ဝင်ရောက်ရန်</p>
        
        {error && (
          <div className="bg-rose-50 text-rose-600 text-xs font-bold p-3.5 sm:p-4 rounded-xl mb-4 border border-rose-100 text-center animate-shake">
            ⚠️ {error}
          </div>
        )}
        
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1 ml-2">Username</label>
            <input 
              type="text" 
              placeholder="username" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              className="w-full p-3.5 sm:p-4 bg-slate-50 border-none rounded-xl sm:rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700 transition-all text-sm" 
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1 ml-2">Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="w-full p-3.5 sm:p-4 bg-slate-50 border-none rounded-xl sm:rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-700 transition-all text-sm" 
              required
            />
          </div>
        </div>

        <button 
          disabled={loading}
          className="w-full py-3.5 sm:py-4 mt-6 sm:mt-8 bg-blue-600 text-white rounded-xl sm:rounded-2xl font-black text-sm sm:text-base hover:bg-blue-700 active:scale-95 shadow-lg shadow-blue-100 transition-all"
        >
          {loading ? "VERIFYING..." : "LOGIN"}
        </button>

        {/* --- Quick Demo Section --- */}
        <div className="mt-6 pt-5 border-t border-dashed border-slate-200">
          <div className="text-center text-[10px] font-black text-slate-400 uppercase tracking-wider mb-3">
            ✨ Quick Demo Access
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {/* Admin Button */}
            <button
              type="button" 
              onClick={() => fillDemoAccount("admin", "admin123")}
              className="px-2 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-black text-[10px] rounded-xl transition-all uppercase tracking-tight flex flex-col items-center justify-center gap-0.5 shadow-sm active:scale-95"
            >
              <span>📊 ADMIN</span>
              <span className="text-[8px] text-slate-400 font-normal lowercase">(admin / admin123)</span>
            </button>

            {/* Waiter Button */}
            <button
              type="button"
              onClick={() => fillDemoAccount("waiter123", "123456")} 
              className="px-2 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-black text-[10px] rounded-xl transition-all uppercase tracking-tight flex flex-col items-center justify-center gap-0.5 shadow-sm active:scale-95"
            >
              <span>🏃‍♂️ WAITER</span>
              <span className="text-[8px] text-slate-400 font-normal lowercase">(waiter123 / 123456)</span>
            </button>

            {/* Kitchen Button (အသစ်ထည့်ထားသည်) */}
            <button
              type="button"
              onClick={() => fillDemoAccount("kitchen123", "123456")} 
              className="px-2 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-black text-[10px] rounded-xl transition-all uppercase tracking-tight flex flex-col items-center justify-center gap-0.5 shadow-sm active:scale-95"
            >
              <span>🍳 KITCHEN</span>
              <span className="text-[8px] text-slate-400 font-normal lowercase">(kitchen123 / 123456)</span>
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}

export default Login;