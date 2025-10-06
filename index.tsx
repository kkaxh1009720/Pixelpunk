import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

// --- Reusable Components ---

// FIX: All errors were related to the Card component's 'children' prop being incorrectly reported as missing. Using React.PropsWithChildren correctly types the component to accept children from JSX, resolving all related type errors.
const Card = ({ children, className = '' }: React.PropsWithChildren<{ className?: string }>) => (
    <div className={`card animate-on-scroll ${className}`}>{children}</div>
);

// FIX: Explicitly type props for the SectionHeader component. The 'subtitle' prop is used conditionally and should be optional.
const SectionHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => (
    <div className="section-header animate-on-scroll">
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
    </div>
);


// --- Section Components ---

const Header = () => {
    useEffect(() => {
        const header = document.querySelector('.header');
        const handleScroll = () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <header className="header">
            <div className="container nav">
                <a href="#hero" className="nav-logo">PixelPunk</a>
                <nav className="nav-links">
                    <a href="#services" className="nav-link">Services</a>
                    <a href="#portfolio" className="nav-link">Work</a>
                    <a href="#pricing" className="nav-link">Pricing</a>
                    <a href="#contact" className="btn">Get in Touch</a>
                </nav>
                <div className="nav-toggle">☰</div>
            </div>
        </header>
    );
};

const HeroSection = () => (
    <section id="hero" className="hero">
        <div className="container hero-content animate-on-scroll">
            <h1>PixelPunk Studio – Crafting smooth, modern digital experiences</h1>
            <p className="subheadline">No hard edges, just fluid design that feels like a pebble in your hand.</p>
            <a href="#contact" className="btn">Get in Touch</a>
        </div>
    </section>
);

const ServicesSection = () => (
    <section id="services" className="services">
        <div className="container">
            <SectionHeader title="Our Services" />
            <div className="grid-3">
                <Card className="service-card">
                    <div className="icon">[D]</div>
                    <h3>Web Design</h3>
                    <p>We build user-first, responsive, and intuitive websites that look great on any device.</p>
                    <a href="#contact" className="btn">Learn More</a>
                </Card>
                <Card className="service-card">
                    <div className="icon">[V]</div>
                    <h3>Video Editing</h3>
                    <p>Crafting story-driven, engaging video content that captures attention and delivers your message.</p>
                    <a href="#contact" className="btn">Learn More</a>
                </Card>
                <Card className="service-card">
                    <div className="icon">[B]</div>
                    <h3>Branding</h3>
                    <p>From logos to complete identity packages, we help you build a brand that resonates with your audience.</p>
                    <a href="#contact" className="btn">Learn More</a>
                </Card>
            </div>
        </div>
    </section>
);

const PortfolioSection = () => (
    <section id="portfolio">
        <div className="container">
            <SectionHeader title="Our Work" />
            <div className="grid-3">
                <Card className="portfolio-card">
                    <img src="https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=1974&auto=format&fit=crop" alt="Minimalist graphic design" loading="lazy" />
                    <h3>Minimalist Graphic Design</h3>
                    <p>Clean, impactful designs for a modern brand.</p>
                </Card>
                <Card className="portfolio-card">
                    <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop" alt="E-commerce UI/UX project" loading="lazy" />
                    <h3>E-commerce UI/UX</h3>
                    <p>A seamless shopping experience for an online retailer.</p>
                </Card>
                <Card className="portfolio-card">
                    <img src="https://images.unsplash.com/photo-1528605248644-14dd04022da1?q=80&w=2070&auto=format&fit=crop" alt="Video production still" loading="lazy" />
                    <h3>Video Production</h3>
                    <p>Engaging promotional video for a startup launch.</p>
                </Card>
            </div>
        </div>
    </section>
);

const PricingSection = () => (
    <section id="pricing" className="pricing">
        <div className="container">
            <SectionHeader title="Pricing Plans" />
            <div className="grid-3">
                <Card className="pricing-card">
                    <h3>Basic</h3>
                    <div className="price">$99<span>/mo</span></div>
                    <ul>
                        <li>3 Pages Website</li>
                        <li>Basic SEO</li>
                        <li>10% off additional services</li>
                        <li>Standard Support</li>
                    </ul>
                    <a href="#contact" className="btn">Choose Plan</a>
                </Card>
                <Card className="pricing-card pro">
                    <h3>Pro</h3>
                    <div className="price">$249<span>/mo</span></div>
                     <ul>
                        <li>Up to 10 Pages</li>
                        <li>Advanced SEO & Analytics</li>
                        <li>15% off additional services</li>
                        <li>Priority Support</li>
                    </ul>
                    <a href="#contact" className="btn">Choose Plan</a>
                </Card>
                <Card className="pricing-card">
                    <h3>Individual</h3>
                    <div className="price">$499<span>/logo</span></div>
                     <ul>
                        <li>Logo Design Service</li>
                        <li>3 Initial Concepts</li>
                        <li>Unlimited Revisions</li>
                        <li>Full Copyright Transfer</li>
                    </ul>
                    <a href="#contact" className="btn">Get Started</a>
                </Card>
            </div>
        </div>
    </section>
);

const TestimonialsSection = () => (
    <section id="testimonials">
        <div className="container">
            <SectionHeader title="What Our Clients Say" />
            <div className="grid-3" style={{gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem'}}>
                <div className="testimonial-card animate-on-scroll">
                    <p>"PixelPunk Studio transformed our online presence. Their design sense is impeccable, and the process was incredibly smooth and collaborative."</p>
                    <div className="testimonial-author">
                        Jane Doe
                        <span>CEO, Creative Solutions</span>
                    </div>
                </div>
                <div className="testimonial-card animate-on-scroll">
                    <p>"The team is professional, responsive, and truly understands how to create digital experiences that are not only beautiful but also functional."</p>
                    <div className="testimonial-author">
                        John Smith
                        <span>Founder, Tech Innovators</span>
                    </div>
                </div>
            </div>
        </div>
    </section>
);

const StarRating = ({ rating, of = 5 }) => {
    const stars = [];
    for (let i = 1; i <= of; i++) {
        stars.push(<span key={i} className={`star ${i <= rating ? 'filled' : ''}`}>★</span>);
    }
    return <div className="star-rating">{stars}</div>;
};

const StarRatingInput = ({ rating, setRating }) => {
    return (
        <div className="star-rating-input">
            {[1, 2, 3, 4, 5].map(star => (
                <span
                    key={star}
                    className={`star ${star <= rating ? 'filled' : ''}`}
                    onMouseEnter={() => setRating(star)}
                    onClick={() => setRating(star)}
                >
                    ★
                </span>
            ))}
        </div>
    );
};

const initialReviews = [
    { id: 1, name: 'Alex Johnson', rating: 5, text: 'Incredible attention to detail. The final product was better than I could have imagined. Highly recommend PixelPunk!', date: '2023-11-05' },
    { id: 2, name: 'Samantha Lee', rating: 4, text: 'A very smooth process from start to finish. The team was communicative and responsive to feedback.', date: '2023-11-02' },
];


const ReviewsSection = () => {
    const [reviews, setReviews] = useState(initialReviews);
    const [name, setName] = useState('');
    const [rating, setRating] = useState(0);
    const [text, setText] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim() || !text.trim() || rating === 0) {
            setError('Please fill in all fields and provide a rating.');
            return;
        }
        
        const newReview = {
            id: Date.now(),
            name,
            rating,
            text,
            date: new Date().toISOString().split('T')[0],
        };

        setReviews([newReview, ...reviews]);
        
        // Clear form
        setName('');
        setRating(0);
        setText('');
        setError('');
    };

    return (
        <section id="reviews" className="reviews-section">
            <div className="container">
                <SectionHeader title="Share Your Experience" />
                <div className="reviews-layout">
                    <div className="review-submission-card animate-on-scroll">
                        <h3>Leave a Review</h3>
                        <form className="review-form" onSubmit={handleSubmit} noValidate>
                            <div className="form-group">
                                <label htmlFor="review-name">Your Name</label>
                                <input id="review-name" type="text" className="form-control" placeholder="e.g., Jane Doe" value={name} onChange={e => setName(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                 <label>Your Rating</label>
                                 <StarRatingInput rating={rating} setRating={setRating} />
                            </div>
                            <div className="form-group">
                                 <label htmlFor="review-text">Your Review</label>
                                <textarea id="review-text" className="form-control" placeholder="What did you like about our service?" value={text} onChange={e => setText(e.target.value)} required></textarea>
                            </div>
                            {error && <p className="error-message">{error}</p>}
                            <button type="submit" className="btn">Submit Review</button>
                        </form>
                    </div>
                    <div className="reviews-list">
                        {reviews.map(review => (
                             <div key={review.id} className="review-item animate-on-scroll">
                                <div className="review-header">
                                    <span className="review-author">{review.name}</span>
                                    <StarRating rating={review.rating} />
                                </div>
                                <p className="review-text">"{review.text}"</p>
                                <span className="review-date">Posted on {new Date(review.date).toLocaleDateString()}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};


const AboutSection = () => (
    <section id="about">
        <div className="container about-content">
            <div className="about-text animate-on-scroll">
                <SectionHeader title="Our Mission" />
                <p>Digital tools should delight, not frustrate. We are passionate about crafting interfaces that are intuitive, engaging, and a joy to use. We believe in the power of fluid design to create memorable and effective digital experiences.</p>
            </div>
            <div className="team-section animate-on-scroll">
                 <SectionHeader title="Our Team" />
                 <div className="team-members">
                    <div className="team-member">
                        <img src="https://images.unsplash.com/photo-1557862921-37829c790f19?q=80&w=2071&auto=format&fit=crop" alt="Lead Designer" loading="lazy"/>
                        <h4>Alex Johnson</h4>
                        <span>Lead Designer</span>
                    </div>
                     <div className="team-member">
                        <img src="https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=2070&auto=format&fit=crop" alt="Lead Developer" loading="lazy"/>
                        <h4>Sam Rivera</h4>
                        <span>Lead Developer</span>
                    </div>
                 </div>
            </div>
        </div>
    </section>
);

const ContactSection = () => (
    <section id="contact" className="contact">
        <div className="container">
            <SectionHeader title="Get In Touch" subtitle="Have a project in mind? We'd love to hear from you." />
            <form className="contact-form animate-on-scroll" onSubmit={(e) => e.preventDefault()}>
                <div className="form-group">
                    <input type="text" className="form-control" placeholder="Your Name" required aria-label="Your Name"/>
                </div>
                <div className="form-group">
                    <input type="email" className="form-control" placeholder="Your Email" required aria-label="Your Email"/>
                </div>
                <div className="form-group">
                    <textarea className="form-control" placeholder="Your Message" required aria-label="Your Message"></textarea>
                </div>
                <button type="submit" className="btn">Send Message</button>
            </form>
            <div className="contact-buttons animate-on-scroll">
                 <a href="mailto:hello@pixelpunk.studio" className="btn">Email Us</a>
                 <a href="https://wa.me/1234567890" className="btn">WhatsApp</a>
            </div>
        </div>
    </section>
);

const Footer = () => (
    <footer className="footer">
        <div className="container">
            <p>&copy; {new Date().getFullYear()} PixelPunk Studio. All Rights Reserved.</p>
        </div>
    </footer>
);


// --- Main App Component ---

const App = () => {
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                }
            });
        }, {
            threshold: 0.1
        });

        const targets = document.querySelectorAll('.animate-on-scroll');
        targets.forEach(target => observer.observe(target));

        return () => targets.forEach(target => observer.unobserve(target));
    }, []);
    
    return (
        <>
            <Header />
            <main>
                <HeroSection />
                <ServicesSection />
                <PortfolioSection />
                <PricingSection />
                <TestimonialsSection />
                <ReviewsSection />
                <AboutSection />
                <ContactSection />
            </main>
            <Footer />
        </>
    );
};

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}