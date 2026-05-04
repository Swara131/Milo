// ===========================
// MILO – WOMEN SAFETY APP
// server.js  (Backend – Node.js + Express)
// ===========================
// Run: npm install && node server.js
// Requires: Node.js 18+
const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());

// API route
app.get("/api/message", (req, res) => {
    res.json({ message: "Hello from backend 🚀" });
});

// start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const Anthropic = require('@anthropic-ai/sdk');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve frontend from /public

// ========================
// IN-MEMORY STORE (replace with DB in production)
// ========================
const db = {
  users: {
    swara_001: {
      id: 'swara_001',
      name: 'Swara',
      email: 'swara@email.com',
      phone: '+91 98765 00000',
      isPremium: false,
      settings: {
        voiceActivation: false,
        liveLocation: false,
        loudAlarm: false,
        autoRecording: false,
      },
      location: { lat: 18.9388, lng: 72.8354, address: 'Mumbai, Maharashtra', updatedAt: new Date() },
    }
  },
  contacts: {
    swara_001: [
      { id: 'c1', name: 'Mom', phone: '+91 98765 43210', relationship: 'Mother' }
    ]
  },
  routines: {
    swara_001: [
      { id: 'r1', place: 'Home', address: 'Andheri West, Mumbai', time: '07:00' },
      { id: 'r2', place: 'Office', address: 'Bandra Kurla Complex', time: '09:30' }
    ]
  },
  emergencyLog: [],
  chatHistory: {}
};

// ========================
// ANTHROPIC AI CLIENT
// ========================
const ai = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ========================
// MIDDLEWARE: Auth (Simple)
// ========================
function getUserId(req) {
  // In production: extract from JWT token
  return req.headers['x-user-id'] || req.body?.userId || 'swara_001';
}

// ========================
// HEALTH CHECK
// ========================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'Milo Safety', version: '2.1.0', timestamp: new Date() });
});

// ========================
// AUTH ROUTES
// ========================
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  // Demo: accept any credentials
  if (!email) return res.status(400).json({ error: 'Email required' });
  res.json({
    success: true,
    token: 'demo_jwt_token_' + Date.now(),
    user: { name: 'Swara', email, isPremium: false }
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !phone) return res.status(400).json({ error: 'Name, email, phone required' });
  res.json({ success: true, message: 'Account created successfully', userId: 'swara_' + Date.now() });
});

app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// ========================
// EMERGENCY ROUTES
// ========================
app.post('/api/emergency/trigger', async (req, res) => {
  const userId = getUserId(req);
  const { location, source = 'manual' } = req.body;
  const user = db.users[userId];
  const contacts = db.contacts[userId] || [];

  // Log the emergency
  const emergencyRecord = {
    id: 'emer_' + Date.now(),
    userId,
    location: location || user?.location,
    triggeredAt: new Date(),
    source, // 'manual', 'voice', 'sos_button'
    contactsNotified: contacts.map(c => c.phone),
    status: 'active'
  };
  db.emergencyLog.push(emergencyRecord);

  // In production: send actual SMS via Twilio, make calls via Twilio
  const notificationResults = contacts.map(contact => ({
    contact: contact.name,
    phone: contact.phone,
    smsSent: true, // would be actual Twilio call
    callInitiated: true,
    locationShared: true
  }));

  console.log(`🚨 EMERGENCY TRIGGERED by ${user?.name || userId}`);
  console.log(`   Location: ${emergencyRecord.location?.address || 'Unknown'}`);
  console.log(`   Contacts notified: ${contacts.length}`);

  res.json({
    success: true,
    emergencyId: emergencyRecord.id,
    message: `Emergency SOS triggered. ${contacts.length} contact(s) notified.`,
    notifications: notificationResults,
    timestamp: emergencyRecord.triggeredAt
  });
});

app.post('/api/emergency/cancel', (req, res) => {
  const { emergencyId } = req.body;
  const record = db.emergencyLog.find(e => e.id === emergencyId);
  if (record) record.status = 'cancelled';
  res.json({ success: true, message: 'Emergency SOS cancelled' });
});

app.get('/api/emergency/history', (req, res) => {
  const userId = getUserId(req);
  const history = db.emergencyLog
    .filter(e => e.userId === userId)
    .sort((a, b) => new Date(b.triggeredAt) - new Date(a.triggeredAt));
  res.json({ history });
});

