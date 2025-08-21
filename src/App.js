import './index.css';   // <-- Import your CSS here
import React, { useState, useEffect } from 'react';
import { 
  MessageCircle, 
  Calendar, 
  Users, 
  Mail, 
  Database, 
  Bot, 
  Zap, 
  Shield,
  ChevronLeft,
  ChevronRight,
  Star,
  Phone,
  MapPin,
  X,
  Menu,
  ArrowRight,
  CheckCircle,
  Building,
  Heart,
  Scale,
  UserCheck,
  Briefcase
} from 'lucide-react';

const App = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isVisible, setIsVisible] = useState({});
  const [chatMessages, setChatMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatStarted, setChatStarted] = useState(false);

  // Intersection Observer for animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(prev => ({ ...prev, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('[id]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const services = [
    {
      icon: Calendar,
      title: "Booking Automation",
      description: "Streamline appointment scheduling with intelligent AI that handles bookings 24/7, reducing no-shows and maximizing efficiency."
    },
    {
      icon: Users,
      title: "Lead Capture",
      description: "Convert website visitors into qualified leads with personalized AI conversations that understand your business needs."
    },
    {
      icon: Mail,
      title: "Email Assistants",
      description: "Automate email responses, follow-ups, and campaigns with AI that maintains your brand voice and personality."
    },
    {
      icon: Database,
      title: "CRM Sync",
      description: "Seamlessly integrate with your existing CRM systems for unified customer data and automated workflows."
    },
    {
      icon: Bot,
      title: "Custom Chatbots",
      description: "Deploy intelligent chatbots tailored to your industry, handling customer queries with human-like understanding."
    },
    {
      icon: Zap,
      title: "Workflow Automation",
      description: "Eliminate repetitive tasks with smart automation that adapts to your business processes and scales with growth."
    }
  ];

  const industries = [
    { icon: Building, name: "Churches", color: "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)" },
    { icon: Briefcase, name: "Real Estate", color: "linear-gradient(135deg, #60a5fa 0%, #06b6d4 100%)" },
    { icon: Heart, name: "Healthcare", color: "linear-gradient(135deg, #4ade80 0%, #14b8a6 100%)" },
    { icon: Scale, name: "Legal", color: "linear-gradient(135deg, #fb923c 0%, #ef4444 100%)" },
    { icon: Calendar, name: "Events", color: "linear-gradient(135deg, #facc15 0%, #fb923c 100%)" },
    { icon: UserCheck, name: "Consulting", color: "linear-gradient(135deg, #818cf8 0%, #a855f7 100%)" }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      company: "Grace Community Church",
      text: "EngageEasy transformed how we handle member inquiries and event bookings. Our staff can now focus on ministry while AI handles the routine questions.",
      rating: 5
    },
    {
      name: "Michael Chen",
      company: "Prime Properties SA",
      text: "The lead capture system increased our qualified leads by 300%. The AI understands real estate queries better than most junior agents.",
      rating: 5
    },
    {
      name: "Dr. Amanda Roberts",
      company: "Cape Town Medical Centre",
      text: "Patient scheduling has never been smoother. The AI handles appointment bookings, rescheduling, and reminders flawlessly.",
      rating: 5
    }
  ];

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const startChat = () => {
    setChatStarted(true);
    // Add welcome message
    setChatMessages([{
      role: 'assistant',
      content: 'Hello! I\'m your AI consultation agent. I\'m here to help you discover the perfect automation solutions for your business. What would you like to know about our services?'
    }]);
  };

  const sendMessage = async () => {
    console.log("inputMessage",inputMessage);
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);

    // Add user message to chat
    const newMessages = [...chatMessages, { role: 'user', content: userMessage }];
    setChatMessages(newMessages);

    try {
      
      const response = await fetch('http://localhost:5678/webhook/a3ed3b84-c573-42b7-9928-c62f6bc9fb24', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, inputs: newMessages }),
     });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = '';

      // Add placeholder for assistant message
      setChatMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
