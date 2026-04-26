/*
  SECURITY NOTES (Production Checklist)
  1. CSP: Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' fonts.googleapis.com
  2. HSTS: Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  3. XSS: React JSX escapes by default. Never use dangerouslySetInnerHTML with user data.
         All user inputs run through sanitizeInput() before processing.
  4. JWT (backend): Short-lived access tokens (15m). Refresh in HttpOnly+SameSite=Strict cookies.
  5. Rate Limiting: /api/newsletter 3 req/hr per IP. /api/auth 5 req/min per IP.
*/

import { useState, useEffect, useRef } from "react";
import {
  motion, AnimatePresence, useScroll, useTransform,
  useInView, useMotionValue, useSpring,
} from "framer-motion";
import {
  Zap, Check, X, Menu, ArrowRight, ChevronRight,
  Bot, BookOpen, ShieldCheck, BadgeCheck, Send,
  Twitter, Github, Linkedin, Globe, Sparkles, Clock,
} from "lucide-react";

// ─── Security utility ─────────────────────────────────────────────────────────
const sanitizeInput = (raw) => {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[<>&"'/]/g, (c) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;", "/": "&#x2F;" }[c])
    )
    .trim()
    .slice(0, 320);
};

// ─── Design tokens ────────────────────────────────────────────────────────────
const W = {
  bg:       "#0b0b0f",
  bgAlt:    "#0f0f14",
  card:     "#111114",
  wine:     "#7b1e3a",
  wineMid:  "#5a142b",
  wineGlow: "#9b2847",
  cream:    "#d4a5b5",
  creamDim: "#9c7383",
  border:   "rgba(212,165,181,0.07)",
};

// ─── Products ─────────────────────────────────────────────────────────────────
const SLOTS = [
  {
    icon: Bot,
    cat: "AI Agent",
    label: "MOJO Agent",
    sub: "Automate tasks and boost productivity instantly.",
    price: "$129",
    status: "live",
    action: "buy",
  },
  {
    icon: BookOpen,
    cat: "Cybersecurity Book",
    label: "Red Team Handbook",
    sub: "Learn real-world cyber security in a simple way.",
    price: "$39",
    status: "live",
    action: "buy",
  },
  {
    icon: Sparkles,
    cat: "Custom AI Agent",
    label: "Build Your Agent",
    sub: "Request a custom-built AI agent tailored to your exact needs.",
    price: "Custom",
    status: "live",
    action: "custom",
  },
  {
    icon: Clock,
    cat: "Coming Soon",
    label: "Next Drop",
    sub: "Something extraordinary is being crafted. Reserve your spot now.",
    price: "—",
    status: "soon",
    action: "notify",
  },
];

const TRUST_ITEMS = [
  { icon: ShieldCheck, title: "Secure Payments",  desc: "256-bit TLS on every transaction. PCI-DSS compliant." },
  { icon: Zap,         title: "Instant Delivery", desc: "Access your purchase within seconds of checkout."     },
  { icon: BadgeCheck,  title: "Data Protection",  desc: "Zero data sold. GDPR compliant. Your privacy is law." },
];

// ─── Animation helpers ────────────────────────────────────────────────────────
const EASE = [0.16, 1, 0.3, 1];
const fadeUp = (delay = 0) => ({
  hidden:  { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, delay, ease: EASE } },
});

