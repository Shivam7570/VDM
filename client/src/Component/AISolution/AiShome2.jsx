import { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Settings,
  Check,
  Phone,
  PhoneOff,
  Send,
  Mail,
  Share2,
  MessageCircle,
  MessageSquare,
  FileText,
  UserPlus,
  MailCheck,
  Repeat,
  ThumbsUp,
  Plus,
  X,
  Bot,
  Activity
} from 'lucide-react';

export default function Aishome2() {
  // --- SECTION 1 STATE: CRM & Lead Management ---
  const [crmTab, setCrmTab] = useState('overview');
  const [selectedStage, setSelectedStage] = useState('New Lead');

  const pipelineStages = [
    { name: 'New Lead', count: 320, color: '#3B82F6', pct: 100 },
    { name: 'Contacted', count: 180, color: '#06B6D4', pct: 68 },
    { name: 'Qualified', count: 98, color: '#10B981', pct: 46 },
    { name: 'Proposal', count: 45, color: '#F59E0B', pct: 28 },
    { name: 'Won', count: 21, color: '#22C55E', pct: 16 },
  ];

  // --- SECTION 3 STATE: AI Calling & Voice Automation ---
  const [isCallActive, setIsCallActive] = useState(true);
  const [callSeconds, setCallSeconds] = useState(34);
  const [selectedCallBranch, setSelectedCallBranch] = useState('followup');

  useEffect(() => {
    if (!isCallActive) return;
    const timer = setInterval(() => {
      setCallSeconds((prev) => (prev >= 59 ? 12 : prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [isCallActive]);

  const formatTimer = (sec) => `00:${sec < 10 ? `0${sec}` : sec}`;

  const waveformHeights = [
    18, 32, 24, 46, 62, 38, 74, 52, 86, 44, 68, 92, 58, 36, 78, 64,
    48, 84, 70, 40, 56, 88, 62, 34, 72, 50, 42, 66, 30, 48, 22, 16
  ];

  // --- SECTION 2 STATE: AI Chatbot Development & Integration ---
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: 'Hi! How can I help you today?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [selectedFlowNode, setSelectedFlowNode] = useState('Ask Question');
  const [botName, setBotName] = useState('VDIGIMARKS Assistant');
  const [botCaption, setBotCaption] = useState('Instant AI Support');
  const [toggles, setToggles] = useState({
    leadCapture: true,
    emailNotifications: true,
    humanHandoff: true
  });

  const chatListRef = useRef(null);

  useEffect(() => {
    const el = chatListRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chatMessages]);

  const handleQuickReply = (topic) => {
    const userMsg = { sender: 'user', text: topic };
    let botReplyText =
      'We offer AI CRM, Automated Lead Management, AI Chatbots, AI Voice Calling, and Marketing Automation tailored to your business.';
    if (topic === 'Pricing details') {
      botReplyText =
        'Our AI Automation plans start with a free consultation and custom workflow demo. Would you like to book a walkthrough?';
    }
    setChatMessages((prev) => [
      ...prev,
      userMsg,
      { sender: 'bot', text: botReplyText }
    ]);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput('');
    setChatMessages((prev) => [
      ...prev,
      { sender: 'user', text },
      {
        sender: 'bot',
        text: 'Thanks for reaching out! An AI specialist has logged your inquiry in our CRM.'
      }
    ]);
  };

  // --- SECTION 4 STATE: Marketing Automation ---
  const [activeChannel, setActiveChannel] = useState('Email Campaigns');
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(1);

  const channels = [
    { name: 'Email Campaigns', icon: Mail, color: '#D97706', bg: '#FEF3C7' },
    { name: 'Social Media', icon: Share2, color: '#2563EB', bg: '#DBEAFE' },
    { name: 'WhatsApp', icon: MessageCircle, color: '#16A34A', bg: '#DCFCE7' },
    { name: 'SMS Notifications', icon: MessageSquare, color: '#0284C7', bg: '#E0F2FE' },
    { name: 'Web Forms', icon: FileText, color: '#4F46E5', bg: '#E0E7FF' }
  ];

  const workflowSteps = [
    { id: 0, label: 'New Lead', icon: UserPlus, ring: '#E6B85C' },
    { id: 1, label: 'Add to Workflow', icon: MailCheck, ring: '#F59E0B' },
    { id: 2, label: 'Nurture Sequence', icon: Repeat, ring: '#3B82F6' },
    { id: 3, label: 'Engage on Social', icon: ThumbsUp, ring: '#22C55E' }
  ];

  const toggleSwitch = (key) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="bg-transparent text-[#1E1C1A] font-sans selection:bg-[#C69749]/20 p-4 md:p-6 lg:p-8">
      <style>{`
        @keyframes pulseWave {
          0%, 100% { transform: scaleY(0.55); opacity: 0.65; }
          50% { transform: scaleY(1.08); opacity: 1; }
        }
        .wave-bar-active {
          animation: pulseWave 1.35s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes dashFlow {
          to { stroke-dashoffset: -24; }
        }
        .animate-dash {
          animation: dashFlow 1.2s linear infinite;
        }
      `}</style>

      {/* Main 2x2 Bento Grid Container */}
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* =====================================================================
            QUADRANT 1 (TOP-LEFT): 1. AI-Powered CRM & Lead Management Solutions
        ===================================================================== */}
        <section className="bg-[#0b0d14]/80 backdrop-blur-md border border-[#D4A449]/30 rounded-2xl p-5 shadow-[0_8px_28px_rgba(0,0,0,0.45)] flex flex-col justify-between">
          <h2 className="text-[19px] md:text-[21px] font-bold tracking-tight text-white mb-3.5">
            1. AI-Powered CRM &amp; Lead Management Solutions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1">
            {/* Sub-Card 1A: CRM Overview */}
            <div className="md:col-span-7 bg-[#FBF8F1] border border-[#E6DCCB] rounded-xl p-3.5 shadow-sm flex flex-col sm:flex-row gap-3.5">
              {/* Mini CRM App Window */}
              <div className="sm:w-[54%] bg-white border border-[#EAE2D3] rounded-lg shadow-xs overflow-hidden flex min-h-[188px]">
                {/* Dark Charcoal Sidebar */}
                <div className="w-8 bg-[#25221E] flex flex-col items-center py-2.5 gap-3 text-[#A89F91] shrink-0">
                  <div className="w-4 h-4 rounded-full bg-[#C69749] flex items-center justify-center text-[8px] font-bold text-white">
                    V
                  </div>
                  <button
                    type="button"
                    onClick={() => setCrmTab('overview')}
                    title="CRM Overview"
                    aria-label="CRM Overview"
                    aria-pressed={crmTab === 'overview'}
                    className={`p-1 rounded transition cursor-pointer ${
                      crmTab === 'overview'
                        ? 'bg-[#C69749]/25 text-[#E5C17B]'
                        : 'hover:text-white'
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCrmTab('segments')}
                    title="Smart Segmentation"
                    aria-label="Smart Segmentation"
                    aria-pressed={crmTab === 'segments'}
                    className={`p-1 rounded transition cursor-pointer ${
                      crmTab === 'segments'
                        ? 'bg-[#C69749]/25 text-[#E5C17B]'
                        : 'hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                  </button>
                  <BarChart3 className="w-3.5 h-3.5 opacity-70" />
                  <Settings className="w-3.5 h-3.5 opacity-70 mt-auto" />
                </div>

                {/* CRM Main Content */}
                <div className="flex-1 p-2.5 flex flex-col justify-between bg-[#FDFBF7]">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-semibold text-[#1E1C1A]">
                        {crmTab === 'overview' ? 'CRM Overview' : 'Segment Insights'}
                      </span>
                      <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#F4EAD5] text-[#9A7228] font-medium">
                        Live Sync
                      </span>
                    </div>

                    {/* 3 KPI Boxes */}
                    <div className="grid grid-cols-3 gap-1.5 mb-2.5">
                      <div className="bg-white border border-[#ECE4D5] rounded p-1.5">
                        <div className="text-[7px] text-[#7A7267]">Total Leads</div>
                        <div className="text-[11px] font-bold text-[#1E1C1A]">
                          {crmTab === 'overview' ? '1,248' : '940'}
                        </div>
                      </div>
                      <div className="bg-white border border-[#ECE4D5] rounded p-1.5">
                        <div className="text-[7px] text-[#7A7267]">New Leads</div>
                        <div className="text-[11px] font-bold text-[#1E1C1A]">
                          {crmTab === 'overview' ? '368' : '284'}
                        </div>
                      </div>
                      <div className="bg-white border border-[#ECE4D5] rounded p-1.5">
                        <div className="text-[7px] text-[#7A7267]">Won Deals</div>
                        <div className="text-[11px] font-bold text-[#1E1C1A]">
                          {crmTab === 'overview' ? '142' : '118'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mini Area Chart + Donut Chart */}
                  <div className="grid grid-cols-12 gap-1.5 items-center pt-1 border-t border-[#F0E8D9]">
                    <div className="col-span-7 bg-white border border-[#ECE4D5] rounded p-1.5">
                      <svg viewBox="0 0 100 38" className="w-full h-9 overflow-visible">
                        <defs>
                          <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#D4A44C" stopOpacity="0.45" />
                            <stop offset="100%" stopColor="#D4A44C" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0,32 Q18,28 32,20 T62,15 T100,6 L100,38 L0,38 Z"
                          fill="url(#goldArea)"
                        />
                        <path
                          d="M0,32 Q18,28 32,20 T62,15 T100,6"
                          fill="none"
                          stroke="#C69749"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                    <div className="col-span-5 flex justify-center">
                      <svg viewBox="0 0 36 36" className="w-11 h-11 -rotate-90">
                        <circle
                          cx="18"
                          cy="18"
                          r="12"
                          fill="none"
                          stroke="#E8DFCE"
                          strokeWidth="5.5"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="12"
                          fill="none"
                          stroke="#C69749"
                          strokeWidth="5.5"
                          strokeDasharray="44 100"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="12"
                          fill="none"
                          stroke="#4A6B82"
                          strokeWidth="5.5"
                          strokeDasharray="24 100"
                          strokeDashoffset="-44"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Text & Gold Checkmarks */}
              <div className="sm:w-[46%] flex flex-col justify-center">
                <h3 className="text-[13.5px] font-bold leading-snug text-[#1E1C1A] mb-2.5">
                  AI CRM Solutions to Simplify Customer Relationship Management
                </h3>
                <ul className="space-y-2 text-[11.5px] text-[#5C554B]">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Centralized customer data</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Smart segmentation</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>360° customer view</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Sub-Card 1B: Lead Pipeline */}
            <div className="md:col-span-5 bg-[#FBF8F1] border border-[#E6DCCB] rounded-xl p-3.5 shadow-sm flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3">
              {/* Lead Pipeline Widget */}
              <div className="lg:w-[50%] bg-white border border-[#EAE2D3] rounded-lg p-2.5 shadow-xs flex flex-col justify-between">
                <div className="text-[10px] font-semibold text-[#1E1C1A] mb-1.5">
                  Lead Pipeline
                </div>
                <div className="space-y-1.5">
                  {pipelineStages.map((stage) => {
                    const active = selectedStage === stage.name;
                    return (
                      <button
                        type="button"
                        key={stage.name}
                        aria-pressed={active}
                        onClick={() => setSelectedStage(stage.name)}
                        className={`w-full text-left px-1.5 py-1 rounded transition flex items-center justify-between text-[10px] cursor-pointer ${
                          active
                            ? 'bg-[#F8F1E3] font-semibold text-[#1E1C1A]'
                            : 'hover:bg-[#FAF6EE] text-[#5C554B]'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: stage.color }}
                          />
                          {stage.name}
                        </span>
                        <span className="font-bold text-[#1E1C1A]">{stage.count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Text & Bullets */}
              <div className="lg:w-[50%] flex flex-col justify-center">
                <h3 className="text-[13.5px] font-bold leading-snug text-[#1E1C1A] mb-2">
                  Automated Lead Management for Better Lead Conversion
                </h3>
                <ul className="space-y-1.5 text-[11px] text-[#5C554B]">
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Auto lead capture</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Lead assignment</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Automated follow-ups</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Sales stage tracking</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            QUADRANT 2 (TOP-RIGHT): 2. AI Chatbot Development & Integration Services
        ===================================================================== */}
        <section className="bg-[#0b0d14]/80 backdrop-blur-md border border-[#D4A449]/30 rounded-2xl p-5 shadow-[0_8px_28px_rgba(0,0,0,0.45)] flex flex-col justify-between">
          <h2 className="text-[19px] md:text-[21px] font-bold tracking-tight text-white mb-3.5">
            2. AI Chatbot Development &amp; Integration Services
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1">
            {/* Sub-Card 2A: AI Chatbots for Smarter Customer Engagement */}
            <div className="md:col-span-6 bg-[#FBF8F1] border border-[#E6DCCB] rounded-xl p-3.5 shadow-sm flex flex-col sm:flex-row gap-3">
              {/* Interactive Chat Widget */}
              <div className="sm:w-[53%] bg-white border border-[#EAE2D3] rounded-lg p-2.5 shadow-xs flex flex-col justify-between min-h-[210px]">
                <div
                  ref={chatListRef}
                  className="space-y-2 overflow-y-auto max-h-[145px] pr-0.5"
                >
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-1.5 ${
                        msg.sender === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {msg.sender === 'bot' && (
                        <div className="w-5 h-5 rounded-full bg-[#C69749] text-white flex items-center justify-center shrink-0 mt-0.5">
                          <Bot className="w-3 h-3" />
                        </div>
                      )}
                      <div
                        className={`px-2 py-1.5 rounded-lg text-[10px] leading-snug max-w-[82%] ${
                          msg.sender === 'bot'
                            ? 'bg-[#FAF5EB] border border-[#EADFC9] text-[#1E1C1A]'
                            : 'bg-[#DCE7F7] text-[#1E293B] font-medium'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}

                  {/* Quick Reply Pills */}
                  <div className="flex flex-col items-end gap-1 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleQuickReply('Tell me about services')}
                      className="px-2.5 py-1 rounded-md bg-[#D5E2F5] hover:bg-[#C3D5F0] text-[#1E3A5F] text-[9.5px] font-medium transition cursor-pointer"
                    >
                      Tell me about services
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickReply('Pricing details')}
                      className="px-2.5 py-1 rounded-md bg-[#D5E2F5] hover:bg-[#C3D5F0] text-[#1E3A5F] text-[9.5px] font-medium transition cursor-pointer"
                    >
                      Pricing details
                    </button>
                  </div>
                </div>

                {/* Chat Input Bar */}
                <form
                  onSubmit={handleSendMessage}
                  className="mt-2 pt-1.5 border-t border-[#F0E8D9] flex items-center gap-1"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your message..."
                    aria-label="Chat message"
                    className="flex-1 min-w-0 text-[10px] bg-[#FAF7F0] border border-[#E6DCCB] rounded px-2 py-1 text-[#1E1C1A] focus:outline-none focus:border-[#C69749]"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="w-6 h-6 rounded-full bg-[#4A72B8] hover:bg-[#3B5E9C] text-white flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Send className="w-2.5 h-2.5" />
                  </button>
                </form>
              </div>

              {/* Right Text & Bullets */}
              <div className="sm:w-[47%] flex flex-col justify-center">
                <h3 className="text-[13.5px] font-bold leading-snug text-[#1E1C1A] mb-2.5">
                  AI Chatbots for Smarter Customer Engagement
                </h3>
                <ul className="space-y-2 text-[11px] text-[#5C554B]">
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Instant customer responses</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Lead capture &amp; qualification</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>FAQ automation</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Multi-channel support</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Sub-Card 2B: AI Chatbot Demo, Configuration & Setup */}
            <div className="md:col-span-6 bg-[#FBF8F1] border border-[#E6DCCB] rounded-xl p-3.5 shadow-sm flex flex-col sm:flex-row gap-3">
              {/* Left Conversation Flowchart */}
              <div className="sm:w-[45%] flex flex-col items-center justify-between py-1">
                <button
                  type="button"
                  aria-pressed={selectedFlowNode === 'Welcome Message'}
                  onClick={() => setSelectedFlowNode('Welcome Message')}
                  className={`px-3 py-1 rounded text-[10px] font-semibold border transition cursor-pointer ${
                    selectedFlowNode === 'Welcome Message'
                      ? 'bg-[#D6E8D5] border-[#8FBC8F] text-[#1E4620]'
                      : 'bg-[#E5F0E4] border-[#C5DEC4] text-[#2D5A2E]'
                  }`}
                >
                  Welcome Message
                </button>
                <div className="h-3 w-px bg-[#C69749]" />
                <button
                  type="button"
                  aria-pressed={selectedFlowNode === 'Ask Question'}
                  onClick={() => setSelectedFlowNode('Ask Question')}
                  className={`px-3 py-1 rounded text-[10px] font-semibold border transition cursor-pointer ${
                    selectedFlowNode === 'Ask Question'
                      ? 'bg-[#DCE8F8] border-[#7FA8E0] text-[#1E3A8A]'
                      : 'bg-[#EBF2FC] border-[#C7DAF5] text-[#2B4C7E]'
                  }`}
                >
                  Ask Question
                </button>

                {/* Split Branches */}
                <div className="w-full flex items-center justify-between gap-1.5 my-1">
                  <button
                    type="button"
                    aria-pressed={selectedFlowNode === 'FAQs'}
                    onClick={() => setSelectedFlowNode('FAQs')}
                    className={`flex-1 py-1 rounded text-[9.5px] font-medium border text-center transition cursor-pointer ${
                      selectedFlowNode === 'FAQs'
                        ? 'bg-[#F3E8D2] border-[#C69749] text-[#1E1C1A]'
                        : 'bg-white border-[#E2D9C8] text-[#5C554B]'
                    }`}
                  >
                    FAQs
                  </button>
                  <button
                    type="button"
                    aria-pressed={selectedFlowNode === 'Lead Capture'}
                    onClick={() => setSelectedFlowNode('Lead Capture')}
                    className={`flex-1 py-1 rounded text-[9.5px] font-medium border text-center transition cursor-pointer ${
                      selectedFlowNode === 'Lead Capture'
                        ? 'bg-[#F3E8D2] border-[#C69749] text-[#1E1C1A]'
                        : 'bg-white border-[#E2D9C8] text-[#5C554B]'
                    }`}
                  >
                    Lead Capture
                  </button>
                </div>

                <div className="h-3 w-px bg-[#C69749]" />
                <div className="px-4 py-1 rounded bg-[#FBE5E3] border border-[#F0C2BE] text-[#8E2822] text-[10px] font-semibold">
                  End
                </div>
              </div>

              {/* Right Configuration Panel */}
              <div className="sm:w-[55%] flex flex-col justify-between">
                <div>
                  <h3 className="text-[13.5px] font-bold leading-snug text-[#1E1C1A]">
                    AI Chatbot Demo, Configuration &amp; Setup
                  </h3>
                  <div className="text-[10.5px] text-[#7A7267] mt-0.5 mb-2">
                    Node: <span className="font-semibold text-[#9A7228]">{selectedFlowNode}</span>
                  </div>
                </div>

                <div className="bg-white border border-[#EAE2D3] rounded-lg p-2.5 space-y-2 shadow-xs">
                  <div className="flex items-center justify-between gap-1.5">
                    <label htmlFor="ai-bot-name" className="text-[10px] font-medium text-[#5C554B]">
                      Bot Name
                    </label>
                    <input
                      id="ai-bot-name"
                      type="text"
                      value={botName}
                      onChange={(e) => setBotName(e.target.value)}
                      className="w-[108px] text-[9.5px] bg-[#FAF6EE] border border-[#E6DCCB] rounded px-1.5 py-0.5 text-[#1E1C1A] focus:outline-none focus:border-[#C69749]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1.5">
                    <label htmlFor="ai-bot-caption" className="text-[10px] font-medium text-[#5C554B]">
                      Welcome Caption
                    </label>
                    <input
                      id="ai-bot-caption"
                      type="text"
                      value={botCaption}
                      onChange={(e) => setBotCaption(e.target.value)}
                      className="w-[108px] text-[9.5px] bg-[#FAF6EE] border border-[#E6DCCB] rounded px-1.5 py-0.5 text-[#1E1C1A] focus:outline-none focus:border-[#C69749]"
                    />
                  </div>

                  {/* 3 Forest-Green Toggle Rows */}
                  {[
                    { key: 'leadCapture', label: 'Lead Capture' },
                    { key: 'emailNotifications', label: 'Email Notifications' },
                    { key: 'humanHandoff', label: 'Human Handoff' }
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between pt-0.5"
                    >
                      <span className="text-[10.5px] font-medium text-[#1E1C1A]">
                        {item.label}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={toggles[item.key]}
                        onClick={() => toggleSwitch(item.key)}
                        aria-label={`Toggle ${item.label}`}
                        className={`w-8 h-4 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
                          toggles[item.key] ? 'bg-[#2E6F40] justify-end' : 'bg-[#D6CFC2] justify-start'
                        }`}
                      >
                        <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            QUADRANT 3 (BOTTOM-LEFT): 3. AI Calling & Voice Automation Solutions
        ===================================================================== */}
        <section className="bg-[#0b0d14]/80 backdrop-blur-md border border-[#D4A449]/30 rounded-2xl p-5 shadow-[0_8px_28px_rgba(0,0,0,0.45)] flex flex-col justify-between">
          <h2 className="text-[19px] md:text-[21px] font-bold tracking-tight text-white mb-3.5">
            3. AI Calling &amp; Voice Automation Solutions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1">
            {/* Sub-Card 3A: AI Calling Solutions for Automated Business Communication */}
            <div className="md:col-span-6 bg-[#FBF8F1] border border-[#E6DCCB] rounded-xl p-3.5 shadow-sm flex flex-col justify-between">
              <h3 className="text-[13.5px] font-bold leading-snug text-[#1E1C1A] mb-2.5">
                AI Calling Solutions for Automated Business Communication
              </h3>

              <div className="bg-white border border-[#EAE2D3] rounded-xl p-3 shadow-xs flex items-center justify-between gap-2.5">
                {/* Left Agent Portrait Card */}
                <div className="bg-[#FAF6EE] border border-[#EAE2D3] rounded-lg p-2 flex flex-col gap-2 w-[108px] shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#C69749] to-[#8C6422] text-white flex items-center justify-center text-[10px] font-bold shadow-xs shrink-0">
                      AI
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-[#1E1C1A] leading-tight truncate">
                        AI Assistant
                      </div>
                      <div className="text-[9px] text-[#C69749] font-medium">
                        {isCallActive ? 'Speaking...' : 'Standby'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white border border-[#E6DCCB] rounded px-1.5 py-1 text-[9px] text-[#5C554B]">
                    <Phone className="w-2.5 h-2.5 text-[#C69749] shrink-0" />
                    <span className="truncate">Voice Agent</span>
                  </div>
                </div>

                {/* Right Golden Soundwave + Timer + Hangup Button */}
                <div className="flex-1 min-w-0 flex flex-col items-center justify-center overflow-hidden">
                  <div className="h-12 flex items-center justify-center gap-[2px] w-full overflow-hidden">
                    {waveformHeights.map((h, i) => (
                      <span
                        key={i}
                        style={{
                          height: `${Math.max(12, h * 0.48)}px`,
                          animationDelay: `${(i % 7) * 0.14}s`
                        }}
                        className={`flex-1 min-w-[1px] max-w-[2.5px] rounded-full bg-[#C69749] transition-all ${
                          isCallActive ? 'wave-bar-active' : 'opacity-35 scale-y-50'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="w-full flex items-center justify-between mt-2 pt-1.5 border-t border-[#F2ECE0] px-1">
                    <span className="text-[11px] font-semibold tabular-nums text-[#5C554B]">
                      {formatTimer(callSeconds)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsCallActive(!isCallActive)}
                      title={isCallActive ? 'End Call Simulation' : 'Start Call Simulation'}
                      aria-label={isCallActive ? 'End Call Simulation' : 'Start Call Simulation'}
                      aria-pressed={isCallActive}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-white shadow-sm transition cursor-pointer ${
                        isCallActive
                          ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                          : 'bg-[#16A34A] hover:bg-[#15803D]'
                      }`}
                    >
                      {isCallActive ? (
                        <PhoneOff className="w-3.5 h-3.5" />
                      ) : (
                        <Phone className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Sub-Card 3B: AI Calling Workflow Testing & Optimization */}
            <div className="md:col-span-6 bg-[#FBF8F1] border border-[#E6DCCB] rounded-xl p-3.5 shadow-sm flex flex-col justify-between">
              <h3 className="text-[13.5px] font-bold leading-snug text-[#1E1C1A] mb-2">
                AI Calling Workflow Testing &amp; Optimization
              </h3>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 flex-1">
                {/* Left Bullets */}
                <ul className="sm:w-[44%] w-full space-y-1.5 text-[11px] text-[#5C554B]">
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Workflow testing</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Response handling</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Call status tracking</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C69749] shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>Follow-up automation</span>
                  </li>
                </ul>

                {/* Right Mini Branching Flowchart */}
                <div className="sm:w-[56%] w-full bg-white border border-[#EAE2D3] rounded-lg p-2.5 flex flex-col items-center justify-center gap-2 relative">
                  {/* Top Node */}
                  <div className="px-3 py-1 rounded bg-[#E3EFE3] border border-[#BDD6BD] text-[#264D26] text-[10px] font-semibold">
                    Dial Lead
                  </div>

                  {/* Connector & Decision Icons */}
                  <div className="w-full flex items-center justify-between px-2">
                    <div className="h-4 border-l border-dashed border-[#C69749] ml-5" />
                    <button
                      type="button"
                      aria-pressed={selectedCallBranch === 'followup'}
                      aria-label="Select Positive Follow-up Branch"
                      onClick={() => setSelectedCallBranch('followup')}
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] transition cursor-pointer ${
                        selectedCallBranch === 'followup'
                          ? 'bg-[#2563EB] ring-2 ring-[#2563EB]/30'
                          : 'bg-[#93C5FD]'
                      }`}
                      title="Positive Branch"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                    <div className="px-2 py-1 rounded bg-[#F5F2EB] border border-[#DFD6C5] text-[9.5px] font-medium text-[#1E1C1A] text-center leading-tight">
                      Schedule
                      <br />
                      Follow-up
                    </div>
                  </div>

                  {/* Bottom Row */}
                  <div className="w-full flex items-center justify-between gap-1">
                    <div className="px-2 py-1 rounded bg-[#FBE9E7] border border-[#F2C6C2] text-[#8E2822] text-[9.5px] font-medium">
                      Not Interested
                    </div>
                    <button
                      type="button"
                      aria-pressed={selectedCallBranch === 'nurture'}
                      aria-label="Select Nurture Branch"
                      onClick={() => setSelectedCallBranch('nurture')}
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] shrink-0 transition cursor-pointer ${
                        selectedCallBranch === 'nurture'
                          ? 'bg-[#DC2626] ring-2 ring-[#DC2626]/30'
                          : 'bg-[#FCA5A5]'
                      }`}
                      title="Nurture Branch"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                    <div className="px-2 py-1 rounded bg-[#EEF2F6] border border-[#D4DEE8] text-[#334155] text-[9.5px] font-medium text-center leading-tight">
                      Add to Nurture
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            QUADRANT 4 (BOTTOM-RIGHT): 4. AI-Powered Marketing Automation Services
        ===================================================================== */}
        <section className="bg-[#0b0d14]/80 backdrop-blur-md border border-[#D4A449]/30 rounded-2xl p-5 shadow-[0_8px_28px_rgba(0,0,0,0.45)] flex flex-col justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider font-semibold text-[#E5C17B] mb-0.5">
              Omnichannel Growth Engine
            </div>
            <h2 className="text-[19px] md:text-[21px] font-bold tracking-tight text-white mb-3.5">
              4. AI-Powered Marketing Automation Services
            </h2>
          </div>

          <div className="bg-[#FBF8F1] border border-[#E6DCCB] rounded-xl p-3.5 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4 flex-1">
            {/* Left Stack: 5 Channel Pills */}
            <div className="w-full lg:w-[27%] space-y-1.5">
              {channels.map((ch) => {
                const Icon = ch.icon;
                const isSelected = activeChannel === ch.name;
                return (
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    key={ch.name}
                    onClick={() => setActiveChannel(ch.name)}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-white border-[#C69749] shadow-xs font-semibold text-[#1E1C1A]'
                        : 'bg-white/75 border-[#EAE2D3] hover:bg-white text-[#5C554B]'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded flex items-center justify-center shrink-0"
                      style={{ backgroundColor: ch.bg, color: ch.color }}
                    >
                      <Icon className="w-3 h-3" />
                    </span>
                    <span className="text-[10.5px] truncate">{ch.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Center Horizontal 4-Node Workflow Pipeline */}
            <div className="w-full lg:w-[41%] flex flex-col items-center justify-center py-2">
              <div className="text-[9.5px] font-medium text-[#8C7B65] mb-3">
                Source: <span className="font-semibold text-[#1E1C1A]">{activeChannel}</span>
              </div>

              <div className="w-full flex items-start justify-between relative px-1">
                {/* Connecting Golden Dashed Line */}
                <svg
                  aria-hidden="true"
                  className="absolute top-5 left-6 right-6 w-[calc(100%-3rem)] h-2 pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <line
                    x1="0"
                    y1="4"
                    x2="100%"
                    y2="4"
                    stroke="#C69749"
                    strokeWidth="1.75"
                    strokeDasharray="4 4"
                    className="animate-dash"
                  />
                </svg>

                {workflowSteps.map((step) => {
                  const StepIcon = step.icon;
                  const active = activeWorkflowStep === step.id;
                  return (
                    <button
                      type="button"
                      aria-pressed={active}
                      key={step.id}
                      onClick={() => setActiveWorkflowStep(step.id)}
                      className="relative z-10 flex flex-1 min-w-0 flex-col items-center text-center group cursor-pointer px-0.5"
                    >
                      <div
                        className={`w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 ${
                          active ? 'ring-2 ring-[#C69749] scale-105' : 'border border-[#E5DAC6]'
                        }`}
                      >
                        <StepIcon className="w-4 h-4" style={{ color: step.ring }} />
                      </div>
                      <span
                        className={`mt-1.5 text-[9.5px] leading-tight ${
                          active ? 'font-bold text-[#1E1C1A]' : 'font-medium text-[#5C554B]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Card: Campaign Analytics */}
            <div className="w-full lg:w-[32%] bg-white border border-[#EAE2D3] rounded-xl p-3 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-[#1E1C1A]">
                  Campaign Analytics
                </span>
                <Activity className="w-3.5 h-3.5 text-[#C69749]" />
              </div>

              {/* Smooth Golden Line Chart */}
              <div className="my-1.5 bg-[#FDFBF7] border border-[#F2ECE0] rounded-lg p-2">
                <svg viewBox="0 0 140 46" className="w-full h-12 overflow-visible">
                  <defs>
                    <linearGradient id="campaignFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C69749" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#C69749" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,38 C20,34 28,22 45,25 C62,28 72,14 90,17 C108,20 120,6 140,9 L140,46 L0,46 Z"
                    fill="url(#campaignFill)"
                  />
                  <path
                    d="M0,38 C20,34 28,22 45,25 C62,28 72,14 90,17 C108,20 120,6 140,9"
                    fill="none"
                    stroke="#C69749"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="90" cy="17" r="2.8" fill="#C69749" />
                  <circle cx="140" cy="9" r="3" fill="#C69749" />
                </svg>
              </div>

              {/* 3 Bottom Metric Boxes */}
              <div className="grid grid-cols-3 gap-1.5 mt-1">
                <div className="bg-[#FAF6EE] border border-[#ECE4D5] rounded p-1.5 text-center">
                  <div className="text-[7.5px] text-[#7A7267]">Total Sent</div>
                  <div className="text-[11px] font-bold text-[#1E1C1A]">12,458</div>
                </div>
                <div className="bg-[#FAF6EE] border border-[#ECE4D5] rounded p-1.5 text-center">
                  <div className="text-[7.5px] text-[#7A7267]">Open Rate</div>
                  <div className="text-[11px] font-bold text-[#1E1C1A]">38.6%</div>
                </div>
                <div className="bg-[#FAF6EE] border border-[#ECE4D5] rounded p-1.5 text-center">
                  <div className="text-[7.5px] text-[#7A7267]">Click Rate</div>
                  <div className="text-[11px] font-bold text-[#1E1C1A]">12.4%</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}