console.log("lines",lines);
        for (const line of lines) {
          if (line !== '') {
            const data = line;
            
            try {
              const parsed = JSON.parse(data);
              console.log("parsed",parsed);
              if (true) {
                assistantMessage += parsed.message;
                // Update the streaming message
                setChatMessages(prev => {
                  const updated = [...prev];
                  updated[updated.length - 1] = { 
                    role: 'assistant', 
                    content: assistantMessage
                    //isStreaming: true
                  };
                  return updated;
                }); 
              }
            } catch (e) {
              // Ignore parsing errors for incomplete JSON
            }
          }
        }
      }

      // Mark streaming as complete
      setChatMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { 
          role: 'assistant', 
          content: assistantMessage
          //isStreaming: false
        };
        return updated;
      });

    } catch (error) {
      console.error('Error sending message:', error);
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'I apologize, but I\'m having trouble connecting right now. Please try again in a moment or contact us directly at +27 (0)21 123 4567.'
        //isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const resetChat = () => {
    setChatMessages([]);
    setChatStarted(false);
    setInputMessage('');
    setIsLoading(false);
  };

  return (
    <>

      <div className="app-container">
        {/* Header */}
        <header className="header">
          <div className="header-container">
            <div className="header-content">
              <div className="logo-container">
                <div className="logo-icon">
                  <Bot size={24} color="white" />
                </div>
                <span className="logo-text">EngageEasy</span>
              </div>

              {/* Desktop Navigation */}
              <nav className="desktop-nav">
                <a href="#services" className="nav-link">Services</a>
                <a href="#industries" className="nav-link">Industries</a>
                <a href="#testimonials" className="nav-link">Testimonials</a>
                <a href="#contact" className="nav-link">Contact</a>
              </nav>

              <div className="header-actions">
                <button 
                  onClick={() => setIsChatbotOpen(true)}
                  className="cta-button"
                >
                  <MessageCircle size={16} />
                  <span>Get Started</span>
                </button>
                
                <button 
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="menu-button"
                >
                  {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
              <div className="mobile-menu">
                <div className="mobile-menu-content">
                  <a href="#services" className="nav-link">Services</a>
                  <a href="#industries" className="nav-link">Industries</a>
                  <a href="#testimonials" className="nav-link">Testimonials</a>
                  <a href="#contact" className="nav-link">Contact</a>
                  <button 
                    onClick={() => setIsChatbotOpen(true)}
                    className="mobile-cta-button"
                  >
                    <MessageCircle size={16} />
                    <span>Get Started</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Hero Section */}
        <section id="hero" className="hero-section">
          <div className="hero-container">
            <div className={`hero-content ${isVisible.hero ? 'visible' : 'hidden'}`}>
              <h1 className="hero-title">
                Automate Your Business
                <span className="hero-gradient-text">
                  With AI That Works
                </span>
              </h1>
              <p className="hero-subtitle">
                Transform customer interactions, streamline operations, and scale your business with intelligent AI automation that understands your industry.
              </p>
              <div className="hero-buttons">
                <button 
                  onClick={() => setIsChatbotOpen(true)}
                  className="primary-button"
                >
                  <MessageCircle size={20} />
                  <span>Start Free Consultation</span>
                  <ArrowRight size={20} />
                </button>
                <button className="secondary-button">
                  <span>View Demo</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="services-section">
          <div className="services-container">
            <div className={`section-header ${isVisible.services ? 'visible' : 'hidden'}`}>
              <h2 className="section-title">
                AI-Powered Solutions for Every Need
              </h2>
              <p className="section-subtitle">
                From customer service to lead generation, our AI automation suite covers all aspects of your business operations.
              </p>
            </div>

            <div className="services-grid">
              {services.map((service, index) => (
                <div 
                  key={index}
                  className={`service-card ${isVisible.services ? 'visible' : 'hidden'}`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  <div className="service-icon">
                    <service.icon size={32} color="white" />
                  </div>
                  <h3 className="service-title">{service.title}</h3>
                  <p className="service-description">{service.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Industries Section */}
        <section id="industries" className="industries-section">
          <div className="services-container">
            <div className={`section-header ${isVisible.industries ? 'visible' : 'hidden'}`}>
              <h2 className="section-title">
                Trusted Across Industries
              </h2>
              <p className="section-subtitle">
                Our AI solutions are tailored for the unique needs of various sectors, delivering measurable results.
              </p>
            </div>

            <div className="industries-grid">
              {industries.map((industry, index) => (
                <div 
                  key={index}
                  className={`industry-card ${isVisible.industries ? 'visible' : 'hidden'}`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  <div className="industry-card-inner">
                    <div 
                      className="industry-icon"
                      style={{ background: industry.color }}
                    >
                      <industry.icon size={32} color="white" />
                    </div>
                    <h3 className="industry-name">{industry.name}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="testimonials-section">
          <div className="testimonials-container">
            <div className={`section-header ${isVisible.testimonials ? 'visible' : 'hidden'}`}>
              <h2 className="section-title">
                What Our Clients Say
              </h2>
              <p className="section-subtitle">
                Real results from businesses that trust EngageEasy to power their growth.
              </p>
            </div>

            <div className={`testimonials-slider ${isVisible.testimonials ? 'visible' : 'hidden'}`}>
              <div className="testimonial-card">
                <div className="testimonial-stars">
                  {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                    <Star key={i} size={24} color="#facc15" fill="#facc15" />
                  ))}
                </div>
                <blockquote className="testimonial-text">
                  "{testimonials[currentTestimonial].text}"
                </blockquote>
                <div className="testimonial-author">
                  <div className="testimonial-name">
                    {testimonials[currentTestimonial].name}
                  </div>
                  <div className="testimonial-company">
                    {testimonials[currentTestimonial].company}
                  </div>
                </div>
              </div>

              <button 
                onClick={prevTestimonial}
                className="testimonial-nav prev"
              >
                <ChevronLeft size={24} color="#6b7280" />
              </button>
              <button 
                onClick={nextTestimonial}
                className="testimonial-nav next"
              >
                <ChevronRight size={24} color="#6b7280" />
              </button>
            </div>

            <div className="testimonial-dots">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`testimonial-dot ${index === currentTestimonial ? 'active' : 'inactive'}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer id="contact" className="footer">
          <div className="footer-container">
            <div className="footer-content">
              <div className="footer-brand">
                <div className="footer-logo">
                  <div className="footer-logo-icon">
                    <Bot size={24} color="white" />
                  </div>
                  <span className="footer-logo-text">EngageEasy</span>
                </div>
                <p className="footer-description">
                  Empowering businesses across South Africa with intelligent AI automation solutions that drive growth and efficiency.
                </p>
                <div className="footer-contact">
                  <MapPin size={20} color="#60a5fa" />
                  <span>Cape Town, South Africa</span>
                </div>
                <div className="footer-contact">
                  <Phone size={20} color="#60a5fa" />
                  <span>+27 (0)21 123 4567</span>
                </div>
              </div>

              <div>
                <h3 className="footer-section-title">Services</h3>
                <ul className="footer-links">
                  <li><a href="#" className="footer-link">Booking Automation</a></li>
                  <li><a href="#" className="footer-link">Lead Capture</a></li>
                  <li><a href="#" className="footer-link">Email Assistants</a></li>
                  <li><a href="#" className="footer-link">CRM Integration</a></li>
                </ul>
              </div>

              <div>
                <h3 className="footer-section-title">Company</h3>
                <ul className="footer-links">
                  <li><a href="#" className="footer-link">About Us</a></li>
                  <li><a href="#" className="footer-link">Privacy Policy</a></li>
                  <li><a href="#" className="footer-link">Terms of Service</a></li>
                  <li><a href="#" className="footer-link">Contact</a></li>
                </ul>
              </div>
            </div>

            <div className="footer-bottom">
              <p>
                © 2025 EngageEasy. All rights reserved. | Proudly South African
              </p>
            </div>
          </div>
        </footer>

        {/* Floating Chatbot Button */}
        <button
          onClick={() => setIsChatbotOpen(true)}
          className="chatbot-button"
        >
          <MessageCircle size={32} />
        </button>

        {/* Chatbot Modal */}
        {isChatbotOpen && (
          <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setIsChatbotOpen(false)}>
            <div className="modal-content">
              <div className="modal-header">
                <div className="modal-title-container">
                  <div className="modal-icon-small">
                    <Bot size={20} color="white" />
                  </div>
                  <h3 className="modal-title-text">AI Consultation Agent</h3>
                </div>
                <button
                  onClick={() => {
                    setIsChatbotOpen(false);
                    resetChat();
                  }}
                  className="modal-close"
                >
                  <X size={20} color="#6b7280" />
                </button>
              </div>
              
              <div className="modal-body">
                <div className="chat-container">
                  {!chatStarted ? (
                    <div className="welcome-screen">
                      <div className="welcome-icon">
                        <Bot size={40} color="white" />
                      </div>
                      <h3 className="welcome-title">AI Consultation Agent</h3>
                      <p className="welcome-text">
                        Get personalized recommendations for your business automation needs. I'll help you discover the perfect AI solutions.
                      </p>
                      <div className="welcome-features">
                        <div className="welcome-feature">
                          <CheckCircle size={24} color="#10b981" />
                          <span className="welcome-feature-text">Personalized recommendations</span>
                        </div>
                        <div className="welcome-feature">
                          <CheckCircle size={24} color="#10b981" />
                          <span className="welcome-feature-text">Industry-specific insights</span>
                        </div>
                        <div className="welcome-feature">
                          <CheckCircle size={24} color="#10b981" />
                          <span className="welcome-feature-text">Instant ROI calculations</span>
                        </div>
                      </div>
                      <button onClick={startChat} className="start-chat-button">
                        Start Consultation
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="chat-messages">
                        {chatMessages.map((message, index) => (
                          <div key={index} className={`message ${message.role}`}>
                            {message.role === 'assistant' && (
                              <div className="message-avatar assistant">
                                <Bot size={16} color="white" />
                              </div>
                            )}
                            <div className={`message-content ${message.role} ${message.isStreaming ? 'streaming' : ''} ${message.isError ? 'error' : ''}`}>
                              {message.content}
                            </div>
                            {message.role === 'user' && (
                              <div className="message-avatar user">
                                <Users size={16} color="#6b7280" />
                              </div>
                            )}
                          </div>
                        ))}
                        {isLoading && chatMessages[chatMessages.length - 1]?.role !== 'assistant' && (
                          <div className="message assistant">
                            <div className="message-avatar assistant">
                              <Bot size={16} color="white" />
                            </div>
                            <div className="message-content assistant">
                              Thinking...
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="chat-input-container">
                        <button onClick={resetChat} className="reset-chat">
                          Start New Conversation
                        </button>
                        <div className="chat-input-wrapper">
                          <textarea
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Ask me about AI automation for your business..."
                            className="chat-input"
                            rows="1"
                            disabled={isLoading}
                          />
                          <button
                            onClick={sendMessage}
                            disabled={!inputMessage.trim() || isLoading}
                            className="send-button"
                          >
                            <ArrowRight size={20} color="white" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default App;