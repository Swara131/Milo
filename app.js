/* ===========================
   MILO – WOMEN SAFETY APP
   app.js  (Frontend Logic)
=========================== */
fetch("http://localhost:3000/your-api-route")
fetch("http://localhost:3000/api/message")
  .then(res => res.json())
  .then(data => {
      document.getElementById("output").innerText = data.message;
  });
  const loginPage = document.getElementById("loginPage");
const appPage = document.getElementById("appPage");
const loginForm = document.getElementById("loginForm");
const googleBtn = document.getElementById("googleBtn");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const loginMessage = document.getElementById("loginMessage");

function getUser() {
  return JSON.parse(localStorage.getItem("miloUser") || "null");
}

function showApp(user) {
  loginPage.hidden = true;
  appPage.hidden = false;
}

function showLogin() {
  loginPage.hidden = false;
  appPage.hidden = true;
}

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    loginMessage.textContent = "Please enter email and password.";
    return;
  }

  localStorage.setItem("miloUser", JSON.stringify({
    provider: "email",
    email: email
  }));

  showApp();
});

googleBtn.addEventListener("click", function () {
  localStorage.setItem("miloUser", JSON.stringify({
    provider: "google",
    email: "google.user@example.com"
  }));

  showApp();
});

if (getUser()) {
  showApp(getUser());
} else {
  showLogin();
}


const API_BASE = 'http://localhost:3000/api';

// ========================
// NAVIGATION
// ========================


let currentLocation = null;


function nav(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`page-${page}`).classList.add('active');
  const navBtn = document.getElementById(`nav-${page}`);
  if (navBtn) navBtn.classList.add('active');
}

// ========================
// TOAST
// ========================
function toast(msg, duration = 2800) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

// ========================
// SOS
// ========================
let sosTimer = null;
let sosCountdown = 5;

function triggerSOS() {
  openModal('sosModal');
  sosCountdown = 5;
  document.getElementById('countNum').textContent = sosCountdown;
  sosTimer = setInterval(() => {
    sosCountdown--;
    document.getElementById('countNum').textContent = sosCountdown;
    if (sosCountdown <= 0) {
      clearInterval(sosTimer);
      confirmSOS();
    }
  }, 1000);
}

function confirmSOS() {
  closeModal('sosModal');
  // Trigger alarm if enabled
  if (document.getElementById('alarmToggle')?.checked) {
    playAlarmSound();
  }
  // Call backend
  fetch(`${API_BASE}/emergency/trigger`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: 'swara_001', location: getLocation() })
  }).catch(() => {});
  toast('🚨 Emergency SOS sent! Contacts notified.');
}

function cancelSOS() {
  clearInterval(sosTimer);
  closeModal('sosModal');
  toast('✅ SOS cancelled successfully.');
}

// ========================
// MODAL HELPERS
// ========================
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// ========================
// PREMIUM MODAL
// ========================
function showPremium() { openModal('premiumModal'); }
function closePremium(e) {
  if (!e || e.target.id === 'premiumModal' || e.target.classList.contains('close-modal-btn')) {
    closeModal('premiumModal');
  }
}
function selectPrice(el) {
  document.querySelectorAll('.price-option').forEach(p => p.classList.remove('active-price'));
  el.classList.add('active-price');
}
function purchasePremium() {
  closeModal('premiumModal');
  toast('👑 Redirecting to payment...');
  fetch(`${API_BASE}/premium/initiate`, { method: 'POST' }).catch(() => {});
}

// ========================
// VOICE TOGGLE (SYNC)
// ========================
function syncVoiceToggle(changed) {
  const homeCheck = document.getElementById('voiceHomeCheck');
  const settingCheck = document.getElementById('voiceSettingCheck');
  const isChecked = changed.checked;
  if (homeCheck) homeCheck.checked = isChecked;
  if (settingCheck) settingCheck.checked = isChecked;
  if (isChecked) {
    startVoiceListening();
    toast('🎤 Voice trigger active! Say "Hey Milo"');
    fetch(`${API_BASE}/settings/voice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true })
    }).catch(() => {});
  } else {
    stopVoiceListening();
    toast('🔇 Voice trigger disabled.');
  }
}

// ========================
// SETTINGS TOGGLES
// ========================
function toggleLiveLocation(cb) {
  if (cb.checked) {
    toast('📍 Live location sharing ON');
    fetch(`${API_BASE}/settings/location`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ liveLocation: true })
    }).catch(() => {});
  } else {
    toast('📍 Live location sharing OFF');
  }
}
function toggleAlarm(cb) {
  toast(cb.checked ? '🔊 Loud alarm enabled on SOS' : '🔇 Alarm disabled');
}

// ========================
// VOICE RECOGNITION
// ========================
let recognition = null;
function startVoiceListening() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.onresult = (e) => {
    const transcript = Array.from(e.results)
      .map(r => r[0].transcript).join('').toLowerCase();
    if (transcript.includes('hey milo')) {
      triggerSOS();
    }
  };
  recognition.onerror = () => {};
  recognition.start();
}
function stopVoiceListening() {
  if (recognition) { recognition.stop(); recognition = null; }
}

// ========================
// LOCATION
// ========================
function getLocation() {
  return { lat: 18.9388, lng: 72.8354, address: 'Mumbai, Maharashtra' };
}
function refreshLocation() {
  toast('📍 Location refreshed!');
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      document.querySelector('.map-coords').textContent =
        `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`;
    });
  }
}
function shareLocation() {
  const loc = getLocation();
  const url = `https://maps.google.com/?q=${loc.lat},${loc.lng}`;
  if (navigator.share) {
    navigator.share({ title: 'My Location – Milo Safety', url });
  } else {
    navigator.clipboard?.writeText(url);
    toast('📤 Location link copied!');
  }
  fetch(`${API_BASE}/location/share`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ location: loc, userId: 'swara_001' })
  }).catch(() => {});
}
function copyCoords() {
  const coords = document.querySelector('.map-coords').textContent;
  navigator.clipboard?.writeText(coords);
  toast('📋 Coordinates copied!');
}

