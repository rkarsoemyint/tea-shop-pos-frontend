import { useState, useEffect } from 'react';
import axios from 'axios';

// Backend API URL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function MenuAdmin() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]); 
  const [newCat, setNewCat] = useState(""); 
  const [newItem, setNewItem] = useState({ name: "", price: "", category: "" });
  const [loading, setLoading] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/categories`);
      setCategories(res.data);
      if (res.data.length > 0 && !newItem.category) {
        setNewItem(prev => ({ ...prev, category: res.data[0].name }));
      }
    } catch (err) { console.error("Category ဆွဲမရပါ"); }
  };

  const fetchMenuItems = async () => {
    try {
      const res = await axios.get(`${API_URL}/menu`);
      setMenuItems(res.data);
    } catch (err) { console.error("Menu ဆွဲမရပါ"); }
  };

  useEffect(() => {
    fetchCategories();
    fetchMenuItems();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    try {
      await axios.post(`${API_URL}/categories`, { name: newCat.trim() });
      setNewCat("");
      fetchCategories(); 
    } catch (err) { alert("Category ထည့်မရပါ"); }
  };

  const deleteCategory = async (id) => {
    if (window.confirm("ဤ Category ကို ဖျက်မှာ သေချာပါသလား?")) {
      try {
        await axios.delete(`${API_URL}/categories/${id}`);
        fetchCategories();
      } catch (err) { alert("ဖျက်မရပါ"); }
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.name || !newItem.price || !newItem.category) return;
    setLoading(true);
    try {
      await axios.post(`${API_URL}/menu`, {
        ...newItem,
        price: Number(newItem.price)
      });
      setNewItem({ ...newItem, name: "", price: "" }); 
      fetchMenuItems(); 
    } catch (err) { alert("အမှားအယွင်းရှိပါသည်"); }
    setLoading(false);
  };

  const toggleAvailability = async (id, current) => {
    try {
      await axios.put(`${API_URL}/menu/${id}`, { available: !current });
      fetchMenuItems();
    } catch (err) { alert("အခြေအနေ ပြောင်းမရပါ"); }
  };

  const deleteItem = async (id) => {
    if (window.confirm("ဖျက်မှာ သေချာပါသလား?")) {
      try {
        await axios.delete(`${API_URL}/menu/${id}`);
        fetchMenuItems();
      } catch (err) { alert("ဖျက်မရပါ"); }
    }
  };

  return (
    <div className="p-4 sm:p-8 bg-slate-50 min-h-screen font-sans">
      <h2 className="text-xl sm:text-3xl font-black text-slate-800 mb-6 sm:mb-8 uppercase tracking-tighter italic leading-tight">
        Menu & Category Management
      </h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        <div className="space-y-6">
          
          <div className="bg-white p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100">
            <h3 className="font-black text-base sm:text-lg mb-4 text-purple-600">Categories (အမျိုးအစားများ)</h3>
            <form onSubmit={handleAddCategory} className="flex gap-2 mb-4">
              <input 
                type="text" 
                placeholder="အသစ်ထည့်ရန်..." 
                value={newCat} 
                onChange={e => setNewCat(e.target.value)}
                className="flex-1 p-3 bg-slate-50 rounded-xl border-none font-bold text-xs sm:text-sm outline-none focus:ring-2 focus:ring-purple-500 transition-all" 
              />
              <button className="bg-purple-600 text-white px-4 rounded-xl font-black text-sm hover:bg-purple-700 transition">+</button>
            </form>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {categories.map(c => (
                <div key={c._id} className="bg-slate-100 px-2.5 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-2">
                  <span>{c.name}</span>
                  <button onClick={() => deleteCategory(c._id)} className="text-rose-400 hover:text-rose-600 text-xs">×</button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 lg:sticky lg:top-24">
            <h3 className="font-black text-base sm:text-lg mb-4 sm:mb-6 text-blue-600">ဟင်းပွဲအသစ်ထည့်ရန်</h3>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1 ml-1">ဟင်းပွဲအမည်</label>
                <input 
                  type="text" 
                  placeholder="ဥပမာ - ကြက်သားကြော်" 
                  value={newItem.name} 
                  onChange={e => setNewItem({...newItem, name: e.target.value})}
                  className="w-full p-3.5 sm:p-4 bg-slate-50 rounded-xl sm:rounded-2xl border-none focus:ring-2 focus:ring-blue-500 font-bold text-sm text-slate-700 outline-none transition-all" 
                  required
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1 ml-1">ဈေးနှုန်း (Ks)</label>
                <input 
                  type="number" 
                  placeholder="ဥပမာ - ၅၀၀၀" 
                  value={newItem.price}
                  onChange={e => setNewItem({...newItem, price: e.target.value})}
                  className="w-full p-3.5 sm:p-4 bg-slate-50 rounded-xl sm:rounded-2xl border-none focus:ring-2 focus:ring-blue-500 font-bold text-sm text-slate-700 outline-none transition-all" 
                  required
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 mb-1 ml-1">အမျိုးအစား ရွေးရန်</label>
                <select 
                  value={newItem.category} 
                  onChange={e => setNewItem({...newItem, category: e.target.value})}
                  className="w-full p-3.5 sm:p-4 bg-slate-50 rounded-xl sm:rounded-2xl border-none focus:ring-2 focus:ring-blue-500 font-bold text-sm text-slate-700 outline-none transition-all"
                >
                  {categories.length === 0 && <option>Category အရင်ထည့်ပါ</option>}
                  {categories.map(c => (
                    <option key={c._id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              
              <button 
                disabled={loading || categories.length === 0} 
                className={`w-full py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-black text-sm transition shadow-lg ${
                  loading || categories.length === 0 ? 'bg-slate-200 text-slate-400' : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.99]'
                }`}
              >
                {loading ? "Adding..." : "CONFIRM ADD"}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-[1.5rem] sm:rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden h-fit">
          
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-800 text-white">
                <tr className="text-[10px] uppercase tracking-widest font-black">
                  <th className="p-5 sm:p-6">ဟင်းပွဲအမည်</th>
                  <th className="p-5 sm:p-6">အမျိုးအစား</th>
                  <th className="p-5 sm:p-6">ဈေးနှုန်း</th>
                  <th className="p-5 sm:p-6 text-center">အခြေအနေ</th>
                  <th className="p-5 sm:p-6 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {menuItems.map(item => (
                  <tr key={item._id} className="hover:bg-slate-50 transition font-bold text-slate-700 text-sm">
                    <td className="p-5 sm:p-6">{item.name}</td>
                    <td className="p-5 sm:p-6 text-xs">
                      <span className="bg-slate-100 px-3 py-1 rounded-full whitespace-nowrap">{item.category}</span>
                    </td>
                    <td className="p-5 sm:p-6 text-blue-600 font-black">{item.price.toLocaleString()} Ks</td>
                    <td className="p-5 sm:p-6 text-center">
                      <button 
                        onClick={() => toggleAvailability(item._id, item.available)}
                        className={`px-3 py-1 rounded-lg text-[10px] font-black whitespace-nowrap ${
                          item.available ? 'bg-green-100 text-green-600' : 'bg-rose-100 text-rose-600'
                        }`}
                      >
                        {item.available ? "ရနိုင်သည်" : "ကုန်သွားပြီ"}
                      </button>
                    </td>
                    <td className="p-5 sm:p-6 text-right">
                      <button onClick={() => deleteItem(item._id)} className="text-rose-400 hover:text-rose-600 p-2 transition active:scale-90">🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="block md:hidden p-4 space-y-4 divide-y divide-slate-100">
            <div className="font-black text-xs text-slate-400 uppercase tracking-wider pb-1">ဟင်းပွဲများ စာရင်း ({menuItems.length} မျိုး)</div>
            {menuItems.map((item, idx) => (
              <div key={item._id} className={`flex justify-between items-center ${idx !== 0 ? 'pt-4' : ''}`}>
                <div className="space-y-1.5 pr-2">
                  <div className="font-black text-slate-800 text-sm break-words">{item.name}</div>
                  <div className="flex gap-1.5 items-center">
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-[10px] font-black">{item.category}</span>
                    <span className="text-blue-600 font-black text-xs">{item.price.toLocaleString()} Ks</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 whitespace-nowrap">
                  <button 
                    onClick={() => toggleAvailability(item._id, item.available)}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-black tracking-wide ${
                      item.available ? 'bg-green-100 text-green-600' : 'bg-rose-100 text-rose-600'
                    }`}
                  >
                    {item.available ? "ရနိုင်သည်" : "ကုန်ပြီ"}
                  </button>
                  <button onClick={() => deleteItem(item._id)} className="text-sm p-1">🗑️</button>
                </div>
              </div>
            ))}
          </div>

          {menuItems.length === 0 && <p className="p-10 text-center font-bold text-slate-300 text-sm">Menu မှာ ဘာမှမရှိသေးပါ</p>}
        </div>
      </div>
    </div>
  );
}

export default MenuAdmin;