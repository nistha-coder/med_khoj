import React, { useState, useRef, useEffect, useCallback } from 'react';
import MedicineCard from '../components/MedicineCard';
import ReminderModal from '../components/ReminderModal';
import { searchMedicine, scanImage } from '../utils/api';

const CHIPS = [
  'Crocin 500mg', 'Augmentin 625mg', 'Pantoprazole 40mg',
  'Dolo 650mg', 'Metformin 500mg', 'Cetirizine 10mg',
];

const MOCK_MEDICINES = [
  'Crocin 500mg', 'Augmentin 625mg', 'Pantoprazole 40mg',
  'Dolo 650mg', 'Metformin 500mg', 'Cetirizine 10mg',
  'Azithromycin 500mg', 'Combiflam', 'Omeprazole 20mg',
];

const TYPING_DELAY = 800;

let msgIdCounter = 0;
function makeId() { return ++msgIdCounter; }
function getTime() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function MockNoticeBanner() {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
      border: '1.5px solid #fcd34d',
      borderRadius: 12,
      padding: '12px 16px',
      marginBottom: 4,
      fontFamily: 'Inter, sans-serif',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
        <span style={{ fontSize: 16 }}>🧪</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#92400e' }}>Demo mode — mock data</span>
        <span style={{ fontSize: 11, padding: '2px 8px', background: '#fde68a', color: '#78350f', borderRadius: 20, fontWeight: 600, border: '1px solid #fbbf24' }}>MVP</span>
      </div>
      <div style={{ fontSize: 12, color: '#78350f', lineHeight: 1.6, marginBottom: 10 }}>
        This demo uses pre-loaded medicine data (no API needed). Try any of these medicines to see comparisons:
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {MOCK_MEDICINES.map((m) => (
          <span key={m} style={{ fontSize: 11, padding: '3px 10px', background: '#fff', color: '#92400e', borderRadius: 20, border: '1px solid #fcd34d', fontWeight: 500 }}>
            💊 {m}
          </span>
        ))}
      </div>
      <div style={{ fontSize: 11, color: '#a16207', marginTop: 9, borderTop: '1px solid #fde68a', paddingTop: 8 }}>
        Any other medicine typed will return a generic fallback response.
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [reminderFor, setReminderFor] = useState(null);
  const chatRef = useRef(null);
  const fileRef = useRef(null);
  const inputRef = useRef(null);

  const scroll = () => setTimeout(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, 60);

  const addMsg = useCallback((msg) => {
    setMessages((prev) => [...prev, { ...msg, id: makeId(), time: getTime() }]);
    scroll();
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => addMsg({ role: 'bot', type: 'text', content: "Hi! I'm your medicine assistant 👋" }), 0);
    const t2 = setTimeout(() => addMsg({ role: 'bot', type: 'text', content: "Search any medicine to instantly find cheaper alternatives with the exact same composition." }), 600);
    const t3 = setTimeout(() => addMsg({ role: 'bot', type: 'notice' }), 1200);
    const t4 = setTimeout(() => addMsg({ role: 'bot', type: 'text', content: "Tap any chip below or type a medicine name to get started!" }), 1800);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, [addMsg]);

  const fetchMedicine = async (name) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, TYPING_DELAY));
    try {
      const { data } = await searchMedicine(name);
      if (data && data.data) {
        addMsg({ role: 'bot', type: 'medicine', medicineData: data.data });
      } else {
        addMsg({ role: 'bot', type: 'text', content: "Couldn't find that medicine. Try one of the medicines listed in the notice above!" });
      }
    } catch (e) {
      const msg = e.response?.data?.message || e.message || '';
      if (false) {
        // unreachable
      } else {
        addMsg({ role: 'bot', type: 'text', content: "Couldn't load medicine data. Please try again." });
      }
    }
    setLoading(false);
    setTimeout(() => inputRef.current && inputRef.current.focus(), 100);
  };

  const handleSend = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput('');
    addMsg({ role: 'user', type: 'text', content: q });
    await fetchMedicine(q);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleChip = (name) => {
    if (loading) return;
    addMsg({ role: 'user', type: 'text', content: name });
    fetchMedicine(name);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || loading) return;
    const previewUrl = URL.createObjectURL(file);
    addMsg({ role: 'user', type: 'image', content: previewUrl });
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await scanImage(formData);
      if (data.medicines && data.medicines.length > 0) {
        addMsg({ role: 'bot', type: 'text', content: `Found ${data.medicines.length} medicine(s): ${data.medicines.join(', ')}. Fetching alternatives...` });
        for (const med of data.medicines) await fetchMedicine(med);
      } else {
        addMsg({ role: 'bot', type: 'text', content: "Couldn't read medicine names from the image. Try typing the name manually." });
        setLoading(false);
      }
    } catch {
      addMsg({ role: 'bot', type: 'text', content: 'Image scan failed. Please type the medicine name instead.' });
      setLoading(false);
    }
    e.target.value = '';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#f5f6fa', fontFamily: 'Inter, sans-serif' }}>
      <style>{`
        @keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .msg-bubble { animation: fadeIn 0.25s ease; }
        .typing-dot { width:8px;height:8px;background:#c7cdd6;border-radius:50%;animation:bounce 1.2s infinite; }
        .chip-btn:hover:not(:disabled) { background:#eff6ff !important; border-color:#1a6ef0 !important; color:#1a6ef0 !important; }
        .send-btn:hover:not(:disabled) { background:#155ecb !important; }
        .upload-btn:hover { background:#f0f4ff !important; border-color:#93b4f5 !important; }
        .chat-input:focus { border-color:#1a6ef0 !important; box-shadow:0 0 0 3px rgba(26,110,240,0.12) !important; outline:none; }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:#e0e4ea;border-radius:4px}
      `}</style>

      {/* Topbar */}
      <div style={{ padding: '13px 20px', background: '#fff', borderBottom: '1px solid #eaecf0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a2e' }}>Medicine chat</div>
          <div style={{ fontSize: 12, color: '#98a2b3' }}>9 medicines in database · instant results</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#92400e', background: '#fef3c7', padding: '4px 10px', borderRadius: 20, border: '1px solid #fcd34d', fontWeight: 600 }}>
            🧪 Mock data
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#16a34a', background: '#f0fdf4', padding: '4px 10px', borderRadius: 20, border: '1px solid #bbf7d0', fontWeight: 500 }}>
            <div style={{ width: 6, height: 6, background: '#16a34a', borderRadius: '50%' }}></div>
            Online
          </div>
        </div>
      </div>

      {/* Chat area */}
      <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', padding: '20px 28px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.map((msg) => (
          <div key={msg.id} className="msg-bubble" style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: 3 }}>

            {msg.type === 'notice' ? (
              <MockNoticeBanner />
            ) : msg.type === 'image' ? (
              <div style={{ background: '#fff', border: '1px solid #eaecf0', borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, maxWidth: 300 }}>
                <img src={msg.content} alt="prescription" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8, border: '1px solid #eaecf0' }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#344054' }}>Scanning image...</div>
                  <div style={{ fontSize: 11, color: '#98a2b3', marginTop: 2 }}>Extracting medicine names</div>
                </div>
              </div>
            ) : msg.type === 'medicine' ? (
              <MedicineCard data={msg.medicineData} onAddReminder={(name) => setReminderFor(name)} />
            ) : (
              <div style={{
                padding: '10px 15px',
                borderRadius: msg.role === 'user' ? '18px 18px 5px 18px' : '5px 18px 18px 18px',
                background: msg.role === 'user' ? '#1a6ef0' : '#fff',
                color: msg.role === 'user' ? '#fff' : '#1a1a2e',
                fontSize: 14, maxWidth: 400, lineHeight: 1.55,
                border: msg.role === 'bot' ? '1px solid #eaecf0' : 'none',
                boxShadow: msg.role === 'bot' ? '0 1px 4px rgba(0,0,0,0.04)' : 'none',
                whiteSpace: 'pre-line',
              }}>{msg.content}</div>
            )}

            <div style={{ fontSize: 10, color: '#b0b8c4', paddingLeft: msg.role === 'user' ? 0 : 4, paddingRight: msg.role === 'user' ? 4 : 0 }}>{msg.time}</div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="msg-bubble" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
            <div style={{ display: 'flex', gap: 5, alignItems: 'center', padding: '12px 16px', background: '#fff', borderRadius: '5px 18px 18px 18px', border: '1px solid #eaecf0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div className="typing-dot" style={{ animationDelay: '0s' }}></div>
              <div className="typing-dot" style={{ animationDelay: '0.15s' }}></div>
              <div className="typing-dot" style={{ animationDelay: '0.3s' }}></div>
            </div>
            <div style={{ fontSize: 10, color: '#b0b8c4', paddingLeft: 4 }}>Finding alternatives...</div>
          </div>
        )}
      </div>

      {/* Quick chips */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '10px 20px 6px', background: '#fff', borderTop: '1px solid #f2f4f7', flexShrink: 0 }}>
        <span style={{ fontSize: 11, color: '#98a2b3', alignSelf: 'center', marginRight: 2 }}>Try:</span>
        {CHIPS.map((c) => (
          <button key={c} className="chip-btn" onClick={() => handleChip(c)} disabled={loading}
            style={{ fontSize: 12, padding: '5px 12px', border: '1px solid #e0e4ea', borderRadius: 20, cursor: loading ? 'not-allowed' : 'pointer', color: '#344054', background: '#fafafa', transition: 'all 0.15s', fontFamily: 'Inter, sans-serif', opacity: loading ? 0.5 : 1 }}>
            {c}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div style={{ padding: '10px 20px 14px', background: '#fff', display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
        <input type="file" ref={fileRef} accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
        <button className="upload-btn" onClick={() => fileRef.current && fileRef.current.click()} title="Upload prescription image"
          style={{ width: 40, height: 40, border: '1px solid #e0e4ea', borderRadius: 10, background: '#fafafa', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 18, flexShrink: 0, transition: 'all 0.15s' }}>
          📷
        </button>
        <input ref={inputRef} className="chat-input" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey}
          placeholder="Type a medicine name (e.g. Combiflam, Omeprazole 20mg)..."
          disabled={loading}
          style={{ flex: 1, padding: '11px 16px', border: '1px solid #e0e4ea', borderRadius: 12, fontSize: 14, fontFamily: 'Inter, sans-serif', background: '#fafafa', color: '#1a1a2e', transition: 'all 0.15s', outline: 'none' }} />
        <button className="send-btn" onClick={handleSend} disabled={loading || !input.trim()}
          style={{ width: 42, height: 42, background: loading || !input.trim() ? '#b8d0f8' : '#1a6ef0', color: '#fff', border: 'none', borderRadius: 10, fontSize: 18, cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
          ➤
        </button>
      </div>

      {reminderFor && <ReminderModal medicineName={reminderFor} onClose={() => setReminderFor(null)} />}
    </div>
  );
}