// ========================
// LOCATION ROUTES
// ========================
app.post('/api/location/update', (req, res) => {
  const userId = getUserId(req);
  const { lat, lng, address } = req.body;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });
  if (db.users[userId]) {
    db.users[userId].location = { lat, lng, address: address || db.users[userId].location?.address, updatedAt: new Date() };
  }
  res.json({ success: true, location: db.users[userId]?.location });
});

app.get('/api/location/current', (req, res) => {
  const userId = getUserId(req);
  const location = db.users[userId]?.location;
  if (!location) return res.status(404).json({ error: 'Location not available' });
  res.json({ location });
});

app.post('/api/location/share', (req, res) => {
  const userId = getUserId(req);
  const { location } = req.body;
  const contacts = db.contacts[userId] || [];
  // In production: send SMS with location link to all contacts
  console.log(`📍 Location shared by ${userId}: ${JSON.stringify(location)}`);
  res.json({
    success: true,
    sharedWith: contacts.length,
    mapUrl: `https://maps.google.com/?q=${location?.lat},${location?.lng}`,
    message: `Location shared with ${contacts.length} contact(s)`
  });
});

// ========================
// CONTACTS ROUTES
// ========================
app.get('/api/contacts', (req, res) => {
  const userId = getUserId(req);
  const contacts = db.contacts[userId] || [];
  res.json({ contacts });
});

app.post('/api/contacts/add', (req, res) => {
  const userId = getUserId(req);
  const { name, phone, relationship } = req.body;
  if (!name || !phone) return res.status(400).json({ error: 'Name and phone required' });
  const user = db.users[userId];
  const currentContacts = db.contacts[userId] || [];

  // Free plan: max 1 contact
  if (!user?.isPremium && currentContacts.length >= 1) {
    return res.status(403).json({
      error: 'Free plan allows 1 emergency contact. Upgrade to Premium for unlimited.',
      requiresPremium: true
    });
  }

  const newContact = { id: 'c_' + Date.now(), name, phone, relationship: relationship || 'Contact' };
  if (!db.contacts[userId]) db.contacts[userId] = [];
  db.contacts[userId].push(newContact);
  res.json({ success: true, contact: newContact });
});

app.delete('/api/contacts/:id', (req, res) => {
  const userId = getUserId(req);
  const { id } = req.params;
  if (!db.contacts[userId]) return res.status(404).json({ error: 'Contact not found' });
  db.contacts[userId] = db.contacts[userId].filter(c => c.id !== id);
  res.json({ success: true, message: 'Contact removed' });
});

// ========================
// ROUTINE ROUTES
// ========================
app.get('/api/routine', (req, res) => {
  const userId = getUserId(req);
  res.json({ routine: db.routines[userId] || [] });
});

app.post('/api/routine/add', (req, res) => {
  const userId = getUserId(req);
  const { place, addr, time } = req.body;
  if (!place) return res.status(400).json({ error: 'Place name required' });
  const newStop = { id: 'r_' + Date.now(), place, address: addr || '', time: time || '' };
  if (!db.routines[userId]) db.routines[userId] = [];
  db.routines[userId].push(newStop);
  res.json({ success: true, stop: newStop });
});

app.delete('/api/routine/:id', (req, res) => {
  const userId = getUserId(req);
  const { id } = req.params;
  if (!db.routines[userId]) return res.status(404).json({ error: 'Routine not found' });
  db.routines[userId] = db.routines[userId].filter(r => r.id !== id);
  res.json({ success: true });
});

// ========================
// SETTINGS ROUTES
// ========================
app.get('/api/settings', (req, res) => {
  const userId = getUserId(req);
  const settings = db.users[userId]?.settings || {};
  res.json({ settings });
});

app.post('/api/settings/voice', (req, res) => {
  const userId = getUserId(req);
  const { enabled } = req.body;
  if (db.users[userId]) {
    db.users[userId].settings.voiceActivation = !!enabled;
    console.log(`🎤 Voice activation ${enabled ? 'ON' : 'OFF'} for ${userId}`);
  }
  res.json({ success: true, voiceActivation: !!enabled });
});

