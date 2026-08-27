const moods = [
  ["😊","Bahagia","Senang dan berenergi."],
  ["🙂","Cukup baik","Masih terasa cukup stabil."],
  ["😐","Biasa saja","Hari terasa datar atau biasa."],
  ["😔","Sedih","Ada hal yang membuat hati berat."],
  ["😣","Cemas","Pikiran terasa penuh atau khawatir."],
  ["😡","Marah","Ada sesuatu yang membuat kesal."],
  ["😴","Lelah","Tubuh atau pikiran terasa lelah."],
  ["💔","Kewalahan","Rasanya terlalu banyak untuk dihadapi."],
  ["🫥","Mati rasa","Sulit merasakan atau memahami emosi."]
];

const SARIRA_EMAIL = "sahabatsarira@gmail.com";
const FORM_ENDPOINT = "https://formsubmit.co/ajax/" + SARIRA_EMAIL;

async function sendToSarira(subject, message) {
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        _subject: subject,
        message: message,
        _captcha: "false",
        _template: "table"
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) throw new Error("Email gagal dikirim");
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

async function sendMood(name) {
  const message = `Pengunjung memilih mood: ${name}\nWaktu: ${new Date().toLocaleString("id-ID")}`;
  const ok = await sendToSarira("SARIRA - Mood Check", message);
  alert(ok
    ? "Hasil mood berhasil dikirim ke SARIRA. 🌱"
    : "Belum berhasil mengirim. Silakan coba lagi atau gunakan Ruang Cerita.");
}

document.getElementById("moodGrid").innerHTML = moods.map((m,i)=>
  `<button class="mood" onclick="selectMood(${i},this)"><span class="emoji">${m[0]}</span><span>${m[1]}</span></button>`
).join("");

function selectMood(i,el){
  document.querySelectorAll(".mood").forEach(x=>x.classList.remove("selected"));
  el.classList.add("selected");
  const [emoji,name,desc]=moods[i];
  showModal(`
    <div class="mood-popup">
      <div class="mood-popup-emoji">${emoji}</div>
      <p class="eyebrow">MOOD HARI INI</p>
      <h2>${name}</h2>
      <p class="mood-popup-desc">${desc}</p>
      <div class="mood-popup-note">
        <span>🌱</span>
        <p>Terima kasih sudah mengenali apa yang kamu rasakan. Kamu tidak harus menyelesaikan semuanya hari ini.</p>
      </div>
      <div class="mood-popup-actions">
        <button class="btn btn-primary" onclick="sendMood('${name}'); closeModal();">Kirim hasil ke SARIRA</button>
        <button class="btn btn-light" onclick="openStory()">Aku ingin bercerita</button>
      </div>
    </div>
  `);
}

function toggleMenu(){
  const m=document.getElementById("mobileMenu");
  m.style.display=m.style.display==="block"?"none":"block";
}

function showModal(html){
  document.getElementById("modalContent").innerHTML=html;
  document.getElementById("modal").classList.remove("hidden");
}
function closeModal(e){
  if(!e || e.target.id==="modal") document.getElementById("modal").classList.add("hidden");
}
function showInfo(text){
  showModal(`<h2>Informasi SARIRA</h2><p>${text}</p><button class="btn btn-primary" onclick="closeModal()">Mengerti</button>`);
}

function openStory(){
  showModal(`
    <p class="eyebrow">RUANG CERITA SARIRA</p>
    <h2>Ceritakan apa yang sedang kamu rasakan.</h2>
    <p>Kamu tidak perlu menuliskan nama asli. Ceritamu dapat dikirim secara anonim.</p>
    <textarea id="storyText" placeholder="Tulis ceritamu di sini..."></textarea>
    <div class="modal-actions">
      <button class="btn btn-primary" onclick="submitStory()">Kirim Cerita</button>
      <button class="btn btn-light" onclick="closeModal()">Batal</button>
    </div>
  `);
}
async function submitStory(){
  const text=document.getElementById("storyText").value.trim();
  if(!text){alert("Silakan tulis ceritamu terlebih dahulu.");return;}

  const code="SR-"+Math.floor(10000+Math.random()*90000);
  const button=document.querySelector(".modal-actions .btn-primary");
  if(button){button.disabled=true;button.textContent="Mengirim...";}

  const message = `Kode Cerita: ${code}\nWaktu: ${new Date().toLocaleString("id-ID")}\n\nCERITA ANONIM:\n${text}`;
  const ok = await sendToSarira("SARIRA - Cerita Anonim " + code, message);

  if(ok){
    showModal(`<h2>Terima kasih sudah bercerita 🌱</h2><p>Ceritamu sudah dikirim ke <strong>${SARIRA_EMAIL}</strong>.</p><div class="result"><strong>Kode Cerita kamu</strong><h2 style="margin:8px 0">${code}</h2><p>Simpan kode ini sebagai referensi.</p></div><button class="btn btn-primary" onclick="closeModal()">Selesai</button>`);
  }else{
    if(button){button.disabled=false;button.textContent="Kirim Cerita";}
    alert("Cerita belum berhasil dikirim. Coba lagi.");
  }
}

