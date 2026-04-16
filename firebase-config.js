import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue, push, update, set } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyD5yPxMVCELvF7-OwdjdC8Tq8Sy76KAyhI",
  authDomain: "animemix-52cf1.firebaseapp.com",
  databaseURL: "https://animemix-52cf1-default-rtdb.firebaseio.com",
  projectId: "animemix-52cf1",
  storageBucket: "animemix-52cf1.firebasestorage.app",
  messagingSenderId: "773638597614",
  appId: "1:773638597614:web:1895464b2ad5980c143cff"
};

const app = initializeApp(firebaseConfig);
const fdb = getDatabase(app);
const animeRef = ref(fdb, 'animes');

// 🟢 مراقبة البيانات وتحديث الموقع
onValue(animeRef, (snapshot) => {
    const data = snapshot.val();
    
    // تحويل البيانات لمصفوفة عالمية يراها ملف index.html
    window.db = data ? Object.keys(data).map(key => ({ fbKey: key, ...data[key] })) : [];

    // تحديث الذاكرة المحلية للسرعة
    localStorage.setItem('amx_db', JSON.stringify(window.db));

    // تحديث الواجهة فوراً (الرئيسية، الإحصائيات، الإدمن)
    if (typeof renderHome === 'function') renderHome();
    if (typeof updateSt === 'function') updateSt();
    if (typeof renderG === 'function') renderG();
    
    // إذا كان المستخدم فاتح لوحة التحكم، قم بتحديثها
    if (document.getElementById('page-admin')?.classList.contains('active')) {
        if (typeof renderAdmin === 'function') renderAdmin();
    }
});

// 🔵 دالة حفظ الأنمي (مربوطة عالمياً)
window.saveAnime = function() {
    const nameAr = document.getElementById('af_a').value.trim();
    if(!nameAr) { toast('أدخل اسم الأنمي أولاً','e'); return; }
    
    const animeData = {
        an: nameAr,
        jn: document.getElementById('af_j').value || '',
        st: document.getElementById('af_s').value || '',
        yr: parseInt(document.getElementById('af_y').value) || 2026,
        rt: parseInt(document.getElementById('af_r').value) || 80,
        ss: document.getElementById('af_st').value,
        gn: document.getElementById('af_g').value.split(/[,،]/).map(g=>g.trim()),
        img: document.getElementById('af_img').value || window._localImgData || '',
        nw: document.getElementById('af_n').value === 'true',
        te: parseInt(document.getElementById('af_e').value) || 12,
        gr: Math.floor(Math.random() * 10)
    };

    if (window.editAid) {
        update(ref(fdb, 'animes/' + window.editAid), animeData).then(() => {
            toast('تم التحديث بنجاح ✅', 's'); closeModal('animeModal'); window.editAid = null;
        });
    } else {
        push(animeRef, animeData).then(() => {
            toast('تم الحفظ في السيرفر بنجاح ✅', 's'); closeModal('animeModal');
        });
    }
};

// 🔴 دالة حذف الأنمي من السيرفر
window.delAnime = function(fbKey) {
    if(!confirm('هل أنت متأكد من الحذف النهائي؟')) return;
    set(ref(fdb, 'animes/' + fbKey), null).then(() => toast('تم الحذف بنجاح 🗑️', 's'));
};
