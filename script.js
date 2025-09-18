document.addEventListener("DOMContentLoaded", () => {
    // --- Navigasi & Animasi (Tidak ada perubahan) ---
    const hamburger = document.querySelector(".hamburger");
    const navLinks = document.querySelector(".nav-links");
    const dropdown = document.querySelector(".dropdown");
    hamburger.addEventListener("click", () => {
        hamburger.classList.toggle("active");
        navLinks.classList.toggle("active");
    });
    document.querySelectorAll(".nav-links a").forEach(link => {
        link.addEventListener("click", () => {
            if (!link.classList.contains('wp-parent')) {
                 hamburger.classList.remove("active");
                 navLinks.classList.remove("active");
            }
        });
    });
    dropdown.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && e.target.classList.contains('wp-parent')) {
            dropdown.classList.toggle('open');
        }
    });
    const sections = document.querySelectorAll("section[id]");
    const navLi = document.querySelectorAll("header nav ul li a");
    const workProgramParent = document.querySelector('a.wp-parent');
    const observerOptions = { rootMargin: "-40% 0px -60% 0px", threshold: 0 };
    const sectionObserver = new IntersectionObserver((entries) => {
        let isWpSectionVisible = false;
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                let currentId = entry.target.getAttribute("id");
                navLi.forEach(a => {
                    a.classList.remove("active");
                    if (a.getAttribute("href") === `#${currentId}`) a.classList.add("active");
                });
                if(entry.target.classList.contains('wp-section')) isWpSectionVisible = true;
            }
        });
        workProgramParent.classList.toggle('active', isWpSectionVisible);
    }, observerOptions);
    sections.forEach(section => sectionObserver.observe(section));
    const fadeInElements = document.querySelectorAll('.fade-in');
    const fadeInObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeInObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    fadeInElements.forEach(el => fadeInObserver.observe(el));

    // --- LOGIKA ELECTION YANG DIPERBAIKI ---

    const positions = [
        "Wakil Ketua", "Sekretaris", "Bendahara", "Koordinator Coaching", 
        "Koordinator HRD", "Koordinator Training", "Koordinator Media", 
        "Koordinator Public Relation"
    ];

    function createPositionOptions() {
        return positions.map(p => `<option value="${p}">${p}</option>`).join('');
    }

    // Fungsi helper untuk mengelola status baris/kartu
    function setRowState(row, state) {
        row.classList.remove('approved', 'declined');
        const inputs = row.querySelectorAll('input, select');
        
        if (state === 'approved' || state === 'declined') {
            row.classList.add(state);
            inputs.forEach(input => input.disabled = true);
        } else { // 'editing'
            inputs.forEach(input => input.disabled = false);
        }
    }

    // -- Aklamasi Logic (Logika Baru) --
    const aklamasiList = document.getElementById('aklamasi-list');
    document.getElementById('add-aklamasi').addEventListener('click', () => {
        const row = document.createElement('div');
        row.className = 'aklamasi-row';
        row.innerHTML = `
            <input type="text" placeholder="Nama">
            <select>${createPositionOptions()}</select>
            <button class="btn-action btn-setuju">Setuju</button>
            <button class="btn-action btn-tolak">Tolak</button>
            <button class="btn-action btn-ubah">Ubah</button>
            <button class="btn-action btn-hapus">Hapus</button>
        `;
        aklamasiList.appendChild(row);
    });

    aklamasiList.addEventListener('click', (e) => {
        const row = e.target.closest('.aklamasi-row');
        if (!row) return;

        if (e.target.classList.contains('btn-setuju')) setRowState(row, 'approved');
        else if (e.target.classList.contains('btn-tolak')) setRowState(row, 'declined');
        else if (e.target.classList.contains('btn-ubah')) setRowState(row, 'editing');
        else if (e.target.classList.contains('btn-hapus')) row.remove();
    });
    
    // -- Musyawarah Logic (Logika Baru) --
    const musyawarahList = document.getElementById('musyawarah-list');
    document.getElementById('add-musyawarah').addEventListener('click', () => {
        const card = document.createElement('div');
        card.className = 'musyawarah-card';
        card.innerHTML = `
            <p>Nama: <span><input type="text" placeholder="...nama"></span></p>
            <p>Jabatan: <span><select>${createPositionOptions()}</select></span></p>
            <div class="musyawarah-controls">
                <button class="btn-action btn-setuju">Setuju</button>
                <button class="btn-action btn-tolak">Tolak</button>
                <button class="btn-action btn-ubah">Ubah</button>
                <button class="btn-action btn-hapus">Hapus</button>
            </div>
        `;
        musyawarahList.appendChild(card);
    });

    musyawarahList.addEventListener('click', e => {
        const card = e.target.closest('.musyawarah-card');
        if (!card) return;

        if (e.target.classList.contains('btn-setuju')) setRowState(card, 'approved');
        else if (e.target.classList.contains('btn-tolak')) setRowState(card, 'declined');
        else if (e.target.classList.contains('btn-ubah')) setRowState(card, 'editing');
        else if (e.target.classList.contains('btn-hapus')) card.remove();
    });

    // -- Voting Logic (Tidak ada perubahan, tapi akan lebih mulus karena CSS baru) --
    const votingList = document.getElementById('voting-list');
    document.getElementById('add-voter').addEventListener('click', () => {
        const row = document.createElement('div');
        row.className = 'voting-row';
        row.innerHTML = `<input type="text" placeholder="Nama Kandidat"><input type="number" class="points-input" value="0" min="0"><button class="btn-action btn-hapus">🗑</button>`;
        votingList.appendChild(row);
    });
    
    // Fungsi sort ini sudah benar. appendChild akan MEMINDAHKAN elemen DOM jika sudah ada,
    // sehingga ini adalah cara yang efisien untuk menyortir ulang.
    function sortVote() {
        const rows = [...votingList.querySelectorAll('.voting-row')];
        rows.sort((a, b) => (parseInt(b.querySelector('.points-input').value) || 0) - (parseInt(a.querySelector('.points-input').value) || 0));
        rows.forEach(row => votingList.appendChild(row));
    }

    votingList.addEventListener('input', e => { if (e.target.classList.contains('points-input')) sortVote(); });
    votingList.addEventListener('click', e => { if (e.target.classList.contains('btn-hapus')) e.target.closest('.voting-row').remove(); });

    // -- Random Wheel Logic (Tidak ada perubahan) --
    let theWheel = new Winwheel({
        'numSegments'  : 8, 'outerRadius'  : 180,
        'segments'     : [
           {'fillStyle' : '#C32F2E', 'text' : 'Nama 1', 'textFillStyle' : '#fff'}, {'fillStyle' : '#001f3f', 'text' : 'Nama 2', 'textFillStyle' : '#fff'},
           {'fillStyle' : '#FFC107', 'text' : 'Nama 3', 'textFillStyle' : '#333'}, {'fillStyle' : '#C32F2E', 'text' : 'Nama 4', 'textFillStyle' : '#fff'},
           {'fillStyle' : '#001f3f', 'text' : 'Nama 5', 'textFillStyle' : '#fff'}, {'fillStyle' : '#FFC107', 'text' : 'Nama 6', 'textFillStyle' : '#333'},
           {'fillStyle' : '#C32F2E', 'text' : 'Nama 7', 'textFillStyle' : '#fff'}, {'fillStyle' : '#001f3f', 'text' : 'Nama 8', 'textFillStyle' : '#fff'}
        ],
        'animation' : { 'type' : 'spinToStop', 'duration' : 5, 'spins' : 8, 'callbackFinished' : alertPrize }
    });
    document.getElementById('update-wheel-btn').addEventListener('click', () => {
        const nameList = document.getElementById('name-list').value.split('\n').filter(name => name.trim() !== '');
        if(nameList.length === 0) { alert("Masukkan nama!"); return; }
        theWheel.clearCanvas(); theWheel.numSegments = nameList.length;
        const colors = ['#C32F2E', '#001f3f', '#FFC107'];
        let newSegments = [];
        for(let i=0; i<nameList.length; i++) {
            let color = colors[i % colors.length];
            let textFill = (color === '#FFC107') ? '#333' : '#fff';
            newSegments.push({'fillStyle' : color, 'text' : nameList[i], 'textFillStyle': textFill});
        }
        theWheel.segments = newSegments; theWheel.draw();
    });
    document.getElementById('spin_button').addEventListener('click', () => theWheel.startAnimation());
    function alertPrize(indicatedSegment) {
        alert("Selamat kepada: " + indicatedSegment.text + "!");
        theWheel.stopAnimation(false); theWheel.rotationAngle = 0; theWheel.draw();
    }
});

// --- Tab Functionality (Tidak ada perubahan) ---
function openTab(evt, tabName) {
    let i, tabcontent, tablinks;
    tabcontent = document.getElementsByClassName("tab-content");
    for (i = 0; i < tabcontent.length; i++) tabcontent[i].style.display = "none";
    tablinks = document.getElementsByClassName("tab-link");
    for (i = 0; i < tablinks.length; i++) tablinks[i].className = tablinks[i].className.replace(" active", "");
    document.getElementById(tabName).style.display = "block";
    evt.currentTarget.className += " active";
}