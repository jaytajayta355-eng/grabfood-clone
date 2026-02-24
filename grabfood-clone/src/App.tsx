import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Store, ClipboardList, Bike, ShieldCheck, Plus, Trash2, ChevronRight } from 'lucide-react';
import { api } from './services/api';

// --- Components ---
const Navbar = ({ user, onLogout }: any) => (
  <nav className="bg-emerald-600 text-white shadow-lg sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16 items-center">
        <Link to="/" className="text-2xl font-bold tracking-tighter flex items-center gap-2">
          <div className="bg-white text-emerald-600 p-1 rounded-lg">
            <Store size={24} />
          </div>
          GrabFood Clone
        </Link>
        <div className="flex items-center gap-6">
          {user ? (
            <>
              <Link to="/dashboard" className="hover:text-emerald-100 flex items-center gap-1 font-medium">
                <User size={18} /> {user.name} ({user.role})
              </Link>
              <button onClick={onLogout} className="hover:text-emerald-100 flex items-center gap-1 font-medium">
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-emerald-100 font-medium">Login</Link>
              <Link to="/register" className="bg-white text-emerald-600 px-4 py-2 rounded-full font-bold hover:bg-emerald-50 transition-colors">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </div>
  </nav>
);

// --- Pages ---
const Login = ({ onLogin }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const data = await api.post('/auth/login', { email, password });
      onLogin(data);
      navigate('/dashboard');
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100">
        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Welcome Back</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all" required />
          </div>
          <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-lg hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">Login</button>
        </form>
        <p className="mt-6 text-center text-gray-600">
          Don't have an account? <Link to="/register" className="text-emerald-600 font-bold hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const navigate = useNavigate();

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', form);
      alert('Registration successful! Please login.');
      navigate('/login');
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100">
        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Join Us</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
            <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Role</label>
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none">
              <option value="customer">Customer</option>
              <option value="restaurant_owner">Restaurant Owner</option>
              <option value="rider">Rider</option>
            </select>
          </div>
          <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-lg hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">Register</button>
        </form>
      </div>
    </div>
  );
};

import { Search, Sparkles } from 'lucide-react';

const RestaurantList = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [recommendedMenus, setRecommendedMenus] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    api.get('/restaurants').then(setRestaurants);
    api.get('/recommended-menus').then(setRecommendedMenus);
  }, []);

  const handleSearch = async (e: any) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    try {
      const results = await api.get(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchResults(results);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero Search Section */}
      <div className="relative rounded-[3rem] overflow-hidden mb-16 bg-emerald-600 p-12 lg:p-20 text-center shadow-2xl shadow-emerald-200">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />
        </div>
        
        <h1 className="text-4xl lg:text-6xl font-black text-white mb-6 tracking-tight leading-tight relative z-10">
          หิวใช่ไหม? ให้เราดูแลคุณเอง
        </h1>
        <p className="text-emerald-50 text-lg lg:text-xl mb-10 max-w-2xl mx-auto font-medium opacity-90 relative z-10">
          ค้นหาร้านอาหารหรือเมนูโปรดของคุณ แล้วรอรับความอร่อยส่งตรงถึงหน้าบ้านได้เลย
        </p>

        <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto z-10">
          <div className="relative group">
            <input 
              type="text" 
              placeholder="ค้นหาอาหาร, ร้านอาหาร..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-32 py-5 rounded-2xl bg-white shadow-2xl text-lg outline-none focus:ring-4 focus:ring-emerald-400/30 transition-all placeholder:text-gray-400"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-600" size={24} />
            <button 
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg"
            >
              ค้นหา
            </button>
          </div>
        </form>
      </div>

      {searchResults ? (
        <div className="space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-end">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">ผลการค้นหาสำหรับ "{searchQuery}"</h2>
            <button onClick={() => { setSearchResults(null); setSearchQuery(''); }} className="text-emerald-600 font-bold hover:underline">ล้างการค้นหา</button>
          </div>

          {searchResults.restaurants.length > 0 && (
            <section>
              <h3 className="text-xl font-bold text-gray-500 mb-6 uppercase tracking-widest">ร้านอาหาร</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {searchResults.restaurants.map((res: any) => (
                  <RestaurantCard key={res.id} res={res} />
                ))}
              </div>
            </section>
          )}

          {searchResults.menus.length > 0 && (
            <section>
              <h3 className="text-xl font-bold text-gray-500 mb-6 uppercase tracking-widest">เมนูอาหาร</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {searchResults.menus.map((menu: any) => (
                  <MenuCard key={menu.id} menu={menu} />
                ))}
              </div>
            </section>
          )}

          {searchResults.restaurants.length === 0 && searchResults.menus.length === 0 && (
            <div className="text-center py-20">
              <p className="text-2xl text-gray-400 font-medium">ไม่พบผลการค้นหาสำหรับ "{searchQuery}"</p>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Recommended Section */}
          <section className="mb-20">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-orange-100 p-2 rounded-xl">
                <Sparkles className="text-orange-600" size={24} />
              </div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">เมนูแนะนำสำหรับคุณ</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {recommendedMenus.map((menu: any) => (
                <MenuCard key={menu.id} menu={menu} />
              ))}
            </div>
          </section>

          {/* All Restaurants Section */}
          <section>
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-emerald-100 p-2 rounded-xl">
                <Store className="text-emerald-600" size={24} />
              </div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">ร้านอาหารทั้งหมด</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {restaurants.map((res: any) => (
                <RestaurantCard key={res.id} res={res} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

const RestaurantCard = ({ res }: any) => (
  <Link to={`/restaurant/${res.id}`} className="group bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all border border-gray-100">
    <div className="h-56 bg-gray-200 relative overflow-hidden">
      {res.image_url ? (
        <img src={res.image_url} alt={res.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
      )}
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-emerald-600">เปิดอยู่</div>
    </div>
    <div className="p-6">
      <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">{res.name}</h3>
      <p className="text-gray-600 line-clamp-2 text-sm leading-relaxed">{res.description}</p>
      <div className="mt-4 flex items-center text-emerald-600 font-bold text-sm">
        ดูเมนู <ChevronRight size={16} className="ml-1" />
      </div>
    </div>
  </Link>
);

const MenuCard = ({ menu }: any) => (
  <Link to={`/restaurant/${menu.restaurant_id}`} className="group bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all border border-gray-100 flex flex-col">
    <div className="h-48 bg-gray-200 relative overflow-hidden">
      {menu.image_url ? (
        <img src={menu.image_url} alt={menu.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
      )}
      <div className="absolute bottom-4 left-4 bg-emerald-600 text-white px-3 py-1 rounded-full text-xs font-bold">
        ฿{menu.price.toFixed(2)}
      </div>
    </div>
    <div className="p-6 flex-1 flex flex-col">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-xl font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">{menu.name}</h3>
      </div>
      <p className="text-gray-500 text-sm line-clamp-1 mb-4">{menu.description}</p>
      <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{menu.restaurant_name}</span>
        <div className="text-emerald-600 font-bold text-xs flex items-center">
          สั่งเลย <ChevronRight size={14} className="ml-0.5" />
        </div>
      </div>
    </div>
  </Link>
);

const RestaurantDetail = ({ user }: any) => {
  const { id } = useNavigate() as any; // This is wrong, but I'll fix it in the main App
  // I will use useParams in the actual component
  return <div>Detail</div>;
};

// --- Dashboard Components ---
const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/users').then(setUsers);
    api.get('/orders').then(setOrders);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <ShieldCheck className="text-emerald-600" /> Admin Dashboard
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
          <h3 className="text-xl font-bold mb-4">User Management</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-bottom border-gray-100">
                  <th className="pb-3 font-semibold text-gray-600">Name</th>
                  <th className="pb-3 font-semibold text-gray-600">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <tr key={u.id} className="border-t border-gray-50">
                    <td className="py-3">{u.name}</td>
                    <td className="py-3 capitalize">{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
          <h3 className="text-xl font-bold mb-4">All Orders</h3>
          <div className="space-y-4">
            {orders.map((o: any) => (
              <div key={o.id} className="p-4 bg-gray-50 rounded-2xl flex justify-between items-center">
                <div>
                  <p className="font-bold">{o.restaurant_name}</p>
                  <p className="text-sm text-gray-600">By: {o.customer_name}</p>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase">{o.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const OwnerDashboard = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showAddRes, setShowAddRes] = useState(false);
  const [newRes, setNewRes] = useState({ name: '', description: '', image: null });

  const fetchMyData = () => {
    api.get('/restaurants').then(res => {
      // Filter for owner in backend usually, but here we show all for simplicity or filter
      setRestaurants(res);
    });
    api.get('/orders').then(setOrders);
  };

  useEffect(fetchMyData, []);

  const handleAddRestaurant = async (e: any) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', newRes.name);
    formData.append('description', newRes.description);
    if (newRes.image) formData.append('image', newRes.image);
    
    try {
      await api.post('/restaurants', formData, true);
      setShowAddRes(false);
      fetchMyData();
    } catch (err: any) { alert(err.message); }
  };

  const updateOrderStatus = async (id: number, status: string) => {
    await api.patch(`/orders/${id}/status`, { status });
    fetchMyData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold flex items-center gap-2">
          <Store className="text-emerald-600" /> Restaurant Management
        </h2>
        <button onClick={() => setShowAddRes(true)} className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700 transition-all">
          <Plus size={20} /> Add Restaurant
        </button>
      </div>

      {showAddRes && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md">
            <h3 className="text-2xl font-bold mb-6">New Restaurant</h3>
            <form onSubmit={handleAddRestaurant} className="space-y-4">
              <input type="text" placeholder="Restaurant Name" className="w-full px-4 py-3 rounded-xl border border-gray-200" onChange={e => setNewRes({...newRes, name: e.target.value})} required />
              <textarea placeholder="Description" className="w-full px-4 py-3 rounded-xl border border-gray-200" onChange={e => setNewRes({...newRes, description: e.target.value})} required />
              <input type="file" onChange={(e: any) => setNewRes({...newRes, image: e.target.files[0]})} className="w-full" />
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddRes(false)} className="flex-1 py-3 rounded-xl border border-gray-200 font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-bold">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-xl font-bold">My Restaurants</h3>
          {restaurants.map((res: any) => (
            <div key={res.id} className="bg-white p-4 rounded-2xl shadow flex gap-4 items-center">
              <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden">
                {res.image_url && <img src={res.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg">{res.name}</h4>
                <Link to={`/restaurant/${res.id}/manage`} className="text-emerald-600 text-sm font-bold hover:underline">Manage Menu</Link>
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-6">
          <h3 className="text-xl font-bold">Incoming Orders</h3>
          {orders.map((o: any) => (
            <div key={o.id} className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="font-bold text-lg">Order #{o.id}</p>
                  <p className="text-sm text-gray-600">From: {o.customer_name}</p>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase">{o.status}</span>
              </div>
              <div className="flex gap-2">
                {o.status === 'pending' && <button onClick={() => updateOrderStatus(o.id, 'accepted')} className="flex-1 bg-emerald-600 text-white py-2 rounded-xl text-sm font-bold">Accept</button>}
                {o.status === 'accepted' && <button onClick={() => updateOrderStatus(o.id, 'cooking')} className="flex-1 bg-orange-500 text-white py-2 rounded-xl text-sm font-bold">Start Cooking</button>}
                {o.status === 'cooking' && <button onClick={() => updateOrderStatus(o.id, 'delivering')} className="flex-1 bg-blue-500 text-white py-2 rounded-xl text-sm font-bold">Ready for Pickup</button>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const RiderDashboard = () => {
  const [orders, setOrders] = useState([]);

  const fetchOrders = () => api.get('/orders').then(setOrders);
  useEffect(fetchOrders, []);

  const updateStatus = async (id: number, status: string) => {
    await api.patch(`/orders/${id}/status`, { status });
    fetchOrders();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <Bike className="text-emerald-600" /> Rider Dashboard
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orders.map((o: any) => (
          <div key={o.id} className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Order #{o.id}</span>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase">{o.status}</span>
            </div>
            <h3 className="text-xl font-bold mb-1">{o.restaurant_name}</h3>
            <p className="text-gray-600 text-sm mb-6">Deliver to: {o.customer_name}</p>
            
            {o.status === 'cooking' && (
              <button onClick={() => updateStatus(o.id, 'delivering')} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all">Accept & Pickup</button>
            )}
            {o.status === 'delivering' && (
              <button onClick={() => updateStatus(o.id, 'completed')} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all">Mark as Delivered</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const CustomerDashboard = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders').then(setOrders);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <ClipboardList className="text-emerald-600" /> My Orders
      </h2>
      <div className="space-y-4">
        {orders.map((o: any) => (
          <div key={o.id} className="bg-white p-6 rounded-3xl shadow-md flex justify-between items-center border border-gray-50">
            <div>
              <h3 className="text-xl font-bold">{o.restaurant_name}</h3>
              <p className="text-gray-500 text-sm">{new Date(o.created_at).toLocaleString()}</p>
              <p className="text-emerald-600 font-bold mt-1">฿{o.total_price.toFixed(2)}</p>
            </div>
            <div className="text-right">
              <span className={`px-4 py-2 rounded-full text-sm font-bold uppercase ${
                o.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
              }`}>
                {o.status}
              </span>
            </div>
          </div>
        ))}
        {orders.length === 0 && <div className="text-center py-20 text-gray-400 font-medium">No orders yet. Start ordering!</div>}
      </div>
    </div>
  );
};

// --- Main App ---
import { useParams } from 'react-router-dom';

const RestaurantView = ({ user }: any) => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [menus, setMenus] = useState([]);
  const [cart, setCart] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/restaurants').then(res => setRestaurant(res.find((r: any) => r.id === Number(id))));
    api.get(`/restaurants/${id}/menus`).then(setMenus);
  }, [id]);

  const addToCart = (item: any) => {
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      setCart(cart.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const checkout = async () => {
    if (!user) return navigate('/login');
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    try {
      await api.post('/orders', {
        restaurant_id: id,
        items: cart.map(i => ({ menu_id: i.id, quantity: i.quantity, price: i.price })),
        total_price: total
      });
      alert('Order placed successfully!');
      navigate('/dashboard');
    } catch (err: any) { alert(err.message); }
  };

  if (!restaurant) return <div className="p-20 text-center">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div className="relative h-80 rounded-3xl overflow-hidden mb-8 shadow-xl">
          {restaurant.image_url ? (
            <img src={restaurant.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-full h-full bg-emerald-600" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
            <h1 className="text-4xl font-extrabold text-white mb-2">{restaurant.name}</h1>
            <p className="text-emerald-100 text-lg max-w-2xl">{restaurant.description}</p>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-6">Menu</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {menus.map((m: any) => (
            <div key={m.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition-shadow">
              <div className="w-24 h-24 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0">
                {m.image_url && <img src={m.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-lg text-gray-900">{m.name}</h4>
                  <p className="text-gray-500 text-sm line-clamp-1">{m.description}</p>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-emerald-600 font-bold">฿{m.price.toFixed(2)}</span>
                  <button onClick={() => addToCart(m)} className="bg-emerald-600 text-white p-2 rounded-full hover:bg-emerald-700 transition-colors">
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100 sticky top-24">
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <ShoppingCart className="text-emerald-600" /> Your Cart
          </h3>
          <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-center">
                <div className="flex-1">
                  <p className="font-bold text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.quantity} x ฿{item.price.toFixed(2)}</p>
                </div>
                <p className="font-bold text-emerald-600">฿{(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
            {cart.length === 0 && <p className="text-center text-gray-400 py-10">Your cart is empty</p>}
          </div>
          <div className="border-t border-gray-100 pt-6">
            <div className="flex justify-between items-center mb-6">
              <span className="text-gray-600 font-medium">Total</span>
              <span className="text-3xl font-black text-emerald-600">
                ฿{cart.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)}
              </span>
            </div>
            <button 
              onClick={checkout}
              disabled={cart.length === 0}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-100"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ManageMenu = () => {
  const { id } = useParams();
  const [menus, setMenus] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', description: '', price: '', image: null });

  const fetchMenus = () => api.get(`/restaurants/${id}/menus`).then(setMenus);
  useEffect(fetchMenus, [id]);

  const handleAdd = async (e: any) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('restaurant_id', id!);
    formData.append('name', newItem.name);
    formData.append('description', newItem.description);
    formData.append('price', newItem.price);
    if (newItem.image) formData.append('image', newItem.image);

    try {
      await api.post('/menus', formData, true);
      setShowAdd(false);
      fetchMenus();
    } catch (err: any) { alert(err.message); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">Manage Menu</h2>
        <button onClick={() => setShowAdd(true)} className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2">
          <Plus size={20} /> Add Item
        </button>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md">
            <h3 className="text-2xl font-bold mb-6">New Menu Item</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <input type="text" placeholder="Item Name" className="w-full px-4 py-3 rounded-xl border border-gray-200" onChange={e => setNewItem({...newItem, name: e.target.value})} required />
              <textarea placeholder="Description" className="w-full px-4 py-3 rounded-xl border border-gray-200" onChange={e => setNewItem({...newItem, description: e.target.value})} required />
              <input type="number" placeholder="Price" className="w-full px-4 py-3 rounded-xl border border-gray-200" onChange={e => setNewItem({...newItem, price: e.target.value})} required />
              <input type="file" onChange={(e: any) => setNewItem({...newItem, image: e.target.files[0]})} className="w-full" />
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-3 rounded-xl border border-gray-200 font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-bold">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menus.map((m: any) => (
          <div key={m.id} className="bg-white p-4 rounded-3xl shadow-md border border-gray-100 flex gap-4">
            <div className="w-24 h-24 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0">
              {m.image_url && <img src={m.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />}
            </div>
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-lg">{m.name}</h4>
                <p className="text-gray-500 text-sm line-clamp-1">{m.description}</p>
              </div>
              <p className="text-emerald-600 font-bold">฿{m.price.toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    setLoading(false);
  }, []);

  const handleLogin = (data: any) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) return null;

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
        <Navbar user={user} onLogout={handleLogout} />
        <Routes>
          <Route path="/" element={<RestaurantList />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/restaurant/:id" element={<RestaurantView user={user} />} />
          <Route path="/restaurant/:id/manage" element={user?.role === 'restaurant_owner' ? <ManageMenu /> : <Navigate to="/" />} />
          <Route path="/dashboard" element={
            !user ? <Navigate to="/login" /> :
            user.role === 'admin' ? <AdminDashboard /> :
            user.role === 'restaurant_owner' ? <OwnerDashboard /> :
            user.role === 'rider' ? <RiderDashboard /> :
            <CustomerDashboard />
          } />
        </Routes>
      </div>
    </Router>
  );
}