app.post('/api/settings/location', (req, res) => {
  const userId = getUserId(req);
  const { liveLocation } = req.body;
  if (db.users[userId]) db.users[userId].settings.liveLocation = !!liveLocation;
  res.json({ success: true, liveLocation: !!liveLocation });
});

app.post('/api/settings/alarm', (req, res) => {
  const userId = getUserId(req);
  const { loudAlarm } = req.body;
  if (db.users[userId]) db.users[userId].settings.loudAlarm = !!loudAlarm;
  res.json({ success: true, loudAlarm: !!loudAlarm });
});

app.patch('/api/settings', (req, res) => {
  const userId = getUserId(req);
  const updates = req.body;
  if (db.users[userId]) {
    Object.assign(db.users[userId].settings, updates);
  }
  res.json({ success: true, settings: db.users[userId]?.settings });
});

// ========================
// PREMIUM ROUTES
// ========================
app.post('/api/premium/initiate', (req, res) => {
  // In production: integrate Razorpay / Stripe
  res.json({
    success: true,
    paymentUrl: 'https://payment.example.com/milo-premium',
    plans: [
      { id: 'monthly', price: 149, currency: 'INR', interval: 'month' },
      { id: 'yearly', price: 999, currency: 'INR', interval: 'year', savings: '44%' }
    ]
  });
});

app.post('/api/premium/activate', (req, res) => {
  const userId = getUserId(req);
  const { paymentId, plan } = req.body;
  if (db.users[userId]) {
    db.users[userId].isPremium = true;
    db.users[userId].premiumSince = new Date();
    db.users[userId].premiumPlan = plan;
  }
  res.json({ success: true, message: 'Premium activated!', isPremium: true });
});

app.get('/api/premium/features', (req, res) => {
  res.json({
    features: [
      { id: 'unlimited_contacts', name: 'Unlimited Emergency Contacts', available: true },
      { id: 'family_tracking', name: 'Real-Time Family Tracking', available: true },
      { id: 'auto_recording', name: 'Auto Call Recording', available: true },
      { id: 'device_integration', name: 'Device Integration (Watch, Earbuds)', available: true },
      { id: 'silent_sos', name: 'Silent SOS Mode', available: true },
      { id: 'fake_call', name: 'Fake Call Feature', available: true },
      { id: 'priority_response', name: 'Priority Emergency Response', available: true }
    ],
    pricing: { monthly: 149, yearly: 999, currency: 'INR' }
  });
});

// ========================
// AI CHAT ROUTE
// ========================
app.post('/api/chat', async (req, res) => {
  const userId = getUserId(req);
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });

  // Build conversation history
  if (!db.chatHistory[userId]) db.chatHistory[userId] = [];
  db.chatHistory[userId].push({ role: 'user', content: message });
  // Keep last 10 messages for context
  const history = db.chatHistory[userId].slice(-10);

  try {
    const response = await ai.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: `You are Milo, a caring AI safety assistant for women. Your user is Swara, based in Mumbai, India.
Your personality: warm, calm, empowering, direct. Never panic the user; help them feel safe.
Your capabilities: emergency SOS, location sharing, contacting emergency contacts, safety tips, emotional support.
Keep responses concise (2-4 sentences max). Use relevant emojis sparingly.
If the user seems in danger, immediately guide them to use the SOS button or say "Hey Milo".
Emergency contacts: Mom (+91 98765 43210).
Never provide harmful information. Always prioritize user safety.`,
      messages: history
    });

    const reply = response.content[0]?.text || 'I\'m here for you. How can I help you stay safe?';
    db.chatHistory[userId].push({ role: 'assistant', content: reply });
    res.json({ reply, timestamp: new Date() });

  } catch (err) {
    console.error('AI chat error:', err.message);
    // Fallback responses
    const fallbacks = {
      unsafe: "You're not alone. 💜 Press the red SOS button immediately, or say 'Hey Milo'. I'm alerting your contacts.",
      location: "📍 Your location has been shared with Mom. Stay where you are and keep your phone on.",
      help: "I'm here. Say 'Hey Milo' or press SOS if you're in danger. For safety tips, just ask!",
      default: "I'm here to keep you safe. 💜 Ask me anything or use the SOS button if you need immediate help."
    };
    const msg = message.toLowerCase();
    const reply = msg.includes('unsafe') || msg.includes('danger') ? fallbacks.unsafe
      : msg.includes('location') ? fallbacks.location
      : msg.includes('help') ? fallbacks.help
      : fallbacks.default;
    res.json({ reply, timestamp: new Date(), fallback: true });
  }
});

