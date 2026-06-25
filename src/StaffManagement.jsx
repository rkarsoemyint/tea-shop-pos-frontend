import { useState, useEffect } from 'react';
import axios from 'axios';

// Backend API URL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function StaffManagement() {
  const [staffName, setStaffName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("waiter");
  const [staffs, setStaffs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchStaffs = async () => {
    try {
      const res = await axios.get(`${API_URL}/staffs`);
      setStaffs(res.data);
    } catch (err) {
      console.error("Staffs ဆွဲမရပါ သို့မဟုတ် API မရှိသေးပါ");
    }
  };

  useEffect(() => {
    fetchStaffs();
    const interval = setInterval(fetchStaffs, 5000); 
    return () => clearInterval(interval); 
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    if (!staffName || !username || !password) return;

    setLoading(true);
    try {
      await axios.post(`${API_URL}/staffs`, {
        staffName,
        username: username.toLowerCase().trim(),
        password, 
        role
      });

      setStaffName(""); 
      setUsername(""); 
      setPassword("");
      setRole("waiter");
      
      fetchStaffs(); 
      alert("✅ ဝန်ထမ်းအကောင့်အသစ် ဖွင့်ပေးပြီးပါပြီ");
    } catch (err) { 
      alert("❌ အကောင့်ဆောက်ရာတွင် အမှားအယွင်းရှိပါသည်: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStaff = async (id) => {
    if (window.confirm("ဒီအကောင့်ကို ဖျက်မှာ သေချာပါသလား?")) {
      try {
        await axios.delete(`${API_URL}/staffs/${id}`);
        fetchStaffs();
        alert("✅ ဖျက်သိမ်းပြီးပါပြီ");
      } catch (err) {
        alert("❌ ဖျက်မရပါ - " + err.message);
      }
    }
  };

  return (
    <div className="p-4 sm:p-8 bg-slate-50 min-h-screen font-sans">
      <div className="max-w-5xl mx-auto">
      
        <h2 className="text-xl sm:text-3xl font-black mb-6 sm:mb-8 text-slate-800 tracking-tight leading-tight">
          👥 STAFF MANAGEMENT
        </h2>
        
        <form 
          onSubmit={handleCreateStaff} 
          className="bg-white p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] shadow-sm mb-6 sm:mb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-end border border-slate-100"
        >
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-400 ml-1">ဝန်ထမ်းအမည်</label>
            <input type="text" value={staffName} onChange={(e) => setStaffName(e.target.value)} className="w-full bg-slate-50 border-none p-3.5 sm:p-4 rounded-xl sm:rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-sm text-slate-700" placeholder="မောင်မောင်" required />
          </div>
          
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-400 ml-1">Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full bg-slate-50 border-none p-3.5 sm:p-4 rounded-xl sm:rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-sm text-slate-700" placeholder="waiter123" required />
          </div>
          
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-400 ml-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-50 border-none p-3.5 sm:p-4 rounded-xl sm:rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-sm text-slate-700" placeholder="••••" required />
          </div>
          
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase text-slate-400 ml-1">ရာထူး (Role)</label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-slate-50 border-none p-3.5 sm:p-4 rounded-xl sm:rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold transition-all text-sm text-slate-700">
              <option value="waiter">🏃‍♂️ Waiter</option>
              <option value="kitchen">🍳 Kitchen</option>
              <option value="admin">💳 Admin / Counter</option>
            </select>
          </div>
          
          <button 
            disabled={loading} 
            className="sm:col-span-2 lg:col-span-4 bg-slate-800 text-white p-3.5 sm:p-4 rounded-xl sm:rounded-2xl font-black text-sm sm:text-base hover:bg-slate-700 shadow-lg active:scale-[0.99] transition-all mt-2"
          >
            {loading ? "PROCESSING..." : "ဝန်ထမ်းအသစ် ထည့်သွင်းမည်"}
          </button>
        </form>

        <div className="bg-white rounded-[1.5rem] sm:rounded-[2rem] shadow-sm overflow-hidden border border-slate-100">
          <div className="hidden md:block">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  <th className="p-6">အမည်</th>
                  <th className="p-6">Username</th>
                  <th className="p-6">တာဝန် (Role)</th>
                  <th className="p-6 text-right">လုပ်ဆောင်ချက်</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {staffs.map(s => (
                  <tr key={s._id} className="hover:bg-slate-50/50 transition-all">
                    <td className="p-6 font-bold text-slate-700">{s.staffName}</td>
                    <td className="p-6 text-slate-500 font-medium">{s.username}</td>
                    <td className="p-6">
                      <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        s.role === 'admin' ? 'bg-purple-100 text-purple-600' : 
                        s.role === 'kitchen' ? 'bg-orange-100 text-orange-600' : 
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {s.role}
                      </span>
                    </td>
                    <td className="p-6 text-right">
                      <button 
                        onClick={() => handleDeleteStaff(s._id)} 
                        className="text-rose-500 hover:bg-rose-50 px-4 py-2 rounded-xl text-xs font-black transition-all"
                      >
                        ဖျက်မည်
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="block md:hidden p-4 space-y-4 divide-y divide-slate-100">
            <div className="font-black text-xs text-slate-400 uppercase tracking-wider pb-1">ဝန်ထမ်းများ စာရင်း ({staffs.length} ဦး)</div>
            {staffs.map((s, idx) => (
              <div key={s._id} className={`flex justify-between items-center ${idx !== 0 ? 'pt-4' : ''}`}>
                <div className="space-y-1.5 pr-2">
                  <div className="font-bold text-slate-800 text-sm break-words">{s.staffName}</div>
                  <div className="flex gap-2 items-center">
                    <span className="text-slate-400 font-medium text-xs">@{s.username}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wide ${
                      s.role === 'admin' ? 'bg-purple-100 text-purple-600' : 
                      s.role === 'kitchen' ? 'bg-orange-100 text-orange-600' : 
                      'bg-blue-100 text-blue-600'
                    }`}>
                      {s.role}
                    </span>
                  </div>
                </div>
                
                <div className="whitespace-nowrap">
                  <button 
                    onClick={() => handleDeleteStaff(s._id)} 
                    className="text-rose-500 bg-rose-50 active:bg-rose-100 px-3 py-1.5 rounded-lg text-xs font-black transition-all"
                  >
                    ဖျက်မည်
                  </button>
                </div>
              </div>
            ))}
          </div>

          {staffs.length === 0 && <p className="p-10 text-center font-bold text-slate-300 text-sm">ဝန်ထမ်းစာရင်း မရှိသေးပါ</p>}
        </div>
      </div>
    </div>
  );
}

export default StaffManagement;