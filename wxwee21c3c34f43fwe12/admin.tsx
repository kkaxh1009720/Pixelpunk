import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
// FIX: The Firebase v9 modular imports were failing. This is likely due to an older version of the Firebase SDK being installed in the project. Switched to the v8 compatible imports and API calls.
// FIX: Use Firebase v9 compat imports to support the v8 namespaced API style used in the component.
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import CryptoJS from 'crypto-js';

// --- FIREBASE CONFIG & INITIALIZATION ---
const firebaseConfig = {
  apiKey: "AIzaSyA9BsU0k3A-QPXT3SvaX98rOuMpqjdX7Q8",
  authDomain: "pixel-punk.firebaseapp.com",
  databaseURL: "https://pixel-punk-default-rtdb.firebaseio.com",
  projectId: "pixel-punk",
  storageBucket: "pixel-punk.firebasestorage.app",
  messagingSenderId: "968396169727",
  appId: "1:968396169727:web:ba3fbf67962e4f6bc487ca"
};
// FIX: Use v8 compatible API for initialization. This also prevents re-initialization on hot reloads.
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();

// --- ENCRYPTION UTILITIES ---
const encryptData = (data, key) => {
    if (!key || data === null || data === undefined) return null;
    try {
        const jsonString = JSON.stringify(data);
        return CryptoJS.AES.encrypt(jsonString, key).toString();
    } catch (e) {
        console.error("Encryption failed:", e);
        return null;
    }
};

const decryptData = (ciphertext, key) => {
    if (!ciphertext || !key) return null;
    try {
        const bytes = CryptoJS.AES.decrypt(ciphertext, key);
        const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
        if (!decryptedString) {
            throw new Error("Decryption resulted in empty data. Check key or ciphertext.");
        }
        return JSON.parse(decryptedString);
    } catch (e) {
        console.error("Decryption failed:", e);
        return null;
    }
};

// --- MOCK DATA & TYPES ---
const MOCK_USERS = [
    { id: 1, name: 'Alice Kumar', email: 'admin@example.com', role: 'Admin' },
    { id: 2, name: 'Bob Chen', email: 'editor@example.com', role: 'Editor' },
    { id: 3, name: 'Charlie Davis', email: 'viewer@example.com', role: 'Viewer' },
];
const MOCK_SERVICES = [ { id: 1, title: 'Web Design', description: 'User-first, responsive, intuitive websites.', image: '...', link: '#contact' }, { id: 2, title: 'Video Editing', description: 'Story-driven, engaging video content.', image: '...', link: '#contact' }, { id: 3, title: 'Branding', description: 'Complete identity packages.', image: '...', link: '#contact' }];
const MOCK_PORTFOLIO = [ { id: 1, title: 'Minimalist Graphic Design', category: 'Design', image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1974&auto=format&fit=crop', description: 'Clean, impactful designs.' }, { id: 2, title: 'E-commerce UI/UX', category: 'Web', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop', description: 'A seamless shopping experience.' }];
const MOCK_PRICING = [ { id: 1, title: 'Basic', price: '$99/mo', features: ['3 Pages Website', 'Basic SEO'], ctaLink: '#contact' }, { id: 2, title: 'Pro', price: '$249/mo', features: ['Up to 10 Pages', 'Advanced SEO'], ctaLink: '#contact' }, { id: 3, title: 'Individual', price: '$499/logo', features: ['Logo Design Service', '3 Concepts'], ctaLink: '#contact' }];
const MOCK_REVIEWS = [
    { id: 1, name: 'Jane Doe', rating: 5, text: 'PixelPunk Studio transformed our online presence.', timestamp: '2023-10-26T10:00:00Z' },
    { id: 2, name: 'John Smith', rating: 4, text: 'The team is professional and responsive.', timestamp: '2023-10-25T14:30:00Z' },
    { id: 3, name: 'Emily White', rating: 5, text: 'Absolutely stunning work, exceeded all expectations!', timestamp: '2023-11-01T09:15:00Z' },
];
const MOCK_MESSAGES = [ { id: 1, name: 'Support Request', email: 'support@example.com', message: 'I need help with my website.', timestamp: new Date().toISOString(), read: false }, { id: 2, name: 'Project Inquiry', email: 'client@example.com', message: 'Interested in a new branding package.', timestamp: new Date().toISOString(), read: true }];

