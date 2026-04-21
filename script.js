import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, set, onValue, remove } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// ১. Security: মাস্টার এডমিন সেটআপ
// এখানে আপনার পছন্দমতো ২টি ইমেইল এবং পাসওয়ার্ড দিন
const MASTER_ADMINS = [
    { email: "abdullahalabid539@gmail.com", pass: "amar_maa_baba@abid" }, 
    { email: "abc2243@gmail.com", pass: "1234@abc" }
];

window.checkAdminLogin = function() {
    const email = document.getElementById('adminEmail').value;
    const pass = document.getElementById('adminPass').value;
    const error = document.getElementById('errorMsg');

    const isValid = MASTER_ADMINS.find(user => user.email === email && user.pass === pass);

    if (isValid) {
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('mainDashboard').style.display = 'block';
    } else {
        error.style.display = 'block';
        alert("ভুল তথ্য! সঠিক এডমিন ইমেইল ব্যবহার করুন।");
    }
};

// ২. Firebase কনফিগারেশন
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "visachecknewzerland.firebaseapp.com",
    databaseURL: "https://visachecknewzerland-default-rtdb.firebaseio.com/",
    projectId: "visachecknewzerland",
    appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ৩. ডেটা সেভ/আপডেট ফাংশন
window.updateDatabase = function() {
    const email = document.getElementById('cEmail').value.trim();
    const name = document.getElementById('cName').value.trim();
    const passport = document.getElementById('cPassport').value.trim();
    const visa = document.getElementById('visatype').value;
    const status = document.getElementById('vStatus').value;
    const expiry = document.getElementById('cExpiryNumber').value;

    if (!email || !name || !passport || !expiry) {
        alert("সবগুলো ঘর পূরণ করুন!");
        return;
    }

    const safeEmail = email.replace(/\./g, ','); 

    set(ref(db, 'clients/' + safeEmail), {
        name: name,
        passport: passport,
        visa: visa,
        status: status,
        expiry: expiry,
        lastUpdate: new Date().toLocaleString()
    }).then(() => {
        alert("Data Saved Successfully!");
        resetForm();
    }).catch(err => alert("Error: " + err.message));
};

function resetForm() {
    document.getElementById('cEmail').value = "";
    document.getElementById('cName').value = "";
    document.getElementById('cPassport').value = "";
    document.getElementById('cEmail').disabled = false;
    document.getElementById('cExpiryNumber').disabled = "";

}

// ৪. ডেটা এডিট ফাংশন
window.editClient = function(key) {
    onValue(ref(db, 'clients/' + key), (snapshot) => {
        const data = snapshot.val();
        if(data) {
            document.getElementById('cEmail').value = key.replace(/,/g, '.');
            document.getElementById('cEmail').disabled = true;
            document.getElementById('cName').value = data.name;
            document.getElementById('cPassport').value = data.passport;
            document.getElementById('visatype').value = data.visa;
            document.getElementById('vStatus').value = data.status;
            document.getElementById('cExpiryNumber').value = data.status;
            window.scrollTo({top: 0, behavior: 'smooth'});
        }
    }, { onlyOnce: true });
};

// ৫. ডেটা ডিলিট ফাংশন
window.deleteClient = function(key) {
    if(confirm("Are you sure to delete?")) {
        remove(ref(db, 'clients/' + key));
    }
};

// ৬. টেবিল রেন্ডারিং
onValue(ref(db, 'clients/'), (snapshot) => {
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = "";
    
    snapshot.forEach((child) => {
        const data = child.val();
        const key = child.key;
        const displayEmail = key.replace(/,/g, '.');

        tableBody.innerHTML += `
            <tr>
                <td>${data.name}</td>
                <td>${displayEmail}</td>
                <td>${data.passport}</td>
                <td>${data.expiry}</td>
                
                <td><span class="status-badge">${data.status}</span></td>
                <td>
                    <button class="edit-btn" onclick="editClient('${key}')">Edit</button>
                    <button class="delete-btn" onclick="deleteClient('${key}')">Delete</button>
                </td>
            </tr>`;
    });
});