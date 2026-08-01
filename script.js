// UI Elementlari
const dashboardSection = document.getElementById("dashboardSection");
const bpInput = document.getElementById("bpInput");
const saveBpBtn = document.getElementById("saveBpBtn");
const bpResult = document.getElementById("bpResult");

const pillInput = document.getElementById("pillInput");
const addPillBtn = document.getElementById("addPillBtn");
const pillList = document.getElementById("pillList");

// --- SAHIFA YUKLANGANDA ISHGA TUSHADIGAN MANTIQ ---
document.addEventListener("DOMContentLoaded", () => {
    // Sahifa ochilishi bilan bildirishnomaga ruxsat so'raymiz
    requestNotificationPermission();

    // Avval saqlangan qon bosimi ko'rsatkichini yuklash
    const savedBp = localStorage.getItem("user_bp");
    if (savedBp && bpResult) {
        bpResult.innerHTML = `✅ Oxirgi ko'rsatkich: ${savedBp} mm Hg`;
    }

    // Saqlangan dorilarni ekranga chiqarish
    renderPills();

    // Har 30 sekundda vaqtni tekshirib turish (Dori vaqti kelganini bilish uchun)
    setInterval(checkPillTimes, 30000);
});

// --- SOG'LIQ KUNDALIGI (QON BOSIMI) MANTIQI ---
if (saveBpBtn) {
    saveBpBtn.onclick = () => {
        const bpValue = bpInput.value;
        if (bpValue) {
            localStorage.setItem("user_bp", bpValue);
            if (bpResult) bpResult.innerHTML = `✅ Oxirgi ko'rsatkich: ${bpValue} mm Hg (Saqlandi)`;
            bpInput.value = "";
        }
    };
}

// --- BILDIRISHNOMA RUXSATINI SO'RASH FUNKSIYASI ---
function requestNotificationPermission() {
    if ("Notification" in window) {
        if (Notification.permission === "default") {
            Notification.requestPermission().then(permission => {
                if (permission === "granted") {
                    console.log("Brauzer bildirishnomalariga ruxsat berildi!");
                }
            });
        }
    }
}

// --- ESBLATMA YUBORISH FUNKSIYASI ---
function sendPillNotification(pillName) {
    if ("Notification" in window && Notification.permission === "granted") {
        new Notification("💊 Dori ichish vaqti bo'ldi!", {
            body: `Eslatma: ${pillName} dorisini ichish vaqti keldi.`,
            icon: "https://cdn-icons-png.flaticon.com/512/822/822143.png"
        });
    } else {
        alert(`💊 Eslatma: ${pillName} dorisini ichish vaqti keldi!`);
    }
}

// --- O'ZBEKISTON VAQTINI TEKSHIRISH VA BILDORISHNOMA YUBORISH ---
function checkPillTimes() {
    // O'zbekiston vaqtini HH:MM formatida olamiz (Masalan: "08:00")
    const currentTime = new Date().toLocaleTimeString('uz-UZ', { 
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: false 
    });

    let pills = JSON.parse(localStorage.getItem("user_pills")) || [];
    
    pills.forEach(pill => {
        // Agar dori vaqti hozirgi soatga to'g'ri kelsa va bugun hali eslatilmagan bo'lsa
        if (pill.time === currentTime && !pill.notifiedToday) {
            sendPillNotification(pill.name);
            pill.notifiedToday = true; // Bir daqiqada qayta-qayta signal bermasligi uchun
        }
    });

    // Har yangi soat boshlanganda yoki tunda notifiedToday holatini tozalash kodi (ixtiyoriy)
    localStorage.setItem("user_pills", JSON.stringify(pills));
}

// --- DORILARNI RO'YXATGA QO'SHISH (KO'P LAB QO'SHISH IMKONIYaTI BILAN) ---
if (addPillBtn) {
    addPillBtn.onclick = () => {
        const pillValue = pillInput.value.trim();
        const timeInput = document.getElementById("pillTimeInput");
        const timeValue = timeInput ? timeInput.value : ""; // HTML input type="time" dan keladi (HH:MM)

        if (!pillValue || !timeValue) {
            alert("Iltimos, dori nomini va ichish vaqtini to'liq kiriting!");
            return;
        }

        let pills = JSON.parse(localStorage.getItem("user_pills")) || [];
        
        // Yangi dorini ob'ekt ko'rinishida qo'shish
        const newPill = { 
            name: pillValue, 
            time: timeValue,
            notifiedToday: false 
        };
        
        pills.push(newPill);
        localStorage.setItem("user_pills", JSON.stringify(pills));
        
        // Ro'yxatni yangilash
        renderPills();
        
        alert(`"${pillValue}" dorisi soat ${timeValue} ga muvaffaqiyatli qo'shildi!`);
        
        // Inputlarni tozalash
        pillInput.value = "";
        if (timeInput) timeInput.value = "";
    };
}

// --- DORILARNI EKRANGA CHIQARISH ---
function renderPills() {
    if (!pillList) return;
    pillList.innerHTML = "";
    let pills = JSON.parse(localStorage.getItem("user_pills")) || [];
    
    pills.forEach((pill, index) => {
        const pillName = typeof pill === 'object' ? pill.name : pill;
        // Sekund o'rniga chiroyli soat ko'rinishida chiqarish
        const pillTime = typeof pill === 'object' ? ` (Soat: ${pill.time})` : '';

        const li = document.createElement("li");
        li.innerHTML = `💊 <strong>${pillName}</strong>${pillTime} <button class="delete-btn" data-id="${index}">❌</button>`;
        pillList.appendChild(li);
    });
}

// --- DORILARNI O'CHIRISH ---
if (pillList) {
    pillList.addEventListener("click", (e) => {
        if (e.target.classList.contains("delete-btn")) {
            const index = e.target.getAttribute("data-id");
            let pills = JSON.parse(localStorage.getItem("user_pills")) || [];
            pills.splice(index, 1);
            localStorage.setItem("user_pills", JSON.stringify(pills));
            renderPills();
        }
    });
}