function openScreening(){
  showModal(`
    <p class="eyebrow">SKRINING AWAL</p>
    <h2>Kenali Kondisimu</h2>
    <p>Ini adalah contoh alur prototype. Skrining bukan diagnosis dan hasilnya tidak menggantikan penilaian profesional.</p>
    <div class="screen-options">
      <button class="screen-option" onclick="screenResult('baik')">Aku masih cukup baik, tetapi ingin mengenali diriku.</button>
      <button class="screen-option" onclick="screenResult('perhatian')">Aku akhir-akhir ini sering merasa sedih, cemas, atau lelah.</button>
      <button class="screen-option" onclick="screenResult('dukungan')">Perasaanku mulai mengganggu aktivitas sehari-hari.</button>
      <button class="screen-option" onclick="screenResult('segera')">Aku merasa tidak aman dan membutuhkan bantuan segera.</button>
    </div>
  `);
}
function screenResult(type){
  const data={
    baik:["🟢","Kondisi relatif baik","Tetap jaga diri dan beri ruang untuk beristirahat."],
    perhatian:["🟡","Perlu perhatian","Coba kenali pola perasaanmu dan pertimbangkan bercerita kepada orang yang dipercaya."],
    dukungan:["🟠","Perlu dukungan lebih lanjut","Pertimbangkan mencari dukungan dari profesional kesehatan mental."],
    segera:["🔴","Disarankan segera mencari bantuan profesional","Jika kamu merasa tidak aman, cari bantuan profesional/darurat setempat sekarang."]
  }[type];
  const screeningMessage = `Hasil skrining SARIRA\nKategori: ${data[1]}\nKeterangan: ${data[2]}\nWaktu: ${new Date().toLocaleString("id-ID")}\n\nCatatan: hasil ini hanya contoh skrining dan bukan diagnosis.`;
  sendToSarira("SARIRA - Hasil Skrining", screeningMessage);

  showModal(`<h2>${data[0]} ${data[1]}</h2><div class="result"><p>${data[2]}</p><p><strong>Catatan:</strong> hasil ini hanya contoh skrining dan bukan diagnosis.</p><p class="email-note">Hasil juga sedang dikirim ke SARIRA.</p></div><button class="btn btn-primary" onclick="closeModal()">Kembali</button>`);
}

document.addEventListener("DOMContentLoaded",()=>{
  const nav=document.querySelector(".nav");
  if(nav) nav.querySelectorAll(".nav-links a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".nav")?.classList.remove("open")));
});



// ===== SARIRA real backend authentication =====
const SARIRA_API = "https://sarira-backend.sahabatsarira.workers.dev";

async function api(path, options={}){
  const res = await fetch(SARIRA_API + path, {
    credentials:"include",
    ...options,
    headers:{"Content-Type":"application/json", ...(options.headers||{})}
  });
  let data={};
  try { data=await res.json(); } catch(_){}
  if(!res.ok) throw new Error(data.error || "Terjadi kesalahan.");
  return data;
}

function openUserLogin(){
  const modal=document.getElementById("userLoginModal");
  if(!modal) return;
  modal.classList.remove("hidden");
  setTimeout(()=>document.getElementById("loginIdentity")?.focus(),50);
}
function closeUserLogin(e){
  if(!e || e.target.id==="userLoginModal")
    document.getElementById("userLoginModal")?.classList.add("hidden");
}
async function loginUser(e){
  e.preventDefault();
  const identity=document.getElementById("loginIdentity").value.trim();
  const password=document.getElementById("loginPassword").value;
  const msg=document.getElementById("loginMessage");
  try{
    const d=await api("/api/auth/login",{
      method:"POST",
      body:JSON.stringify({identity,password})
    });
    msg.textContent="Berhasil masuk. Selamat datang di SARIRA 🌱";
    msg.className="login-message success";
    document.getElementById("userLoginLabel").textContent="Akun Saya";
    setTimeout(()=>document.getElementById("userLoginModal")?.classList.add("hidden"),700);
  }catch(err){
    msg.textContent=err.message;
    msg.className="login-message error";
  }
}

async function restoreUserSession(){
  try{
    const d=await api("/api/auth/me");
    if(d.user) document.getElementById("userLoginLabel").textContent="Akun Saya";
  }catch(_){}
}
document.addEventListener("DOMContentLoaded",restoreUserSession);

// Replace prototype-only story save with real backend save.
async function submitStory(){
  const text=document.getElementById("storyText")?.value.trim();
  if(!text){alert("Silakan tulis ceritamu terlebih dahulu.");return;}
  try{
    const d=await api("/api/stories",{method:"POST",body:JSON.stringify({text})});
    showModal(`<h2>Terima kasih sudah bercerita 🌱</h2>
      <p>Cerita kamu sudah diterima SARIRA.</p>
      <div class="result"><strong>Kode Cerita kamu</strong>
      <h2 style="margin:8px 0">${d.code}</h2>
      <p>Simpan kode ini untuk referensi ceritamu.</p></div>
      <button class="btn btn-primary" onclick="closeModal()">Selesai</button>`);
  }catch(err){
    showModal(`<h2>Belum bisa mengirim</h2><p>${err.message}</p>
      <button class="btn btn-light" onclick="closeModal()">Kembali</button>`);
  }
}