// ─── Button ───────────────────────────────────────────────────────────────────
const Btn = ({
  children, onClick, variant = "wine",
  size = "md", className = "", disabled = false,
}) => {
  const sz = { sm: "px-4 py-2 text-xs", md: "px-6 py-2.5 text-sm", lg: "px-8 py-3.5 text-base" };
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: disabled ? 1 : 1.04 }}
      whileTap={{ scale: disabled ? 1 : 0.96 }}
      transition={{ duration: 0.15 }}
      style={
        variant === "wine"
          ? { background: W.wine, color: W.cream }
          : variant === "outline"
          ? { border: `1px solid ${W.cream}20`, color: W.creamDim }
          : { color: W.creamDim }
      }
      className={`inline-flex items-center gap-2 font-semibold rounded-xl
        transition-all duration-200 select-none cursor-pointer
        ${sz[size]} ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
      onMouseEnter={(e) => {
        if (disabled) return;
        if (variant === "wine") e.currentTarget.style.background = W.wineGlow;
        if (variant === "outline") {
          e.currentTarget.style.borderColor = `${W.cream}50`;
          e.currentTarget.style.color = W.cream;
        }
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        if (variant === "wine") e.currentTarget.style.background = W.wine;
        if (variant === "outline") {
          e.currentTarget.style.borderColor = `${W.cream}20`;
          e.currentTarget.style.color = W.creamDim;
        }
      }}
    >
      {children}
    </motion.button>
  );
};

// ─── Atoms ────────────────────────────────────────────────────────────────────
const SectionTag = ({ children }) => (
  <div
    className="inline-flex items-center gap-1.5 text-[10px] font-semibold
      uppercase tracking-[0.22em] mb-4"
    style={{ color: W.creamDim }}
  >
    <Sparkles size={9} style={{ color: W.wineMid }} />
    {children}
  </div>
);

const SectionHeading = ({ children, className = "" }) => (
  <h2
    className={`text-3xl md:text-4xl font-extrabold tracking-tight leading-tight ${className}`}
    style={{ color: W.cream }}
  >
    {children}
  </h2>
);

const ModalClose = ({ onClose }) => (
  <button
    onClick={onClose}
    className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center
      justify-center transition-all duration-200"
    style={{ color: W.creamDim }}
    onMouseEnter={(e) => { e.currentTarget.style.background = `${W.wine}20`; e.currentTarget.style.color = W.cream; }}
    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = W.creamDim; }}
  >
    <X size={15} />
  </button>
);

const InputField = ({ label, value, onChange, type = "text", placeholder, required }) => (
  <div>
    <p className="text-[10px] font-semibold uppercase tracking-widest mb-1.5" style={{ color: W.creamDim }}>
      {label} {required && <span style={{ color: W.wineGlow }}>*</span>}
    </p>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl px-4 py-2.5 text-sm outline-none"
      style={{ background: W.bg, color: W.cream, border: `1px solid ${W.border}`, transition: "border-color 0.2s" }}
      onFocus={(e) => (e.currentTarget.style.borderColor = `${W.wine}70`)}
      onBlur={(e) => (e.currentTarget.style.borderColor = W.border)}
    />
  </div>
);

// ─── 3D Tilt wrapper ──────────────────────────────────────────────────────────
const TiltCard = ({ children, className = "" }) => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 260, damping: 28 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 260, damping: 28 });

  return (
    <motion.div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => { mx.set(0); my.set(0); }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// ─── Product Detail Modal ─────────────────────────────────────────────────────
const Modal = ({ item, onClose }) => (
  <AnimatePresence>
    {item && (
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        style={{ background: "rgba(11,11,15,0.85)", backdropFilter: "blur(8px)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 28, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1, transition: { duration: 0.35, ease: EASE } }}
          exit={{ y: 14, opacity: 0, scale: 0.97 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-2xl p-8 relative shadow-2xl"
          style={{
            background: W.card,
            border: `1px solid ${W.border}`,
            boxShadow: `0 32px 80px rgba(123,30,58,0.18), 0 0 0 1px ${W.border}`,
          }}
        >
          <ModalClose onClose={onClose} />

          <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
            style={{ background: `${W.wine}20`, border: `1px solid ${W.wine}40` }}>
            <item.icon size={20} style={{ color: W.cream }} />
          </div>

          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] mb-1"
            style={{ color: W.wineGlow }}>{item.cat}</p>
          <h3 className="text-lg font-bold mb-2" style={{ color: W.cream }}>{item.label}</h3>
          <p className="text-sm mb-5 leading-relaxed" style={{ color: W.creamDim }}>{item.sub}</p>

          <div className="flex items-center justify-between mb-5">
            <span className="text-3xl font-black" style={{ color: W.cream }}>{item.price}</span>
            {item.status === "soon" && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{ background: `${W.wine}20`, color: W.wineGlow, border: `1px solid ${W.wine}30` }}>
                Coming Soon
              </span>
            )}
          </div>

          <ul className="space-y-2 mb-6">
            {["Instant delivery after purchase", "Lifetime updates included", "Priority support access", "30-day money-back guarantee"].map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm" style={{ color: W.creamDim }}>
                <Check size={12} style={{ color: W.wineGlow, flexShrink: 0 }} /> {f}
              </li>
            ))}
          </ul>

          {item.status === "live"
            ? <Btn size="lg" className="w-full justify-center">Proceed to Checkout <ArrowRight size={14} /></Btn>
            : <Btn size="lg" variant="outline" className="w-full justify-center">Join Waitlist <Send size={14} /></Btn>
          }
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// ─── Contact Modal ────────────────────────────────────────────────────────────
const ContactModal = ({ onClose }) => {
  const [name,  setName]  = useState("");
  const [email, setEmail] = useState("");
  const [msg,   setMsg]   = useState("");
  const [sent,  setSent]  = useState(false);

  const submit = async () => {
    if (!sanitizeInput(name) || !sanitizeInput(email) || !sanitizeInput(msg)) return;
    await new Promise((r) => setTimeout(r, 900));
    setSent(true);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        style={{ background: "rgba(11,11,15,0.88)", backdropFilter: "blur(10px)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 32, opacity: 0, scale: 0.94 }}
          animate={{ y: 0, opacity: 1, scale: 1, transition: { duration: 0.38, ease: EASE } }}
          exit={{ y: 16, opacity: 0, scale: 0.97 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-2xl p-8 relative"
          style={{
            background: W.card,
            border: `1px solid ${W.border}`,
            boxShadow: `0 40px 100px rgba(123,30,58,0.22), 0 0 0 1px ${W.border}`,
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-px rounded-t-2xl"
            style={{ background: `linear-gradient(to right, transparent, ${W.wineGlow}80, transparent)` }} />
          <ModalClose onClose={onClose} />

          <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
            style={{ background: `${W.wine}22`, border: `1px solid ${W.wine}44` }}>
            <Send size={17} style={{ color: W.cream }} />
          </div>

          {!sent ? (
            <>
              <h3 className="text-lg font-bold mb-1" style={{ color: W.cream }}>Contact Us</h3>
              <p className="text-xs mb-6 leading-relaxed" style={{ color: W.creamDim }}>
                We typically respond within 24 hours. All messages are encrypted.
              </p>
              <div className="space-y-3">
                <InputField label="Your Name" value={name} onChange={setName} placeholder="John Doe" required />
                <InputField label="Email" value={email} onChange={setEmail} type="email" placeholder="you@example.com" required />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest mb-1.5" style={{ color: W.creamDim }}>
                    Message <span style={{ color: W.wineGlow }}>*</span>
                  </p>
                  <textarea
                    rows={4} value={msg} onChange={(e) => setMsg(e.target.value)}
                    placeholder="How can we help?"
                    className="w-full rounded-xl px-4 py-2.5 text-sm outline-none resize-none"
                    style={{ background: W.bg, color: W.cream, border: `1px solid ${W.border}`, transition: "border-color 0.2s" }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = `${W.wine}70`)}
                    onBlur={(e) => (e.currentTarget.style.borderColor = W.border)}
                  />
                </div>
              </div>
              <Btn size="lg" onClick={submit} className="w-full justify-center mt-5">
                Send Message <ArrowRight size={14} />
              </Btn>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: `${W.wine}25`, border: `1px solid ${W.wine}50` }}>
                <Check size={22} style={{ color: W.cream }} />
              </div>
              <h3 className="text-base font-bold mb-1" style={{ color: W.cream }}>Message Sent</h3>
              <p className="text-xs" style={{ color: W.creamDim }}>We'll be in touch shortly.</p>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ─── Custom Agent Modal ───────────────────────────────────────────────────────
const CustomAgentModal = ({ onClose }) => {
  const [agentName, setAgentName] = useState("");
  const [agentDesc, setAgentDesc] = useState("");
  const [email,     setEmail]     = useState("");
  const [sent,      setSent]      = useState(false);
  const [loading,   setLoading]   = useState(false);

  const submit = async () => {
    if (!sanitizeInput(agentName) || !sanitizeInput(agentDesc) || !sanitizeInput(email)) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setSent(true);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        style={{ background: "rgba(11,11,15,0.9)", backdropFilter: "blur(12px)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 32, opacity: 0, scale: 0.94 }}
          animate={{ y: 0, opacity: 1, scale: 1, transition: { duration: 0.38, ease: EASE } }}
          exit={{ y: 16, opacity: 0, scale: 0.97 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-2xl p-8 relative"
          style={{
            background: `linear-gradient(160deg, ${W.wine}12 0%, ${W.card} 50%)`,
            border: `1px solid ${W.wine}40`,
            boxShadow: `0 40px 100px rgba(123,30,58,0.3), 0 0 0 1px ${W.wine}20`,
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-px rounded-t-2xl"
            style={{ background: `linear-gradient(to right, transparent, ${W.wineGlow}, transparent)` }} />
          <ModalClose onClose={onClose} />

          {!sent ? (
            <>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${W.wine}25`, border: `1px solid ${W.wine}50` }}>
                  <Sparkles size={18} style={{ color: W.cream }} />
                </div>
                <div>
                  <h3 className="text-lg font-bold" style={{ color: W.cream }}>Customize Your AI Agent</h3>
                  <p className="text-xs" style={{ color: W.creamDim }}>Tell us what you need — we'll build it for you.</p>
                </div>
              </div>

              <div className="space-y-4">
                <InputField label="Agent Name" value={agentName} onChange={setAgentName} placeholder="e.g. Sales Outreach Bot" required />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest mb-1.5" style={{ color: W.creamDim }}>
                    What Should It Do? <span style={{ color: W.wineGlow }}>*</span>
                  </p>
                  <textarea
                    rows={4} value={agentDesc} onChange={(e) => setAgentDesc(e.target.value)}
                    placeholder="Describe the tasks, workflows, or automations you want this agent to handle..."
                    className="w-full rounded-xl px-4 py-2.5 text-sm outline-none resize-none"
                    style={{ background: W.bg, color: W.cream, border: `1px solid ${W.border}`, transition: "border-color 0.2s" }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = `${W.wine}70`)}
                    onBlur={(e) => (e.currentTarget.style.borderColor = W.border)}
                  />
                </div>
                <InputField label="Your Email" value={email} onChange={setEmail} type="email" placeholder="you@example.com" required />
              </div>

              <p className="text-[10px] mt-3 mb-5" style={{ color: `${W.creamDim}60` }}>
                We'll review your request and reach out within 24 hours with a proposal.
              </p>

              <Btn size="lg" onClick={submit} disabled={loading} className="w-full justify-center">
                {loading ? (
                  <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}>
                    <Zap size={14} />
                  </motion.span>
                ) : (
                  <><Send size={14} /> Submit Request</>
                )}
              </Btn>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center py-6">
              <motion.div
                className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
                style={{ background: `${W.wine}25`, border: `1px solid ${W.wine}50` }}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <Check size={24} style={{ color: W.cream }} />
              </motion.div>
              <h3 className="text-lg font-bold mb-2" style={{ color: W.cream }}>Request Received!</h3>
              <p className="text-sm leading-relaxed" style={{ color: W.creamDim }}>
                We'll review your agent specs and get back to you within 24 hours.
              </p>
              <button onClick={onClose}
                className="mt-6 text-xs font-semibold underline underline-offset-2 transition-colors duration-200"
                style={{ color: W.wineGlow }}
                onMouseEnter={(e) => (e.currentTarget.style.color = W.cream)}
                onMouseLeave={(e) => (e.currentTarget.style.color = W.wineGlow)}
              >
                Close
              </button>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ─── Navbar ───────────────────────────────────────────────────────────────────