// ========================
// USER PROFILE ROUTES
// ========================
app.get('/api/user/profile', (req, res) => {
  const userId = getUserId(req);
  const user = db.users[userId];
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { ...safeUser } = user;
  res.json({ user: safeUser });
});

app.patch('/api/user/profile', (req, res) => {
  const userId = getUserId(req);
  const { name, email, phone } = req.body;
  if (db.users[userId]) {
    if (name) db.users[userId].name = name;
    if (email) db.users[userId].email = email;
    if (phone) db.users[userId].phone = phone;
  }
  res.json({ success: true, user: db.users[userId] });
});

// ========================
// FAMILY TRACKING (PREMIUM)
// ========================
app.get('/api/family/locations', (req, res) => {
  const userId = getUserId(req);
  const user = db.users[userId];
  if (!user?.isPremium) {
    return res.status(403).json({
      error: 'Family tracking is a Premium feature.',
      requiresPremium: true
    });
  }
  // Mock family locations
  res.json({
    members: [
      { name: 'Mom', relation: 'Mother', lat: 18.9250, lng: 72.8350, address: 'Andheri East, Mumbai', lastSeen: new Date() },
      { name: 'Sister', relation: 'Sibling', lat: 19.0760, lng: 72.8777, address: 'Thane, Mumbai', lastSeen: new Date() }
    ]
  });
});

// ========================
// NOTIFICATIONS
// ========================
app.get('/api/notifications', (req, res) => {
  res.json({
    notifications: [
      { id: 'n1', type: 'emergency', message: 'Emergency SOS was triggered on Apr 13', time: '2 days ago', read: false },
      { id: 'n2', type: 'checkin', message: 'Daily check-in reminder', time: '1 hour ago', read: true }
    ]
  });
});

// ========================
// VOICE TRIGGER WEBHOOK
// (For server-side voice processing integration)
// ========================
app.post('/api/voice/detected', (req, res) => {
  const { userId, transcript, confidence } = req.body;
  if (transcript?.toLowerCase().includes('hey milo') && confidence > 0.7) {
    console.log(`🎤 "Hey Milo" detected for user ${userId}`);
    // Trigger emergency internally
    req.body.userId = userId;
    req.body.source = 'voice';
    // Re-trigger emergency endpoint
    const emergencyRecord = {
      id: 'emer_' + Date.now(),
      userId,
      triggeredAt: new Date(),
      source: 'voice',
      status: 'active'
    };
    db.emergencyLog.push(emergencyRecord);
    return res.json({ success: true, action: 'emergency_triggered', emergencyId: emergencyRecord.id });
  }
  res.json({ success: true, action: 'none' });
});

// ========================
// 404 HANDLER
// ========================
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ========================
// ERROR HANDLER
// ========================
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ========================
// START SERVER
// ========================
app.listen(PORT, () => {
  console.log('\n🛡️  MILO Women Safety App – Backend');
  console.log(`✅  Server running at http://localhost:${PORT}`);
  console.log(`📡  API base: http://localhost:${PORT}/api`);
  console.log(`🤖  AI Chat: ${process.env.ANTHROPIC_API_KEY ? 'Enabled' : 'Disabled (set ANTHROPIC_API_KEY)'}`);
  console.log('\nAvailable endpoints:');
  console.log('  GET    /api/health');
  console.log('  POST   /api/auth/login | /register | /logout');
  console.log('  POST   /api/emergency/trigger | /cancel');
  console.log('  GET    /api/emergency/history');
  console.log('  POST   /api/location/update | /share');
  console.log('  GET    /api/contacts     POST /api/contacts/add');
  console.log('  GET    /api/routine      POST /api/routine/add');
  console.log('  POST   /api/settings/voice | /location | /alarm');
  console.log('  POST   /api/chat         (AI powered)');
  console.log('  POST   /api/premium/initiate | /activate');
  console.log('  GET    /api/family/locations (Premium)\n');
});

module.exports = app;
