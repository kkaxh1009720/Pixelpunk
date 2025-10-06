import React, { useState, useEffect, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';

// --- MOCK DATA & TYPES ---
// In a real app, this would come from an API
const MOCK_USERS = [
    { id: 1, name: 'Alice Kumar', email: 'admin@example.com', password: 'password123', role: 'Admin' },
    { id: 2, name: 'Bob Chen', email: 'editor@example.com', password: 'password123', role: 'Editor' },
    { id: 3, name: 'Charlie Davis', email: 'viewer@example.com', password: 'password123', role: 'Viewer' },
];

const MOCK_SERVICES = [
    { id: 1, title: 'Web Design', description: 'User-first, responsive, intuitive websites.', image: '...', link: '#contact' },
    { id: 2, title: 'Video Editing', description: 'Story-driven, engaging video content.', image: '...', link: '#contact' },
    { id: 3, title: 'Branding', description: 'Complete identity packages.', image: '...', link: '#contact' },
];

const MOCK_PORTFOLIO = [
    { id: 1, title: 'Minimalist Graphic Design', category: 'Design', image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1974&auto=format&fit=crop', description: 'Clean, impactful designs.' },
    { id: 2, title: 'E-commerce UI/UX', category: 'Web', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop', description: 'A seamless shopping experience.' },
];

const MOCK_PRICING = [
    { id: 1, title: 'Basic', price: '$99/mo', features: ['3 Pages Website', 'Basic SEO'], ctaLink: '#contact' },
    { id: 2, title: 'Pro', price: '$249/mo', features: ['Up to 10 Pages', 'Advanced SEO'], ctaLink: '#contact' },
    { id: 3, title: 'Individual', price: '$499/logo', features: ['Logo Design Service', '3 Concepts'], ctaLink: '#contact' },
];

const MOCK_REVIEWS = [
    { id: 1, name: 'Jane Doe', testimonial: 'PixelPunk Studio transformed our online presence.', photo: '' },
    { id: 2, name: 'John Smith', testimonial: 'The team is professional and responsive.', photo: '' },
];

const MOCK_MESSAGES = [
    { id: 1, name: 'Support Request', email: 'support@example.com', message: 'I need help with my website.', timestamp: new Date().toISOString(), read: false },
    { id: 2, name: 'Project Inquiry', email: 'client@example.com', message: 'Interested in a new branding package.', timestamp: new Date().toISOString(), read: true },
];

// --- TELEGRAM SIMULATION ---
// IMPORTANT: In a real app, this function would live on a secure backend.
// The Bot Token should NEVER be exposed on the client-side.
// FIX: Added explicit types for function parameters to improve type safety.
const sendTelegramNotification = async (message: string, config: { token: string; chatId: string }) => {
    const { token, chatId } = config;
    if (!token || !chatId) {
        console.warn("Telegram config missing. Skipping notification.");
        return;
    }
    const fullMessage = `**PixelPunk Admin**\n${message}`;
    console.log(`--- SENDING TELEGRAM NOTIFICATION ---\nTo: Chat ${chatId}\nMessage: ${fullMessage}\n------------------------------------`);
    
    // This is where the actual fetch to the Telegram API would go.
    // const url = `https://api.telegram.org/bot${token}/sendMessage`;
    // try {
    //     await fetch(url, {
    //         method: 'POST',
    //         headers: { 'Content-Type': 'application/json' },
    //         body: JSON.stringify({ chat_id: chatId, text: fullMessage, parse_mode: 'Markdown' }),
    //     });
    // } catch (error) {
    //     console.error("Failed to send Telegram notification:", error);
    // }
};


// --- AUTH CONTEXT ---
const AuthContext = createContext(null);

// FIX: Explicitly typed props to resolve the 'children' prop error.
const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState(null);

    const login = (email, password) => {
        const foundUser = MOCK_USERS.find(u => u.email === email && u.password === password);
        if (foundUser) {
            setUser({ name: foundUser.name, role: foundUser.role });
            return foundUser;
        }
        return null;
    };

    const logout = () => setUser(null);

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

const useAuth = () => useContext(AuthContext);

// --- APP CONTEXT for global state (page, data, etc.) ---
const AppContext = createContext(null);

// FIX: Explicitly typed props to resolve the 'children' prop error.
const AppProvider = ({ children }: { children: React.ReactNode }) => {
    const [page, setPage] = useState('dashboard');
    const [telegramConfig, setTelegramConfig] = useState({
        token: '8277248918:AAGAdMSmMuK9Ndt9P9zF7gEksDb4LMVuTlo',
        chatId: '6435291269',
    });

    // Mock data states
    const [services, setServices] = useState(MOCK_SERVICES);
    const [portfolio, setPortfolio] = useState(MOCK_PORTFOLIO);
    const [pricing, setPricing] = useState(MOCK_PRICING);
    const [reviews, setReviews] = useState(MOCK_REVIEWS);
    const [messages, setMessages] = useState(MOCK_MESSAGES);
    const [users, setUsers] = useState(MOCK_USERS);

    const value = {
        page, setPage,
        telegramConfig, setTelegramConfig,
        services, setServices,
        portfolio, setPortfolio,
        pricing, setPricing,
        reviews, setReviews,
        messages, setMessages,
        users, setUsers,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

const useApp = () => useContext(AppContext);

// --- REUSABLE UI COMPONENTS ---

// FIX: Added explicit types for component props for better type safety.
const Modal = ({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void; }) => (
    <div className="modal-overlay">
        <div className="modal-content">
            <div className="modal-header">
                <h2>{title}</h2>
                <button onClick={onClose} className="close-button">&times;</button>
            </div>
            {children}
        </div>
    </div>
);

// --- PAGE COMPONENTS ---

const DashboardPage = () => {
    const { services, portfolio, messages, reviews } = useApp();
    return (
        <div className="dashboard">
            <div className="grid-2">
                <div className="dashboard-card">
                    <h3>Total Services</h3>
                    <p>{services.length}</p>
                </div>
                <div className="dashboard-card">
                    <h3>Portfolio Items</h3>
                    <p>{portfolio.length}</p>
                </div>
                <div className="dashboard-card">
                    <h3>New Messages</h3>
                    <p>{messages.filter(m => !m.read).length}</p>
                </div>
                <div className="dashboard-card">
                    <h3>Client Reviews</h3>
                    <p>{reviews.length}</p>
                </div>
            </div>
        </div>
    );
};

const ServicesPage = () => {
    // This is a simplified example. Other pages would follow a similar pattern.
    const { services } = useApp();
    const { user } = useAuth();
    const canEdit = user.role === 'Admin' || user.role === 'Editor';
    
    return (
        <div className="content-card">
            <div className="card-header">
                <h2>Manage Services</h2>
                {canEdit && <button className="btn">Add Service</button>}
            </div>
            <table className="data-table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Description</th>
                        {canEdit && <th>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {services.map(service => (
                        <tr key={service.id}>
                            <td>{service.title}</td>
                            <td>{service.description}</td>
                            {canEdit && <td className="actions-cell">
                                <button>Edit</button>
                                <button>Delete</button>
                            </td>}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// FIX: Added explicit types for component props for better type safety.
const GenericPage = ({ title, data }: { title: string; data: any[] }) => (
     <div className="content-card">
        <div className="card-header">
            <h2>{title}</h2>
        </div>
        <p>This is a placeholder for the {title.toLowerCase()} management page.</p>
        <pre style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '8px' }}>
            {JSON.stringify(data.slice(0, 2), null, 2)}
        </pre>
    </div>
);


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
            <div className="settings-group">
                <h3>Site Information</h3>
                <div className="form-group"><label>Site Title</label><input type="text" className="form-control" defaultValue="PixelPunk Studio" /></div>
                <div className="form-group"><label>Contact Email</label><input type="email" className="form-control" defaultValue="hello@pixelpunk.studio" /></div>
            </div>

            {user.role === 'Admin' && (
                <div className="settings-group">
                    <h3>Telegram Notifications</h3>
                    <div className="form-group">
                        <label>Bot Token</label>
                        <input type="password" className="form-control" value={localConfig.token} onChange={e => setLocalConfig({...localConfig, token: e.target.value})}/>
                    </div>
                    <div className="form-group">
                        <label>Chat ID</label>
                        <input type="text" className="form-control" value={localConfig.chatId} onChange={e => setLocalConfig({...localConfig, chatId: e.target.value})}/>
                    </div>
                    <button onClick={handleTest} className="btn btn-secondary" style={{marginRight: '1rem'}}>Send Test Notification</button>
                </div>
            )}
             <div style={{marginTop: '2rem'}}>
                <button onClick={handleSave} className="btn">Save Changes</button>
            </div>
        </div>
    );
};


// --- ADMIN LAYOUT & ROUTING ---

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const { page, setPage, ...data } = useApp();

    const pageTitles = {
        dashboard: 'Dashboard',
        services: 'Services',
        portfolio: 'Portfolio',
        pricing: 'Pricing',
        reviews: 'Reviews',
        messages: 'Contact Messages',
        users: 'User Management',
        settings: 'Settings',
    };
    
    const renderPage = () => {
        switch (page) {
            case 'dashboard': return <DashboardPage />;
            case 'services': return <ServicesPage />;
            case 'portfolio': return <GenericPage title="Portfolio" data={data.portfolio} />;
            case 'pricing': return <GenericPage title="Pricing" data={data.pricing} />;
            case 'reviews': return <GenericPage title="Reviews" data={data.reviews} />;
            case 'messages': return <GenericPage title="Messages" data={data.messages} />;
            case 'users': return <GenericPage title="Users" data={data.users} />;
            case 'settings': return <SettingsPage />;
            default: return <DashboardPage />;
        }
    };

    const NavLink = ({ pageName, label }: { pageName: string; label: string }) => (
        <li><a href="#" className={page === pageName ? 'active' : ''} onClick={(e) => { e.preventDefault(); setPage(pageName); }}>{label}</a></li>
    );

    return (
        <div className="admin-layout">
            <aside className="sidebar">
                <div className="sidebar-header">PixelPunk</div>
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
                    <div className="header-controls">
                        <span>Welcome, {user.name} ({user.role})</span>
                        <a href="/" target="_blank" className="btn btn-secondary">View Site</a>
                        <button onClick={logout} className="btn">Logout</button>
                    </div>
                </header>
                <main className="page-content">
                    {renderPage()}
                </main>
            </div>
        </div>
    );
};


// --- LOGIN SCREEN ---

const LoginScreen = () => {
    const { login } = useAuth();
    const { telegramConfig } = useApp();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const loggedInUser = login(email, password);
        if (!loggedInUser) {
            setError('Invalid email or password.');
        } else if (loggedInUser.role === 'Admin') {
            const timestamp = new Date().toLocaleString();
            sendTelegramNotification(
                `Event: Admin Login\nAdmin: ${loggedInUser.name}\nTime: ${timestamp}`,
                telegramConfig
            );
        }
    };

    return (
        <div className="login-container">
            <form className="login-form" onSubmit={handleSubmit}>
                <h1>Admin Login</h1>
                <div className="form-group">
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="form-control" placeholder="Email" required />
                </div>
                <div className="form-group">
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="form-control" placeholder="Password" required />
                </div>
                <button type="submit" className="btn">Login</button>
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
};

// --- MAIN APP ---

const App = () => {
    const { user } = useAuth();
    return user ? <AdminLayout /> : <LoginScreen />;
};

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(
        <AuthProvider>
            <AppProvider>
                <App />
            </AppProvider>
        </AuthProvider>
    );
}