const Navbar = ({ onGetAccess, onContact }) => {
  const [scrolled,    setScrolled]    = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  const NAV_LINKS = [
    ["Marketplace", "marketplace", null],
    ["Access",      "access",      null],
    ["Contact Us",  null,          onContact],
  ];

  return (
    <motion.nav
      initial={{ y: -56, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: EASE }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={
        scrolled
          ? { background: `${W.bgAlt}f2`, backdropFilter: "blur(22px)", borderBottom: `1px solid ${W.border}`, boxShadow: "0 8px 48px rgba(0,0,0,0.55)" }
          : {}
      }
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-lg"
            style={{ background: `linear-gradient(135deg, ${W.wineMid}, ${W.wine})` }}>
            <Zap size={14} style={{ color: W.cream }} />
          </div>
          <span className="font-extrabold text-base tracking-tight" style={{ color: W.cream }}>
            MO<span style={{ color: W.wineGlow }}>JO</span>
          </span>
        </div>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(([label, id, action]) => (
            <button
              key={label}
              onClick={() => (action ? action() : scrollTo(id))}
              className="text-sm font-medium transition-colors duration-200"
              style={{ color: W.creamDim }}
              onMouseEnter={(e) => (e.currentTarget.style.color = W.cream)}
              onMouseLeave={(e) => (e.currentTarget.style.color = W.creamDim)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="hidden md:block">
          <Btn onClick={onGetAccess}>Get Access <ChevronRight size={13} /></Btn>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 transition-colors duration-200"
          style={{ color: W.creamDim }}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden px-6 pb-5"
            style={{ background: W.bgAlt, borderBottom: `1px solid ${W.border}` }}
          >
            {NAV_LINKS.map(([label, id, action]) => (
              <button
                key={label}
                onClick={() => { action ? action() : scrollTo(id); setMobileOpen(false); }}
                className="block w-full text-left py-3 text-sm font-medium transition-colors duration-200"
                style={{ color: W.creamDim, borderBottom: `1px solid ${W.border}` }}
              >
                {label}
              </button>
            ))}
            <Btn onClick={onGetAccess} className="mt-4 w-full justify-center">Get Access</Btn>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

// ─── Hero — 3D CyberOrb ───────────────────────────────────────────────────────
const CyberOrb = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    {/* Outer ring — slow rotate */}
    <motion.div
      className="absolute"
      style={{ top: "50%", left: "60%", translateX: "-50%", translateY: "-50%", width: 520, height: 520 }}
      animate={{ rotate: 360 }}
      transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
    >
      <svg width="520" height="520" viewBox="0 0 520 520" fill="none" style={{ opacity: 0.18 }}>
        <circle cx="260" cy="260" r="240" stroke={W.wineGlow} strokeWidth="1" strokeDasharray="6 14" />
        <circle cx="260" cy="260" r="200" stroke={W.cream}    strokeWidth="0.5" strokeDasharray="2 20" />
      </svg>
    </motion.div>

    {/* Middle ring — counter-rotate */}
    <motion.div
      className="absolute"
      style={{ top: "50%", left: "60%", translateX: "-50%", translateY: "-50%", width: 360, height: 360 }}
      animate={{ rotate: -360 }}
      transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
    >
      <svg width="360" height="360" viewBox="0 0 360 360" fill="none" style={{ opacity: 0.22 }}>
        <circle cx="180" cy="180" r="158" stroke={W.wine} strokeWidth="1.5" strokeDasharray="4 10" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * 2 * Math.PI;
          const x1 = 180 + 148 * Math.cos(angle);
          const y1 = 180 + 148 * Math.sin(angle);
          const x2 = 180 + 162 * Math.cos(angle);
          const y2 = 180 + 162 * Math.sin(angle);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={W.cream} strokeWidth="1.5" />;
        })}
      </svg>
    </motion.div>

    {/* Pulsing core glow */}
    <motion.div
      className="absolute rounded-full"
      style={{
        top: "50%", left: "60%", translateX: "-50%", translateY: "-50%",
        width: 200, height: 200,
        background: `radial-gradient(circle, ${W.wine}50 0%, ${W.wine}18 50%, transparent 75%)`,
        filter: "blur(20px)",
      }}
      animate={{ scale: [1, 1.18, 1], opacity: [0.6, 1, 0.6] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    />

    {/* Floating hex-shield */}
    <motion.div
      className="absolute"
      style={{ top: "50%", left: "60%", translateX: "-50%", translateY: "-50%", width: 140, height: 140 }}
      animate={{ y: [-8, 8, -8], rotateZ: [0, 4, 0, -4, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg width="140" height="140" viewBox="0 0 140 140" fill="none">
        <polygon points="70,8 122,38 122,102 70,132 18,102 18,38"
          stroke={W.wineGlow} strokeWidth="1.5" fill={`${W.wine}18`}
          style={{ filter: `drop-shadow(0 0 14px ${W.wine})` }} />
        <polygon points="70,24 108,46 108,94 70,116 32,94 32,46"
          stroke={W.cream} strokeWidth="0.6" fill="none" strokeOpacity="0.25" />
        <path d="M70 38 L91 47 L91 64 C91 77 81 87 70 91 C59 87 49 77 49 64 L49 47 Z"
          stroke={W.cream} strokeWidth="1.5" fill={`${W.wine}30`} strokeOpacity="0.8"
          style={{ filter: `drop-shadow(0 0 6px ${W.cream}60)` }} />
        <path d="M61 65 L67 72 L80 57" stroke={W.cream} strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.9" />
      </svg>
    </motion.div>

    {/* Scanline overlay */}
    <div className="absolute inset-0"
      style={{ background: `repeating-linear-gradient(0deg, transparent, transparent 3px, ${W.wine}04 3px, ${W.wine}04 4px)` }} />
  </div>
);

// ─── Hero ─────────────────────────────────────────────────────────────────────
const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y       = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section ref={ref} className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: W.bg }}>
      {/* Ambient glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] rounded-full pointer-events-none"
        style={{ background: `radial-gradient(ellipse, ${W.wine}1a 0%, ${W.wine}08 45%, transparent 70%)`, filter: "blur(90px)" }} />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: `radial-gradient(ellipse, ${W.wine}12 0%, transparent 70%)`, filter: "blur(110px)" }} />

      <CyberOrb />

      <motion.div style={{ y, opacity }} className="relative z-10 max-w-3xl mx-auto px-6 text-center">
        <motion.div variants={fadeUp(0.05)} initial="hidden" animate="visible">
          <SectionTag>AI Agents & Cybersecurity</SectionTag>
        </motion.div>

        <motion.h1
          variants={fadeUp(0.14)} initial="hidden" animate="visible"
          className="text-5xl sm:text-6xl md:text-[4.5rem] font-black leading-[1.04] tracking-tight mb-5"
          style={{ color: W.cream }}
        >
          MOJO – Smart AI Tools
          <br />
          <span style={{
            background: `linear-gradient(135deg, ${W.cream} 0%, ${W.wineGlow} 55%, ${W.wine} 100%)`,
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            &amp; Cyber Security
          </span>
        </motion.h1>

        <motion.p variants={fadeUp(0.24)} initial="hidden" animate="visible"
          className="text-lg md:text-xl max-w-xl mx-auto leading-relaxed mb-9"
          style={{ color: W.creamDim }}>
          Simple tools and powerful knowledge to save time, automate your work, and level up your skills.
        </motion.p>

        <motion.div variants={fadeUp(0.32)} initial="hidden" animate="visible"
          className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Btn size="lg" onClick={() => scrollTo("marketplace")}>Explore Products <ArrowRight size={16} /></Btn>
          <Btn size="lg" variant="outline" onClick={() => scrollTo("access")}>Get Access <ChevronRight size={16} /></Btn>
        </motion.div>

        <motion.div variants={fadeUp(0.42)} initial="hidden" animate="visible"
          className="mt-14 flex items-center justify-center gap-10">
          {[["2", "Products"], ["24h", "Support"], ["100%", "Secure"]].map(([val, label]) => (
            <div key={label} className="text-center">
              <div className="text-2xl font-black" style={{ color: W.cream }}>{val}</div>
              <div className="text-xs mt-0.5 tracking-wide" style={{ color: W.creamDim }}>{label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
};

// ─── Trust Bar ────────────────────────────────────────────────────────────────
const Trust = () => (
  <section className="py-12 px-6"
    style={{ background: W.bgAlt, borderTop: `1px solid ${W.border}`, borderBottom: `1px solid ${W.border}` }}>
    <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
      {TRUST_ITEMS.map(({ icon: Icon, title, desc }, i) => (
        <motion.div key={title}
          variants={fadeUp(i * 0.09)} initial="hidden" whileInView="visible" viewport={{ once: true }}
          className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${W.wine}18`, border: `1px solid ${W.wine}30` }}>
            <Icon size={17} style={{ color: W.wineGlow }} />
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: W.cream }}>{title}</div>
            <div className="text-xs leading-relaxed mt-0.5" style={{ color: W.creamDim }}>{desc}</div>
          </div>
        </motion.div>
      ))}
    </div>
  </section>
);

// ─── Product Card ─────────────────────────────────────────────────────────────
const ProductCard = ({ slot, index, onBuy, onCustom }) => {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const isSoon   = slot.status === "soon";
  const isCustom = slot.action === "custom";

  const handleCta = () => { if (isCustom) { onCustom(); return; } onBuy(slot); };
  const ctaLabel   = isCustom ? "Request Now" : isSoon ? "Notify Me" : "Buy Now";
  const ctaVariant = isCustom || isSoon ? "outline" : "wine";

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1, ease: EASE }}
    >
      <TiltCard className="h-full">
        <div
          className="relative h-full flex flex-col rounded-2xl p-6 overflow-hidden transition-shadow duration-300"
          style={{
            background: isCustom ? `linear-gradient(160deg, ${W.wine}18 0%, ${W.card} 55%)` : W.card,
            border: `1px solid ${isCustom ? W.wine + "40" : W.border}`,
            boxShadow: isCustom ? `0 0 40px ${W.wine}14` : "0 4px 24px rgba(0,0,0,0.4)",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.boxShadow = `0 12px 48px rgba(123,30,58,0.25), 0 0 0 1px ${W.wine}40`)}
          onMouseLeave={(e) => (e.currentTarget.style.boxShadow = isCustom ? `0 0 40px ${W.wine}14` : "0 4px 24px rgba(0,0,0,0.4)")}
        >
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: `linear-gradient(to right, transparent, ${W.wine}60, transparent)`, opacity: isCustom ? 0.9 : 0.5 }} />

          {isCustom && (
            <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest"
              style={{ background: `${W.wine}30`, color: W.cream, border: `1px solid ${W.wine}50` }}>
              Custom
            </div>
          )}

          {/* Icon area */}
          <div className="w-full h-32 rounded-xl mb-5 flex items-center justify-center relative overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${W.wine}18 0%, ${W.card} 80%)` }}>
            <slot.icon size={36} style={{ color: isSoon ? W.creamDim : W.cream, opacity: isSoon ? 0.4 : 0.75 }} />
            {isSoon && (
              <div className="absolute inset-0 flex items-center justify-center rounded-xl"
                style={{ background: `${W.card}cc`, backdropFilter: "blur(4px)" }}>
                <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
                  style={{ background: `${W.wine}25`, color: W.cream, border: `1px solid ${W.wine}35` }}>
                  Coming Soon
                </span>
              </div>
            )}
          </div>

          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] mb-2.5 w-fit"
            style={{ color: W.wineGlow }}>{slot.cat}</span>
          <h3 className="font-bold text-[15px] leading-snug mb-2" style={{ color: W.cream }}>{slot.label}</h3>
          <p className="text-xs leading-relaxed mb-5 flex-1" style={{ color: W.creamDim }}>{slot.sub}</p>

          <div className="flex items-center justify-between mt-auto">
            <span className="text-xl font-black" style={{ color: isSoon ? W.creamDim : W.cream }}>{slot.price}</span>
            <Btn size="sm" variant={ctaVariant} onClick={handleCta}>{ctaLabel}</Btn>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
};

// ─── Marketplace ──────────────────────────────────────────────────────────────
const Marketplace = ({ onBuy, onCustom }) => (
  <section id="marketplace" className="py-20 px-6" style={{ background: W.bg }}>
    <div className="max-w-6xl mx-auto">
      <motion.div variants={fadeUp()} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mb-12 text-center">
        <SectionTag>Our Products</SectionTag>
        <SectionHeading>What MOJO Offers</SectionHeading>
        <p className="mt-3 text-sm max-w-md mx-auto" style={{ color: W.creamDim }}>
          Two powerful products plus a custom agent service — everything you need to move faster and stay secure.
        </p>
      </motion.div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {SLOTS.map((slot, i) => (
          <ProductCard key={slot.label} slot={slot} index={i} onBuy={onBuy} onCustom={onCustom} />
        ))}
      </div>
    </div>
  </section>
);

// ─── Access / Newsletter ──────────────────────────────────────────────────────
const Access = () => {
  const [email,   setEmail]   = useState("");
  const [status,  setStatus]  = useState("idle");
  const [focused, setFocused] = useState(false);

  const handleSubmit = async () => {
    const clean = sanitizeInput(email);
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2500);
      return;
    }
    setStatus("loading");
    await new Promise((r) => setTimeout(r, 1100));
    setStatus("success");
    setEmail("");
  };

  return (
    <section id="access" className="py-20 px-6 relative overflow-hidden" style={{ background: W.bg }}>
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse 60% 60% at 50% 50%, ${W.wine}0d, transparent)` }} />
      <div className="max-w-xl mx-auto text-center relative z-10">
        <motion.div variants={fadeUp()} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <SectionTag>Stay Updated</SectionTag>
          <SectionHeading className="mb-3">Get MOJO Updates</SectionHeading>
          <p className="text-sm leading-relaxed mb-8" style={{ color: W.creamDim }}>
            New products, agent drops, and exclusive deals — straight to your inbox. No spam, ever.
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (status === "error") setStatus("idle"); }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="your@email.com"
              className="flex-1 rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200"
              style={{
                background: W.card,
                color: W.cream,
                border: `1px solid ${focused ? W.wine + "70" : W.border}`,
                boxShadow: focused ? `0 0 20px ${W.wine}18` : "none",
              }}
            />
            <Btn onClick={handleSubmit} disabled={status === "loading"}>
              {status === "loading" ? (
                <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}>
                  <Zap size={14} />
                </motion.span>
              ) : status === "success" ? (
                <><Check size={14} /> Done!</>
              ) : (
                <><Send size={13} /> Get Access</>
              )}
            </Btn>
          </div>

          <AnimatePresence>
            {status === "error" && (
              <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="text-xs mt-3" style={{ color: "#f87171" }}>
                Please enter a valid email address.
              </motion.p>
            )}
            {status === "success" && (
              <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="text-xs mt-3" style={{ color: W.cream }}>
                ✓ You're on the list. Welcome to MOJO.
              </motion.p>
            )}
          </AnimatePresence>

          <p className="text-xs mt-4" style={{ color: `${W.creamDim}60` }}>No spam. Unsubscribe anytime.</p>
        </motion.div>
      </div>
    </section>
  );
};

// ─── Footer ───────────────────────────────────────────────────────────────────
const Footer = () => (
  <footer id="contact" className="py-14 px-6"
    style={{ background: W.bgAlt, borderTop: `1px solid ${W.border}` }}>
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start justify-between gap-10 mb-10">
        <div className="max-w-xs">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${W.wineMid}, ${W.wine})` }}>
              <Zap size={13} style={{ color: W.cream }} />
            </div>
            <span className="font-extrabold text-base" style={{ color: W.cream }}>
              MO<span style={{ color: W.wineGlow }}>JO</span>
            </span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: `${W.creamDim}70` }}>
            Smart AI tools and cybersecurity knowledge for modern professionals.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-12 gap-y-6">
          {[
            { heading: "Products", links: ["AI Agents", "Cybersecurity Book", "Custom Agent", "Coming Soon"] },
            { heading: "Legal",    links: ["Privacy Policy", "Terms of Service", "Refund Policy"] },
            { heading: "Company",  links: ["About", "Blog", "Careers", "Contact Us"] },
          ].map(({ heading, links }) => (
            <div key={heading}>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-3"
                style={{ color: `${W.creamDim}55` }}>{heading}</p>
              <ul className="space-y-2">
                {links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-sm transition-colors duration-150"
                      style={{ color: `${W.creamDim}60` }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = W.creamDim)}
                      onMouseLeave={(e) => (e.currentTarget.style.color = `${W.creamDim}60`)}
                    >{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4"
        style={{ borderTop: `1px solid ${W.border}` }}>
        <p className="text-xs" style={{ color: `${W.creamDim}40` }}>
          © {new Date().getFullYear()} MOJO. All rights reserved.
        </p>
        <div className="flex items-center gap-2">
          {[Twitter, Github, Linkedin, Globe].map((Icon, i) => (
            <motion.a key={i} href="#" whileHover={{ scale: 1.12 }}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
              style={{ background: `${W.wine}14`, color: W.creamDim, border: `1px solid ${W.wine}20` }}
              onMouseEnter={(e) => { e.currentTarget.style.background = `${W.wine}2a`; e.currentTarget.style.color = W.cream; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = `${W.wine}14`; e.currentTarget.style.color = W.creamDim; }}
            >
              <Icon size={13} />
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  </footer>
);

// ─── App root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [modal,       setModal]       = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [customOpen,  setCustomOpen]  = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: W.bg }}>
      {/* Product detail modal */}
      <Modal item={modal} onClose={() => setModal(null)} />

      {/* Contact modal */}
      {contactOpen && <ContactModal onClose={() => setContactOpen(false)} />}

      {/* Custom agent modal */}
      {customOpen && <CustomAgentModal onClose={() => setCustomOpen(false)} />}

      <Navbar
        onGetAccess={() => document.getElementById("access")?.scrollIntoView({ behavior: "smooth" })}
        onContact={() => setContactOpen(true)}
      />
      <Hero />
      <Trust />
      <Marketplace
        onBuy={(slot) => setModal(slot)}
        onCustom={() => setCustomOpen(true)}
      />
      <Access />
      <Footer />
    </div>
  );
}