// --- TELEGRAM SIMULATION ---
const sendTelegramNotification = async (message, config) => {
    const { token, chatId } = config;
    if (!token || !chatId) {
        console.warn("Telegram config missing. Skipping notification.");
        return;
    }
    const fullMessage = `**PixelPunk Admin**\n${message}`;
    console.log(`--- SENDING TELEGRAM NOTIFICATION ---\nTo: Chat ${chatId}\nMessage: ${fullMessage}\n------------------------------------`);
};


// --- AUTH CONTEXT ---
const AuthContext = createContext(null);
const SESSION_KEY_STORAGE_ID = 'pixelpunk-session-key';

const AuthProvider = ({ children }) => {
    const [authInfo, setAuthInfo] = useState({ user: null, sessionKey: null });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // FIX: Use v8 compatible API for auth state changes.
        const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
            if (firebaseUser) {
                const appUser = MOCK_USERS.find(u => u.email === firebaseUser.email);
                if (appUser) {
                    // On refresh, try to load session key from storage
                    const storedKey = sessionStorage.getItem(SESSION_KEY_STORAGE_ID);
                    setAuthInfo({ user: { name: appUser.name, role: appUser.role }, sessionKey: storedKey });
                } else {
                    // FIX: Use v8 compatible API for sign out.
                    auth.signOut();
                }
            } else {
                setAuthInfo({ user: null, sessionKey: null });
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const login = async (email, password) => {
        // FIX: Use v8 compatible API for sign in.
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const appUser = MOCK_USERS.find(u => u.email === userCredential.user.email);
        
        if (appUser) {
            // Derive a key from the password. This is more secure than storing the password.
            // In a real app, the salt should be user-specific and stored on the server.
            const salt = 'static-salt-for-demo-purposes';
            const sessionKey = CryptoJS.PBKDF2(password, salt, { keySize: 256 / 32, iterations: 1000 }).toString();
            
            sessionStorage.setItem(SESSION_KEY_STORAGE_ID, sessionKey);
            // The onAuthStateChanged listener will handle setting the user state.
            return appUser;
        }
        throw new Error("User not found in application records.");
    };

    const logout = () => {
        sessionStorage.removeItem(SESSION_KEY_STORAGE_ID);
        // FIX: Use v8 compatible API for sign out.
        auth.signOut().catch(error => console.error("Firebase logout error", error));
    };

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'var(--font-body)' }}><h2>Loading Admin Panel...</h2></div>;
    }

    return <AuthContext.Provider value={{ ...authInfo, login, logout }}>{children}</AuthContext.Provider>;
};

const useAuth = () => useContext(AuthContext);

// --- APP CONTEXT ---
const AppContext = createContext(null);