// ========================
// ROUTINE
// ========================
function addRoutine() {
  const form = document.getElementById('addRoutineForm');
  form.style.display = form.style.display === 'none' ? 'block' : 'none';
}
function saveRoutine() {
  const place = document.getElementById('routinePlace').value.trim();
  const addr = document.getElementById('routineAddr').value.trim();
  const time = document.getElementById('routineTime').value;
  if (!place) { toast('Please enter a place name'); return; }
  const emojis = { home: '🏠', gym: '🏋️', office: '💼', work: '💼', school: '🏫', college: '🎓', hospital: '🏥' };
  const icon = emojis[place.toLowerCase()] || '📍';
  const item = document.createElement('div');
  item.className = 'routine-item';
  item.innerHTML = `
    <div class="routine-icon">${icon}</div>
    <div class="routine-info">
      <div class="routine-place">${place}</div>
      <div class="routine-addr">${addr || 'Address not set'}</div>
    </div>
    <div class="routine-time">${formatTime(time)}</div>
    <button class="del-btn" onclick="this.closest('.routine-item').remove()">×</button>
  `;
  document.getElementById('routineList').appendChild(item);
  document.getElementById('addRoutineForm').style.display = 'none';
  document.getElementById('routinePlace').value = '';
  document.getElementById('routineAddr').value = '';
  document.getElementById('routineTime').value = '';
  toast('✅ Routine stop added!');
  fetch(`${API_BASE}/routine/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ place, addr, time })
  }).catch(() => {});
}
function formatTime(t) {
  if (!t) return '--';
  const [h, m] = t.split(':');
  const hNum = parseInt(h);
  return `${hNum > 12 ? hNum - 12 : hNum || 12}:${m} ${hNum >= 12 ? 'PM' : 'AM'}`;
}

// ========================
// CONTACTS
// ========================
let contactCount = 1; // free plan already has 1

function showAddContact() {
  if (contactCount >= 1) {
    // Show premium modal for more contacts
    const proceed = confirm('Free plan allows 1 emergency contact. Upgrade to add more.\n\nClick OK to see Premium options.');
    if (proceed) { showPremium(); return; }
    return;
  }
  const form = document.getElementById('addContactForm');
  form.style.display = form.style.display === 'none' ? 'block' : 'none';
}

function saveContact() {
  const name = document.getElementById('cName').value.trim();
  const phone = document.getElementById('cPhone').value.trim();
  const rel = document.getElementById('cRel').value.trim();
  if (!name || !phone) { toast('Name and phone are required'); return; }
  if (contactCount >= 1) { showPremium(); return; }
  const card = document.createElement('div');
  card.className = 'contact-card';
  card.innerHTML = `
    <div class="contact-avatar">${name[0].toUpperCase()}</div>
    <div class="contact-info">
      <div class="contact-name">${name}</div>
      <div class="contact-phone">${phone}</div>
      <div class="contact-rel">${rel || 'Contact'}</div>
    </div>
    <div class="contact-actions">
      <button class="c-btn call" onclick="callContact('${phone}')">📞</button>
      <button class="c-btn msg" onclick="textContact('${phone}')">💬</button>
      <button class="c-btn del" onclick="deleteContact(this)">🗑</button>
    </div>
  `;
  document.getElementById('contactsList').appendChild(card);
  contactCount++;
  document.getElementById('addContactForm').style.display = 'none';
  toast(`✅ ${name} added as emergency contact`);
  fetch(`${API_BASE}/contacts/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone, relationship: rel })
  }).catch(() => {});
}

