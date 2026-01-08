document.addEventListener('DOMContentLoaded', function() {
    // Inisialisasi variabel global
    let currentQueue = 'A001';
    let selectedOperator = 'Operator 1';
    let operators = [
        { id: 1, name: 'Operator 1', active: true, currentQueue: 'A001' },
        { id: 2, name: 'Operator 2', active: true, currentQueue: 'B001' },
        { id: 3, name: 'Operator 3', active: true, currentQueue: 'C001' },
        { id: 4, name: 'Operator 4', active: true, currentQueue: 'D001' },
        { id: 5, name: 'Operator 5', active: true, currentQueue: 'E001' },
        { id: 6, name: 'Operator 6', active: true, currentQueue: 'F001' },
        { id: 7, name: 'Operator 7', active: true, currentQueue: 'G001' },
        { id: 8, name: 'Operator 8', active: true, currentQueue: 'H001' }
    ];
    
    // Elemen DOM
    const currentQueueElement = document.getElementById('current-queue');
    const displayQueueElement = document.getElementById('display-queue');
    const nextQueueElement = document.getElementById('next-queue');
    const selectedOperatorElement = document.getElementById('selected-operator');
    const displayOperatorElement = document.getElementById('display-operator');
    const callButton = document.getElementById('call-btn');
    const prevButton = document.getElementById('prev-number');
    const nextButton = document.getElementById('next-number');
    const setManualButton = document.getElementById('set-manual-btn');
    const manualQueueInput = document.getElementById('manual-queue');
    const resetButton = document.getElementById('reset-btn');
    const operatorGrid = document.querySelector('.operator-grid');
    const statusGrid = document.querySelector('.status-grid');
    const callSound = document.getElementById('call-sound');
    
    // Inisialisasi waktu
    function updateDateTime() {
        const now = new Date();
        const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
        
        document.getElementById('current-date').textContent = 
            now.toLocaleDateString('id-ID', dateOptions);
        document.getElementById('current-time').textContent = 
            now.toLocaleTimeString('id-ID', timeOptions);
    }
    
    // Update waktu setiap detik
    setInterval(updateDateTime, 1000);
    updateDateTime();
    
    // Inisialisasi operator
    function initializeOperators() {
        // Kosongkan grid operator
        operatorGrid.innerHTML = '';
        statusGrid.innerHTML = '';
        
        // Buat tombol operator untuk panel admin
        operators.forEach(operator => {
            const operatorButton = document.createElement('button');
            operatorButton.className = `operator-btn ${operator.id === 1 ? 'active' : ''}`;
            operatorButton.textContent = operator.name;
            operatorButton.dataset.id = operator.id;
            
            operatorButton.addEventListener('click', function() {
                // Hapus kelas active dari semua tombol
                document.querySelectorAll('.operator-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                
                // Tambahkan kelas active ke tombol yang diklik
                this.classList.add('active');
                
                // Perbarui operator yang dipilih
                selectedOperator = this.textContent;
                selectedOperatorElement.textContent = selectedOperator;
            });
            
            operatorGrid.appendChild(operatorButton);
            
            // Buat status operator untuk tampilan publik
            const statusItem = document.createElement('div');
            statusItem.className = `status-item ${operator.active ? 'active' : 'inactive'}`;
            
            statusItem.innerHTML = `
                <div class="status-name">${operator.name}</div>
                <div class="status-queue">${operator.currentQueue}</div>
                <div class="status-text">${operator.active ? 'Aktif' : 'Tidak Aktif'}</div>
            `;
            
            statusGrid.appendChild(statusItem);
        });
    }
    
    // Fungsi untuk memanggil antrian
    function callQueue() {
        // Update tampilan
        displayQueueElement.textContent = currentQueue;
        displayOperatorElement.textContent = selectedOperator;
        
        // Update status operator
        updateOperatorStatus();
        
        // Mainkan suara panggilan
        playCallSound();
        
        // Update antrian berikutnya
        updateNextQueue();
        
        // Tampilkan notifikasi
        showNotification(`Antrian ${currentQueue} dipanggil ke ${selectedOperator}`);
        
        // Update antrian saat ini ke berikutnya
        incrementQueue();
    }
    
    // Fungsi untuk memainkan suara panggilan
    function playCallSound() {
        // Mainkan suara notifikasi
        callSound.play();
        
        // Gunakan Web Speech API untuk suara wanita
        if ('speechSynthesis' in window) {
            // Hentikan pembicaraan yang sedang berlangsung
            speechSynthesis.cancel();
            
            // Buat objek ucapan
            const speech = new SpeechSynthesisUtterance();
            speech.text = `Nomor antrian ${currentQueue.split('').join(' ')} silakan menuju ${selectedOperator}`;
            speech.lang = 'id-ID';
            speech.rate = 0.9;
            speech.pitch = 1.2;
            
            // Pilih suara wanita jika tersedia
            const voices = speechSynthesis.getVoices();
            const femaleVoice = voices.find(voice => 
                voice.lang.includes('id') || voice.lang.includes('ID')
            );
            
            if (femaleVoice) {
                speech.voice = femaleVoice;
            }
            
            // Mulai berbicara
            speechSynthesis.speak(speech);
        } else {
            console.log("Web Speech API tidak didukung di browser ini.");
        }
    }
    
    // Fungsi untuk menambah nomor antrian
    function incrementQueue() {
        // Ekstrak angka dari antrian (misal: A001 -> 001)
        const prefix = currentQueue.charAt(0);
        const numberStr = currentQueue.substring(1);
        let number = parseInt(numberStr);
        
        // Tambah nomor
        number++;
        
        // Format ulang dengan leading zeros
        const formattedNumber = number.toString().padStart(3, '0');
        currentQueue = prefix + formattedNumber;
        
        // Update tampilan
        currentQueueElement.textContent = currentQueue;
        
        // Simpan ke localStorage
        localStorage.setItem('currentQueue', currentQueue);
    }
    
    // Fungsi untuk mengurangi nomor antrian
    function decrementQueue() {
        // Ekstrak angka dari antrian (misal: A001 -> 001)
        const prefix = currentQueue.charAt(0);
        const numberStr = currentQueue.substring(1);
        let number = parseInt(numberStr);
        
        // Pastikan tidak kurang dari 1
        if (number > 1) {
            number--;
            
            // Format ulang dengan leading zeros
            const formattedNumber = number.toString().padStart(3, '0');
            currentQueue = prefix + formattedNumber;
            
            // Update tampilan
            currentQueueElement.textContent = currentQueue;
            
            // Simpan ke localStorage
            localStorage.setItem('currentQueue', currentQueue);
            
            // Update antrian berikutnya
            updateNextQueue();
        }
    }
    
    // Fungsi untuk mengatur antrian secara manual
    function setManualQueue() {
        const manualValue = manualQueueInput.value.trim().toUpperCase();
        
        // Validasi format (huruf diikuti 3 angka)
        const queueRegex = /^[A-H][0-9]{3}$/;
        
        if (!queueRegex.test(manualValue)) {
            showNotification('Format nomor antrian tidak valid. Gunakan format: A001', 'error');
            return;
        }
        
        // Set antrian baru
        currentQueue = manualValue;
        currentQueueElement.textContent = currentQueue;
        
        // Update antrian berikutnya
        updateNextQueue();
        
        // Kosongkan input
        manualQueueInput.value = '';
        
        // Tampilkan notifikasi
        showNotification(`Nomor antrian diubah menjadi ${currentQueue}`);
        
        // Simpan ke localStorage
        localStorage.setItem('currentQueue', currentQueue);
    }
    
    // Fungsi untuk memperbarui antrian berikutnya
    function updateNextQueue() {
        // Ekstrak angka dari antrian saat ini
        const prefix = currentQueue.charAt(0);
        const numberStr = currentQueue.substring(1);
        let number = parseInt(numberStr);
        
        // Hitung antrian berikutnya
        number++;
        const formattedNumber = number.toString().padStart(3, '0');
        const nextQueue = prefix + formattedNumber;
        
        // Update tampilan
        nextQueueElement.textContent = nextQueue;
    }
    
    // Fungsi untuk memperbarui status operator
    function updateOperatorStatus() {
        // Cari operator yang aktif
        const activeOperator = operators.find(op => op.name === selectedOperator);
        
        if (activeOperator) {
            // Update antrian operator
            activeOperator.currentQueue = currentQueue;
            
            // Perbarui tampilan status
            const statusItems = document.querySelectorAll('.status-item');
            statusItems.forEach(item => {
                const operatorName = item.querySelector('.status-name').textContent;
                if (operatorName === selectedOperator) {
                    item.querySelector('.status-queue').textContent = currentQueue;
                }
            });
        }
    }
    
    // Fungsi untuk mereset antrian
    function resetQueue() {
        if (confirm('Apakah Anda yakin ingin mereset antrian hari ini? Tindakan ini akan mengatur ulang semua nomor antrian.')) {
            // Reset antrian ke A001
            currentQueue = 'A001';
            currentQueueElement.textContent = currentQueue;
            displayQueueElement.textContent = 'A001';
            
            // Reset operator
            operators.forEach(operator => {
                // Reset antrian operator berdasarkan huruf
                const prefix = String.fromCharCode(64 + operator.id); // A, B, C, ...
                operator.currentQueue = `${prefix}001`;
            });
            
            // Update tampilan
            updateNextQueue();
            initializeOperators();
            
            // Reset localStorage
            localStorage.setItem('currentQueue', currentQueue);
            
            // Tampilkan notifikasi
            showNotification('Sistem antrian telah direset ke awal');
        }
    }
    
    // Fungsi untuk menampilkan notifikasi
    function showNotification(message, type = 'success') {
        // Buat elemen notifikasi
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Tambahkan style untuk notifikasi
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background-color: ${type === 'success' ? '#28a745' : '#dc3545'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideIn 0.3s ease-out;
        `;
        
        // Tambahkan ke body
        document.body.appendChild(notification);
        
        // Hapus setelah 3 detik
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
        
        // Tambahkan animasi CSS
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        
        if (!document.querySelector('#notification-style')) {
            style.id = 'notification-style';
            document.head.appendChild(style);
        }
    }
    
    // Muat data dari localStorage jika ada
    function loadFromLocalStorage() {
        const savedQueue = localStorage.getItem('currentQueue');
        if (savedQueue) {
            currentQueue = savedQueue;
            currentQueueElement.textContent = currentQueue;
            updateNextQueue();
        }
    }
    
    // Event listeners
    callButton.addEventListener('click', callQueue);
    
    prevButton.addEventListener('click', decrementQueue);
    
    nextButton.addEventListener('click', incrementQueue);
    
    setManualButton.addEventListener('click', setManualQueue);
    
    manualQueueInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            setManualQueue();
        }
    });
    
    resetButton.addEventListener('click', resetQueue);
    
    // Inisialisasi
    initializeOperators();
    loadFromLocalStorage();
    updateNextQueue();
    
    // Set interval untuk mengubah status operator secara acak (simulasi)
    setInterval(() => {
        // Acak status operator (hanya untuk simulasi)
        const randomIndex = Math.floor(Math.random() * operators.length);
        const randomOperator = operators[randomIndex];
        
        // Toggle status aktif/tidak aktif
        randomOperator.active = !randomOperator.active;
        
        // Perbarui tampilan
        const statusItems = document.querySelectorAll('.status-item');
        statusItems[randomIndex].classList.toggle('active');
        statusItems[randomIndex].classList.toggle('inactive');
        
        const statusText = statusItems[randomIndex].querySelector('.status-text');
        statusText.textContent = randomOperator.active ? 'Aktif' : 'Tidak Aktif';
    }, 15000); // Setiap 15 detik
});