const AppProvider = ({ children }) => {
    const { sessionKey } = useAuth();
    const [telegramConfig, setTelegramConfig] = useState({ token: '8277248918:AAGAdMSmMuK9Ndt9P9zF7gEksDb4LMVuTlo', chatId: '6435291269' });
    
    // This state now holds ENCRYPTED data.
    const [encryptedData, setEncryptedData] = useState({});

    useEffect(() => {
        // This effect simulates fetching encrypted data and/or encrypting local data when a session starts.
        if (sessionKey) {
            setEncryptedData({
                services: encryptData(MOCK_SERVICES, sessionKey),
                portfolio: encryptData(MOCK_PORTFOLIO, sessionKey),
                pricing: encryptData(MOCK_PRICING, sessionKey),
                reviews: encryptData(MOCK_REVIEWS, sessionKey),
                messages: encryptData(MOCK_MESSAGES, sessionKey),
                users: encryptData(MOCK_USERS, sessionKey),
            });
        } else {
            setEncryptedData({}); // Clear data on logout
        }
    }, [sessionKey]);

    const setDecryptedData = (key, data) => {
        setEncryptedData(prev => ({...prev, [key]: encryptData(data, sessionKey)}));
    }

    const value = { encryptedData, setDecryptedData, telegramConfig, setTelegramConfig };
    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

const useApp = () => useContext(AppContext);

// --- REUSABLE UI COMPONENTS ---
const Modal = ({ title, children, onClose }) => (<div className="modal-overlay"><div className="modal-content"><div className="modal-header"><h2>{title}</h2><button onClick={onClose} className="close-button">&times;</button></div>{children}</div></div>);
const StarRating = ({ rating, of = 5 }) => {
    const stars = Array.from({ length: of }, (_, i) => <span key={i} style={{ color: i < rating ? 'var(--primary-text)' : '#ccc' }}>★</span>);
    return <div className="star-rating">{stars}</div>;
};

// --- PAGE COMPONENTS ---

const DashboardPage = () => {
    const { encryptedData } = useApp();
    const { sessionKey } = useAuth();

    const stats = useMemo(() => ({
        services: decryptData(encryptedData.services, sessionKey) || [],
        portfolio: decryptData(encryptedData.portfolio, sessionKey) || [],
        messages: decryptData(encryptedData.messages, sessionKey) || [],
        reviews: decryptData(encryptedData.reviews, sessionKey) || [],
    }), [encryptedData, sessionKey]);

    return (
        <div className="dashboard">
            <div className="grid-2">
                <div className="dashboard-card"><h3>Total Services</h3><p>{stats.services.length}</p></div>
                <div className="dashboard-card"><h3>Portfolio Items</h3><p>{stats.portfolio.length}</p></div>
                <div className="dashboard-card"><h3>New Messages</h3><p>{stats.messages.filter(m => !m.read).length}</p></div>
                <div className="dashboard-card"><h3>Client Reviews</h3><p>{stats.reviews.length}</p></div>
            </div>
        </div>
    );
};

const ServicesPage = () => {
    const { encryptedData } = useApp();
    const { user, sessionKey } = useAuth();
    const services = useMemo(() => decryptData(encryptedData.services, sessionKey) || [], [encryptedData.services, sessionKey]);
    const canEdit = user.role === 'Admin' || user.role === 'Editor';
    
    return (
        <div className="content-card">
            <div className="card-header"><h2>Manage Services</h2>{canEdit && <button className="btn">Add Service</button>}</div>
            <table className="data-table">
                <thead><tr><th>Title</th><th>Description</th>{canEdit && <th>Actions</th>}</tr></thead>
                <tbody>
                    {services.map(service => (
                        <tr key={service.id}><td>{service.title}</td><td>{service.description}</td>
                            {canEdit && <td className="actions-cell"><button>Edit</button><button>Delete</button></td>}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const ReviewsPage = () => {
    const { encryptedData, setDecryptedData } = useApp();
    const { user, sessionKey } = useAuth();
    const reviews = useMemo(() => decryptData(encryptedData.reviews, sessionKey) || [], [encryptedData.reviews, sessionKey]);
    const canEdit = user.role === 'Admin'; // Only admin can fully manage reviews

    const [searchTerm, setSearchTerm] = useState('');
    const [filterRating, setFilterRating] = useState('all');
    const [sortConfig, setSortConfig] = useState({ key: 'timestamp', direction: 'desc' });
    const [modalState, setModalState] = useState({ isOpen: false, review: null });

    const sortedReviews = useMemo(() => {
        let sortableItems = [...reviews];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [reviews, sortConfig]);

    const filteredReviews = useMemo(() => {
        return sortedReviews
            .filter(review => filterRating === 'all' || review.rating === parseInt(filterRating))
            .filter(review => review.name.toLowerCase().includes(searchTerm.toLowerCase()) || review.text.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [sortedReviews, searchTerm, filterRating]);

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this review?')) {
            setDecryptedData('reviews', reviews.filter(r => r.id !== id));
        }
    };
    
    const handleSave = (reviewData) => {
        if (reviewData.id) { // Update
            setDecryptedData('reviews', reviews.map(r => r.id === reviewData.id ? reviewData : r));
        } else { // Create
            const newReview = { ...reviewData, id: Date.now(), timestamp: new Date().toISOString() };
            setDecryptedData('reviews', [newReview, ...reviews]);
        }
        setModalState({ isOpen: false, review: null });
    };

    const ReviewForm = ({ review, onSave, onCancel }) => {
        const [formData, setFormData] = useState(review || { name: '', rating: 0, text: '' });
        const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
        const handleRatingChange = (e) => setFormData({ ...formData, rating: parseInt(e.target.value) });
        return (
            <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
                <div className="form-group"><label>Name</label><input type="text" name="name" value={formData.name} onChange={handleChange} className="form-control" required /></div>
                <div className="form-group"><label>Rating (1-5)</label><input type="number" name="rating" min="1" max="5" value={formData.rating} onChange={handleRatingChange} className="form-control" required /></div>
                {/* FIX: The `rows` attribute for a textarea expects a number, not a string. Changed "4" to {4}. */}
                <div className="form-group"><label>Text</label><textarea name="text" value={formData.text} onChange={handleChange} className="form-control" rows={4} required></textarea></div>
                <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
                    <button type="submit" className="btn">Save Review</button>
                </div>
            </form>
        );
    };

    return (
        <div className="content-card">
            {modalState.isOpen && (
                <Modal title={modalState.review ? "Edit Review" : "Add Review"} onClose={() => setModalState({ isOpen: false, review: null })}>
                    <ReviewForm review={modalState.review} onSave={handleSave} onCancel={() => setModalState({ isOpen: false, review: null })} />
                </Modal>
            )}
            <div className="card-header">
                <h2>Manage Reviews</h2>
                {canEdit && <button className="btn" onClick={() => setModalState({ isOpen: true, review: null })}>Add Review</button>}
            </div>
            <div className="page-controls">
                <input type="text" placeholder="Search reviews..." className="form-control" style={{width: '300px'}} onChange={e => setSearchTerm(e.target.value)} />
                <select className="form-control" style={{width: '200px'}} onChange={e => setFilterRating(e.target.value)}>
                    <option value="all">All Ratings</option>
                    {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Stars</option>)}
                </select>
            </div>
            <table className="data-table">
                <thead>
                    <tr>
                        <th onClick={() => requestSort('name')} className="sortable">Name</th>
                        <th onClick={() => requestSort('rating')} className="sortable">Rating</th>
                        <th>Text</th>
                        {canEdit && <th>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {filteredReviews.map(review => (
                        <tr key={review.id}>
                            <td>{review.name}</td>
                            <td><StarRating rating={review.rating} /></td>
                            <td>{review.text}</td>
                            {canEdit && (
                                <td className="actions-cell">
                                    <button onClick={() => setModalState({ isOpen: true, review })}>Edit</button>
                                    <button onClick={() => handleDelete(review.id)}>Delete</button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const GenericPage = ({ title, dataKey }) => {
    const { encryptedData } = useApp();
    const { sessionKey } = useAuth();
    const data = useMemo(() => decryptData(encryptedData[dataKey], sessionKey) || [], [encryptedData, dataKey, sessionKey]);

    return (
        <div className="content-card">
            <div className="card-header"><h2>{title}</h2></div>
            <p>This is a placeholder for the {title.toLowerCase()} management page.</p>
            <pre style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '8px' }}>
                {JSON.stringify(data.slice(0, 2), null, 2)}
            </pre>
        </div>
    );
};

const SettingsPage = () => {
    const { telegramConfig, setTelegramConfig } = useApp();
    const { user } = useAuth();
    const [localConfig, setLocalConfig] = useState(telegramConfig);

    const handleSave = () => {
        setTelegramConfig(localConfig);
        alert("Settings saved!");
        sendTelegramNotification(`General settings updated.`, localConfig);
    };
    const handleTest = () => {
        sendTelegramNotification(`This is a test notification from the Admin Panel.`, localConfig);
        alert("Test notification sent!");
    };

    return (
        <div className="content-card">
            <h2>General Settings</h2>
            <div className="settings-group"><h3>Site Information</h3>
                <div className="form-group"><label>Site Title</label><input type="text" className="form-control" defaultValue="PixelPunk Studio" /></div>
                <div className="form-group"><label>Contact Email</label><input type="email" className="form-control" defaultValue="hello@pixelpunk.studio" /></div>
            </div>
            {user.role === 'Admin' && (
                <div className="settings-group"><h3>Telegram Notifications</h3>
                    <div className="form-group"><label>Bot Token</label><input type="password" className="form-control" value={localConfig.token} onChange={e => setLocalConfig({...localConfig, token: e.target.value})}/></div>
                    <div className="form-group"><label>Chat ID</label><input type="text" className="form-control" value={localConfig.chatId} onChange={e => setLocalConfig({...localConfig, chatId: e.target.value})}/></div>
                    <button onClick={handleTest} className="btn btn-secondary" style={{marginRight: '1rem'}}>Send Test Notification</button>
                </div>
            )}
             <div style={{marginTop: '2rem'}}><button onClick={handleSave} className="btn">Save Changes</button></div>
        </div>
    );
};

// --- ADMIN LAYOUT & ROUTING ---
const AdminLayout = () => {
    const { user, logout, sessionKey } = useAuth();
    const [page, setPage] = useState('dashboard');
    const pageTitles = { dashboard: 'Dashboard', services: 'Services', portfolio: 'Portfolio', pricing: 'Pricing', reviews: 'Reviews', messages: 'Contact Messages', users: 'User Management', settings: 'Settings' };
    
    const renderPage = () => {
        if (!sessionKey) {
            return (
                <div className="content-card">
                    <h2>Secure Session Ended</h2>
                    <p>Your session key is missing. For your security, all data has been locked. Please log out and log back in to establish a new secure session.</p>
                </div>
            );
        }
        switch (page) {
            case 'dashboard': return <DashboardPage />;
            case 'services': return <ServicesPage />;
            case 'portfolio': return <GenericPage title="Portfolio" dataKey="portfolio" />;
            case 'pricing': return <GenericPage title="Pricing" dataKey="pricing" />;
            case 'reviews': return <ReviewsPage />;
            case 'messages': return <GenericPage title="Messages" dataKey="messages" />;
            case 'users': return <GenericPage title="Users" dataKey="users" />;
            case 'settings': return <SettingsPage />;
            default: return <DashboardPage />;
        }
    };

    const NavLink = ({ pageName, label }) => (<li><a href="#" className={page === pageName ? 'active' : ''} onClick={(e) => { e.preventDefault(); setPage(pageName); }}>{label}</a></li>);

    return (
        <div className="admin-layout">
            <aside className="sidebar"><div className="sidebar-header">PixelPunk</div>
                <nav className="sidebar-nav">
                    <ul>
                        <NavLink pageName="dashboard" label="Dashboard" />
                        <NavLink pageName="services" label="Services" />
                        <NavLink pageName="portfolio" label="Portfolio" />
                        <NavLink pageName="pricing" label="Pricing" />
                        <NavLink pageName="reviews" label="Reviews" />
                        <NavLink pageName="messages" label="Messages" />
                        {user.role === 'Admin' && <NavLink pageName="users" label="Users" />}
                        <NavLink pageName="settings" label="Settings" />
                    </ul>
                </nav>
            </aside>
            <div className="main-content">
                <header className="main-header">
                    <h1>{pageTitles[page]}</h1>
                    <div className="header-controls"><span>Welcome, {user.name} ({user.role})</span><a href="/" target="_blank" className="btn btn-secondary">View Site</a><button onClick={logout} className="btn">Logout</button></div>
                </header>
                <main className="page-content">{renderPage()}</main>
            </div>
        </div>
    );
};

// --- LOGIN SCREEN ---
const LoginScreen = () => {
    const { login } = useAuth();
    const { telegramConfig } = useApp(); // AppProvider is now wrapping LoginScreen
    const [email, setEmail] = useState('admin@example.com');
    const [password, setPassword] = useState('password123');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const loggedInUser = await login(email, password);
            if (loggedInUser && loggedInUser.role === 'Admin') {
                const timestamp = new Date().toLocaleString();
                sendTelegramNotification(`Event: Admin Login\nAdmin: ${loggedInUser.name}\nTime: ${timestamp}`, telegramConfig);
            }
        } catch (err) {
            setError('Invalid email or password.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <form className="login-form" onSubmit={handleSubmit}>
                <h1>Admin Login</h1>
                <div className="form-group"><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="form-control" placeholder="Email" required /></div>
                <div className="form-group"><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="form-control" placeholder="Password" required /></div>
                <button type="submit" className="btn" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
};

// --- MAIN APP ---
const App = () => {
    const { user } = useAuth();
    // AppProvider is now inside the component that uses useAuth(), so it can access the sessionKey
    return user ? <AppProvider><AdminLayout /></AppProvider> : <AppProvider><LoginScreen /></AppProvider>;
};

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<AuthProvider><App /></AuthProvider>);
}