function deleteContact(btn) {
  if (confirm('Remove this emergency contact?')) {
    btn.closest('.contact-card').remove();
    contactCount = Math.max(0, contactCount - 1);
    toast('Contact removed.');
  }
}

function callContact(phone) {
  toast(`📞 Calling ${phone}...`);
  window.location.href = `tel:${phone}`;
}

function textContact(phone) {
  toast(`💬 Opening message to ${phone}...`);
  window.location.href = `sms:${phone}?body=Hey, I'm checking in via Milo Safety App. My current location: https://maps.google.com/?q=18.9388,72.8354`;
}

// ========================
// CHAT / AI
// ========================
const RESPONSES = {
  unsafe: "I hear you. You're not alone. 💜 I've alerted your emergency contacts with your location. Would you like me to call them now or trigger the SOS alarm?",
  location: "📍 Your current location has been shared with your emergency contacts. They can see you in real-time on their map.",
  call: "📞 Calling your emergency contact now... Stay calm and stay on the line.",
  tips: "Here are some safety tips for night travel:\n• Share your live location before you leave\n• Keep your phone charged\n• Stay in well-lit areas\n• Trust your instincts — if something feels wrong, it probably is\n• Say 'Hey Milo' anytime to trigger SOS",
  default: "I'm here to help you stay safe. 💜 You can ask me about safety tips, share your location, or trigger an emergency alert. What do you need?"
};

async function sendMsg() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  appendMsg(text, 'user');
  showTyping();
  try {
    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, userId: 'swara_001' })
    });
    const data = await res.json();
    removeTyping();
    appendMsg(data.reply || getLocalResponse(text), 'bot');
  } catch {
    removeTyping();
    appendMsg(getLocalResponse(text), 'bot');
  }
}

function sendQuick(text) { 
  document.getElementById('chatInput').value = text;
  sendMsg(); 
}

function getLocalResponse(text) {
  const t = text.toLowerCase();
  if (t.includes('unsafe') || t.includes('danger') || t.includes('help')) return RESPONSES.unsafe;
  if (t.includes('location') || t.includes('share')) return RESPONSES.location;
  if (t.includes('call') || t.includes('contact')) return RESPONSES.call;
  if (t.includes('tip') || t.includes('night') || t.includes('travel') || t.includes('safe')) return RESPONSES.tips;
  return RESPONSES.default;
}

function appendMsg(text, role) {
  const messages = document.getElementById('chatMessages');
  const row = document.createElement('div');
  row.className = `msg-row ${role}`;
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (role === 'bot') {
    row.innerHTML = `
      <div class="msg-avatar">M</div>
      <div class="bubble bot-bubble">${text.replace(/\n/g, '<br>')}<div class="bubble-time">${now}</div></div>
    `;
  } else {
    row.innerHTML = `
      <div class="bubble user-bubble">${text}<div class="bubble-time">${now}</div></div>
    `;
  }
  messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;
}

function showTyping() {
  const messages = document.getElementById('chatMessages');
  const typing = document.createElement('div');
  typing.className = 'msg-row bot';
  typing.id = 'typingIndicator';
  typing.innerHTML = `
    <div class="msg-avatar">M</div>
    <div class="bubble bot-bubble typing-bubble">
      <div class="typing-dots">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  messages.appendChild(typing);
  messages.scrollTop = messages.scrollHeight;
}
function removeTyping() {
  const t = document.getElementById('typingIndicator');
  if (t) t.remove();
}
function clearChat() {
  if (!confirm('Clear chat history?')) return;
  document.getElementById('chatMessages').innerHTML = '';
  appendMsg('Hi Swara! 👋 Chat cleared. I\'m still here for you. How can I help?', 'bot');
}

// ========================
// SETTINGS MISC
// ========================
function showNotif() { toast('🔔 No new notifications'); }
function editProfile() { toast('👤 Profile editing coming soon!'); }
function showAbout() { toast('ℹ️ Milo v2.1.0 – Women Safety App'); }
function logout() {
  if (confirm('Are you sure you want to log out?')) {
    fetch(`${API_BASE}/auth/logout`, { method: 'POST' }).catch(() => {});
    toast('👋 Logged out successfully.');
    setTimeout(() => { toast('Redirecting to login...'); }, 1500);
  }
}

// ========================
// ALARM SOUND
// ========================
function playAlarmSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(880, ctx.currentTime);
    oscillator.frequency.setValueAtTime(440, ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(0.8, ctx.currentTime);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 3);
  } catch (e) {}
}

// ========================
// INIT
// ========================
document.addEventListener('DOMContentLoaded', () => {
  nav('home');
  // Poll location every 30s if live location is on
  setInterval(() => {
    const liveOn = document.getElementById('liveLocToggle')?.checked;
    if (liveOn && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        fetch(`${API_BASE}/location/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        }).catch(() => {});
      });
    }
  }, 30000);
});
