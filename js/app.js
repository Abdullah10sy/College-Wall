import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-analytics.js";
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBNDvitAEKxDwKMKQcHgwikae7z7yrVppI",
  authDomain: "cahcet-friends.firebaseapp.com",
  projectId: "cahcet-friends",
  storageBucket: "cahcet-friends.firebasestorage.app",
  messagingSenderId: "994537103779",
  appId: "1:994537103779:web:664f93ab63658a323d7a16",
  measurementId: "G-4W67PXYPL1"
};

// Initialize Firebase Auth
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

// Initialize Supabase (Database & Storage)
const supabaseUrl = 'https://lynwfgobdpsjgigccrlr.supabase.co';
const supabaseKey = 'sb_publishable_fnysTSkkCM1lBuA8AfYtLQ_s5sOHgAH';
const supabase = createClient(supabaseUrl, supabaseKey);

document.addEventListener('DOMContentLoaded', () => {
    let currentUserUid = null;

    // ---- Navbar Scroll Hide Logic ----
    const navbar = document.querySelector('.navbar');
    let scrollTimeout;
    
    window.addEventListener('scroll', () => {
        navbar.classList.remove('hidden');
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            if(window.scrollY > 50) {
                navbar.classList.add('hidden');
            }
        }, 1500);
    });

    window.addEventListener('mousemove', (e) => {
        if(e.clientY <= 100) {
            navbar.classList.remove('hidden');
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                if(window.scrollY > 50 && e.clientY > 100) {
                    navbar.classList.add('hidden');
                }
            }, 1500);
        }
    });

    // ---- Custom Cursor ----
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });

    // Animate outline for smoothness
    function animateCursor() {
        let dx = mouseX - outlineX;
        let dy = mouseY - outlineY;
        
        outlineX += dx * 0.15;
        outlineY += dy * 0.15;
        
        cursorOutline.style.left = `${outlineX}px`;
        cursorOutline.style.top = `${outlineY}px`;
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Cursor Hover States
    const interactives = document.querySelectorAll('a, button, .magnetic, .frame-box');
    interactives.forEach(el => {
        el.addEventListener('mouseenter', () => cursorOutline.classList.add('hover-state'));
        el.addEventListener('mouseleave', () => cursorOutline.classList.remove('hover-state'));
    });

    // ---- Magnetic Effect ----
    const magnetics = document.querySelectorAll('.magnetic');
    magnetics.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const h = rect.width / 2;
            const x = e.clientX - rect.left - h;
            const y = e.clientY - rect.top - h;
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = `translate(0px, 0px)`;
        });
    });

    // ---- 3D Tilt Effect ----
    const tiltEls = document.querySelectorAll('.tilt-el');
    tiltEls.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;
            
            el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            el.style.transition = 'transform 0.5s ease';
        });

        el.addEventListener('mouseenter', () => {
             el.style.transition = 'none';
        });
    });

    // ---- Scroll Reveal (Intersection Observer) ----
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal-up, .reveal-down').forEach(el => observer.observe(el));

    // ---- Memory Wall Generation ----
    const wallGrid = document.getElementById('wallGrid');
    const TOTAL_FRAMES = 34;
    let savedWall = {};

    function loadWallData() {
        const key = currentUserUid ? `cahcetWall_${currentUserUid}` : 'cahcetWall';
        savedWall = JSON.parse(localStorage.getItem(key)) || {};
        
        for(let i = 0; i < TOTAL_FRAMES; i++) {
            const frame = wallGrid.querySelector(`[data-index="${i}"]`);
            if(frame) {
                if(savedWall[i]) {
                    frame.classList.add('filled');
                    frame.innerHTML = `<img src="${savedWall[i]}" alt="Memory">`;
                } else {
                    frame.classList.remove('filled');
                    frame.innerHTML = '';
                }
            }
        }
    }
    
    // Define a standard, fixed masonry layout to prevent shifting on refresh
    const colSpanIndices = [2, 7, 12, 19, 24, 27];
    const rowSpanIndices = [1, 6, 14, 17, 22, 28, 31];
    const giantFrameIndex = 11; // 3x3 frame

    for(let i = 0; i < TOTAL_FRAMES; i++) {
        const frame = document.createElement('div');
        frame.classList.add('frame-box', 'tilt-el');
        
        // Apply consistent masonry classes based on index instead of Math.random()
        if (i === giantFrameIndex) {
            frame.classList.add('span-col-3', 'span-row-3');
        } else {
            if(colSpanIndices.includes(i)) frame.classList.add('span-col-2');
            if(rowSpanIndices.includes(i)) frame.classList.add('span-row-2');
        }
        
        frame.dataset.index = i;
        frame.addEventListener('click', () => openModal(frame));
        wallGrid.appendChild(frame);
        
        // Re-apply tilt and cursor logic to new elements
        applyInteractiveToEl(frame);
    }

    function applyInteractiveToEl(el) {
        el.addEventListener('mouseenter', () => cursorOutline.classList.add('hover-state'));
        el.addEventListener('mouseleave', () => cursorOutline.classList.remove('hover-state'));
        
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const rotateX = (((e.clientY - rect.top) - rect.height/2) / (rect.height/2)) * -5;
            const rotateY = (((e.clientX - rect.left) - rect.width/2) / (rect.width/2)) * 5;
            el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
            el.style.transition = 'transform 0.5s ease';
        });
        el.addEventListener('mouseenter', () => { el.style.transition = 'none'; });
    }

    // ---- Upload Modal Logic ----
    const modal = document.getElementById('uploadModal');
    const closeBtn = document.getElementById('closeModal');
    const fileInput = document.getElementById('fileInput');
    const dropZone = document.getElementById('dropZone');
    const submitBtn = document.getElementById('submitBtn');
    const removeBtn = document.getElementById('removeBtn');
    
    let currentTargetFrame = null;
    let selectedImageFile = null;

    function openModal(target) {
        currentTargetFrame = target;
        modal.classList.add('active');
        fileInput.value = '';
        selectedImageFile = null;
        dropZone.innerHTML = `<div class="upload-pulse"></div><i class="fa-solid fa-cloud-arrow-up"></i><p>Drag an image here or click to browse</p>`;
        
        const modalTitle = modal.querySelector('h3');
        if (target.classList.contains('filled')) {
            modalTitle.innerText = 'Re-upload Memory';
            if(removeBtn) removeBtn.style.display = 'block';
            submitBtn.innerText = 'UPDATE IMAGE';
        } else {
            modalTitle.innerText = 'Drop a Memory';
            if(removeBtn) removeBtn.style.display = 'none';
            submitBtn.innerText = 'PIN IT';
        }
    }

    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    dropZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', function() {
        if (this.files.length) handleFile(this.files[0]);
    });

    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.borderStyle = 'solid'; });
    dropZone.addEventListener('dragleave', () => { dropZone.style.borderStyle = 'dashed'; });
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderStyle = 'dashed';
        if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });

    function handleFile(file) {
        if (!file.type.startsWith('image/')) return;
        selectedImageFile = file;
        dropZone.innerHTML = `<i class="fa-solid fa-check"></i><p>Ready to pin!</p>`;
    }

    submitBtn.addEventListener('click', () => {
        if (!selectedImageFile || !currentTargetFrame) return;
        
        submitBtn.innerText = "UPLOADING...";
        
        const index = currentTargetFrame.dataset.index;
        const filePath = `users/${currentUserUid}/wall_${index}_${selectedImageFile.name}`;

        supabase.storage.from('college_media').upload(filePath, selectedImageFile, { upsert: true }).then(({ data, error }) => {
            if (error) throw error;
            const { data: { publicUrl } } = supabase.storage.from('college_media').getPublicUrl(filePath);

            currentTargetFrame.classList.add('filled');
            currentTargetFrame.innerHTML = `<img src="${publicUrl}" alt="Memory">`;
            
            savedWall[index] = publicUrl;
            const key = currentUserUid ? `cahcetWall_${currentUserUid}` : 'cahcetWall';
            localStorage.setItem(key, JSON.stringify(savedWall));

            modal.classList.remove('active');
            submitBtn.innerText = 'UPDATE IMAGE';
        }).catch((error) => {
            console.error(error);
            alert("Supabase Upload failed (did you create a public 'college_media' bucket?): " + error.message);
            submitBtn.innerText = 'UPDATE IMAGE';
        });
    });

    if(removeBtn) {
        removeBtn.addEventListener('click', () => {
            if(!currentTargetFrame) return;
            currentTargetFrame.classList.remove('filled');
            currentTargetFrame.innerHTML = '';
            
            const index = currentTargetFrame.dataset.index;
            if (savedWall[index]) {
                delete savedWall[index];
                const key = currentUserUid ? `cahcetWall_${currentUserUid}` : 'cahcetWall';
                localStorage.setItem(key, JSON.stringify(savedWall));
            }
            
            modal.classList.remove('active');
        });
    }

    // ---- Letters Logic (10 Saved Panels) ----
    const lettersGrid = document.getElementById('lettersGrid');
    const letterModal = document.getElementById('letterModal');
    const closeLetterModalBtn = document.getElementById('closeLetterModal');
    const letterAuthorInput = document.getElementById('letterAuthor');
    const letterBodyInput = document.getElementById('letterBody');
    const submitLetterBtn = document.getElementById('submitLetterBtn');
    
    let currentLetterTargetIdx = null;

    // Load from local storage or initiate 10 empty
    let savedLetters = [];

    function loadLettersData() {
        const key = currentUserUid ? `cahcetLetters_${currentUserUid}` : 'cahcetLetters';
        savedLetters = JSON.parse(localStorage.getItem(key));
        if(!savedLetters || savedLetters.length !== 10) {
            savedLetters = new Array(10).fill(null);
        }
        renderLetters();
    }

    function renderLetters() {
        if(!lettersGrid) return;
        lettersGrid.innerHTML = '';
        savedLetters.forEach((letterData, idx) => {
            const card = document.createElement('div');
            card.classList.add('letter-card', 'tilt-el');
            card.dataset.idx = idx;

            if(!letterData) {
                card.classList.add('empty');
                card.innerHTML = `<i class="fa-solid fa-pen-nib"></i><p>Write a Letter...</p>`;
                card.addEventListener('click', () => openLetterModal(idx));
            } else {
                card.innerHTML = `
                    <div class="letter-content">"${letterData.body.replace(/\n/g, '<br>')}"</div>
                    <div class="letter-author">- ${letterData.author || 'Anonymous'}</div>
                `;
                // Allow editing if already existing by clicking? We can add that if we want, but letting them be permanent is cool too.
                // We'll let them click to edit to make testing easier.
                card.addEventListener('click', () => {
                    openLetterModal(idx);
                    letterBodyInput.value = letterData.body;
                    letterAuthorInput.value = letterData.author;
                });
            }
            lettersGrid.appendChild(card);
            applyInteractiveToEl(card); // reuse previous function for 3D tilt
        });
    }

    loadLettersData();

    function openLetterModal(idx) {
        currentLetterTargetIdx = idx;
        letterModal.classList.add('active');
    }

    if(closeLetterModalBtn) {
        closeLetterModalBtn.addEventListener('click', () => {
            letterModal.classList.remove('active');
        });
    }

    if(submitLetterBtn) {
        submitLetterBtn.addEventListener('click', () => {
            const body = letterBodyInput.value.trim();
            const author = letterAuthorInput.value.trim();
            
            if(!body) {
                alert('The letter cannot be empty.');
                return;
            }

            savedLetters[currentLetterTargetIdx] = { body, author };
            const key = currentUserUid ? `cahcetLetters_${currentUserUid}` : 'cahcetLetters';
            localStorage.setItem(key, JSON.stringify(savedLetters));
            
            renderLetters();
            letterModal.classList.remove('active');
        });
    }

    // ---- Events Logic (Editable Epic Nights with Photos) ----
    const eventsTrack = document.getElementById('eventsTrack');
    const eventModal = document.getElementById('eventModal');
    const closeEventModalBtn = document.getElementById('closeEventModal');
    const eventTitleInput = document.getElementById('eventTitleInput');
    const eventDescInput = document.getElementById('eventDescInput');
    const saveEventBtn = document.getElementById('saveEventBtn');

    // Image nodes
    const eventDropZone = document.getElementById('eventDropZone');
    const eventFileInput = document.getElementById('eventFileInput');

    let currentEventEditIdx = null;
    let selectedEventImageFile = null;

    const defaultEvents = [
        { icon: 'fa-music', title: "Synapse Fest '23", desc: "The night the campus echoed with music.", image: null },
        { icon: 'fa-trophy', title: "Hackathon Victory", desc: "48 hours of code and coffee.", image: null },
        { icon: 'fa-graduation-cap', title: "Class of 2024", desc: "Tossing hats and looking forward.", image: null },
        { icon: 'fa-masks-theater', title: "Cultural Eve", desc: "Colors, dance, and traditions.", image: null },
        { icon: 'fa-camera-retro', title: "Flashback Friday", desc: "A snapshot into the greatest times.", image: null },
        { icon: 'fa-campground', title: "Weekend Retreat", desc: "Escaping the books for an adventure.", image: null }
    ];

    let savedEvents = [];

    function loadEventsData() {
        const key = currentUserUid ? `cahcetEvents_${currentUserUid}` : 'cahcetEvents';
        savedEvents = JSON.parse(localStorage.getItem(key));
        if(!savedEvents || savedEvents.length === 0) {
            savedEvents = JSON.parse(JSON.stringify(defaultEvents));
        } else if (savedEvents.length < defaultEvents.length) {
            // Append missing slots for existing users securely
            const missingVars = defaultEvents.slice(savedEvents.length);
            savedEvents = [...savedEvents, ...JSON.parse(JSON.stringify(missingVars))];
            localStorage.setItem(key, JSON.stringify(savedEvents));
        }
        renderEvents();
    }

    function renderEvents() {
        if(!eventsTrack) return;
        eventsTrack.innerHTML = '';
        savedEvents.forEach((evt, idx) => {
            const card = document.createElement('div');
            card.classList.add('event-card', 'tilt-el');
            card.style.cursor = 'none';

            const bgTemplate = evt.image 
                ? `<div style="position: absolute; inset: 0; background: url('${evt.image}') center/cover; opacity: 0.5;"></div>`
                : `<div class="event-placeholder"><i class="fa-solid ${evt.icon}"></i></div>`;

            card.innerHTML = `
                <div class="event-card-inner">
                    ${bgTemplate}
                    <div class="event-overlay" style="position: relative; z-index: 2;">
                        <h3>${evt.title}</h3>
                        <p>${evt.desc}</p>
                    </div>
                </div>
            `;
            
            // Editable click action
            card.addEventListener('click', () => {
                currentEventEditIdx = idx;
                eventTitleInput.value = evt.title;
                eventDescInput.value = evt.desc;
                
                // Reset drop zone state
                selectedEventImageFile = null;
                if(eventDropZone) eventDropZone.innerHTML = `<div class="upload-pulse"></div><i class="fa-solid fa-image"></i><p>Drop a cover photo</p>`;
                if(eventFileInput) eventFileInput.value = '';

                eventModal.classList.add('active');
            });

            eventsTrack.appendChild(card);
            applyInteractiveToEl(card);
        });
    }

    loadEventsData();

    if(closeEventModalBtn) {
        closeEventModalBtn.addEventListener('click', () => {
            eventModal.classList.remove('active');
        });
    }

    // Drag and Drop Logic
    if(eventDropZone && eventFileInput) {
        eventDropZone.addEventListener('click', () => eventFileInput.click());
        
        eventFileInput.addEventListener('change', function() {
            if (this.files.length) handleEventFile(this.files[0]);
        });
        
        eventDropZone.addEventListener('dragover', (e) => { e.preventDefault(); eventDropZone.style.borderStyle = 'solid'; });
        eventDropZone.addEventListener('dragleave', () => { eventDropZone.style.borderStyle = 'dashed'; });
        eventDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            eventDropZone.style.borderStyle = 'dashed';
            if (e.dataTransfer.files.length) handleEventFile(e.dataTransfer.files[0]);
        });
    }

    function handleEventFile(file) {
        if (!file.type.startsWith('image/')) return;
        selectedEventImageFile = file;
        eventDropZone.innerHTML = `<i class="fa-solid fa-check"></i><p>Photo loaded!</p>`;
    }

    if(saveEventBtn) {
        saveEventBtn.addEventListener('click', () => {
            if(currentEventEditIdx !== null) {
                const newTitle = eventTitleInput.value.trim() || 'Untitled Event';
                const newDesc = eventDescInput.value.trim() || 'No description provided.';
                
                savedEvents[currentEventEditIdx].title = newTitle;
                savedEvents[currentEventEditIdx].desc = newDesc;
                
                if(selectedEventImageFile) {
                    saveEventBtn.innerText = "UPLOADING...";
                    const filePath = `users/${currentUserUid}/event_${currentEventEditIdx}_${selectedEventImageFile.name}`;
                    
                    supabase.storage.from('college_media').upload(filePath, selectedEventImageFile, { upsert: true }).then(({ data, error }) => {
                        if (error) throw error;
                        const { data: { publicUrl } } = supabase.storage.from('college_media').getPublicUrl(filePath);

                        savedEvents[currentEventEditIdx].image = publicUrl;
                        const key = currentUserUid ? `cahcetEvents_${currentUserUid}` : 'cahcetEvents';
                        localStorage.setItem(key, JSON.stringify(savedEvents));
                        renderEvents();
                        eventModal.classList.remove('active');
                        saveEventBtn.innerText = 'SAVE EVENT';
                    }).catch((error) => {
                        console.error(error);
                        alert("Supabase Upload failed: " + error.message);
                        saveEventBtn.innerText = 'SAVE EVENT';
                    });
                } else {
                    // Just update text without changing existing image
                    const key = currentUserUid ? `cahcetEvents_${currentUserUid}` : 'cahcetEvents';
                    localStorage.setItem(key, JSON.stringify(savedEvents));
                    renderEvents();
                    eventModal.classList.remove('active');
                }
            }
        });
    }

    // ---- Videos Logic (Uploadable Short Clips) ----
    const videosGrid = document.getElementById('videosGrid');
    const videoModal = document.getElementById('videoModal');
    const closeVideoModalBtn = document.getElementById('closeVideoModal');
    const saveVideoBtn = document.getElementById('saveVideoBtn');

    const videoDropZone = document.getElementById('videoDropZone');
    const videoFileInput = document.getElementById('videoFileInput');

    let currentVideoTargetIdx = null;
    let selectedVideoFile = null;

    let savedVideos = [];

    function loadVideosData() {
        const key = currentUserUid ? `cahcetVideos_${currentUserUid}` : 'cahcetVideos';
        savedVideos = JSON.parse(localStorage.getItem(key));
        if(!savedVideos) {
            savedVideos = new Array(4).fill(null);
        } else if (savedVideos.length > 4) {
            savedVideos = savedVideos.slice(0, 4);
            localStorage.setItem(key, JSON.stringify(savedVideos));
        }
        renderVideos();
    }

    function renderVideos() {
        if(!videosGrid) return;
        videosGrid.innerHTML = '';
        savedVideos.forEach((videoData, idx) => {
            const card = document.createElement('div');
            card.classList.add('video-card', 'tilt-el');
            card.dataset.idx = idx;

            if(!videoData) {
                card.classList.add('empty');
                card.innerHTML = `<i class="fa-solid fa-film"></i><p>Add a clip...</p>`;
            } else {
                card.style.cursor = 'pointer';
                if(videoData.includes('youtube.com') || videoData.includes('youtu.be')) {
                    card.innerHTML = `<iframe class="video-frame" src="${videoData}" allowfullscreen style="pointer-events: none;"></iframe>`;
                } else {
                    card.innerHTML = `<video class="video-frame" src="${videoData}" autoplay loop muted playsinline style="object-fit: cover; pointer-events: none;"></video>`;
                }
            }
            
            card.addEventListener('click', () => openVideoModal(idx));
            videosGrid.appendChild(card);
            applyInteractiveToEl(card);
        });
    }

    loadVideosData();

    function openVideoModal(idx) {
        currentVideoTargetIdx = idx;
        selectedVideoFile = null;
        if(videoDropZone) videoDropZone.innerHTML = `<div class="upload-pulse"></div><i class="fa-solid fa-film"></i><p>Drop a video file (.mp4)</p>`;
        if(videoFileInput) videoFileInput.value = '';
        videoModal.classList.add('active');
    }

    if(closeVideoModalBtn) {
        closeVideoModalBtn.addEventListener('click', () => {
            videoModal.classList.remove('active');
        });
    }

    // Drag and Drop Logic for Videos
    if(videoDropZone && videoFileInput) {
        videoDropZone.addEventListener('click', () => videoFileInput.click());
        
        videoFileInput.addEventListener('change', function() {
            if (this.files.length) handleVideoFile(this.files[0]);
        });
        
        videoDropZone.addEventListener('dragover', (e) => { e.preventDefault(); videoDropZone.style.borderStyle = 'solid'; });
        videoDropZone.addEventListener('dragleave', () => { videoDropZone.style.borderStyle = 'dashed'; });
        videoDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            videoDropZone.style.borderStyle = 'dashed';
            if (e.dataTransfer.files.length) handleVideoFile(e.dataTransfer.files[0]);
        });
    }

    function handleVideoFile(file) {
        if (!file.type.startsWith('video/')) return;
        if (file.size > 50 * 1024 * 1024) {
            alert('File too large! Please upload a video under 50MB.');
            return;
        }
        selectedVideoFile = file;
        videoDropZone.innerHTML = `<i class="fa-solid fa-check"></i><p>Video loaded successfully!</p>`;
    }

    if(saveVideoBtn) {
        saveVideoBtn.addEventListener('click', () => {
             if(!selectedVideoFile) {
                alert('Please drop a video file.');
                return;
            }
            
            saveVideoBtn.innerText = "UPLOADING...";
            
            const filePath = `users/${currentUserUid}/video_${currentVideoTargetIdx}_${selectedVideoFile.name}`;
            
            supabase.storage.from('college_media').upload(filePath, selectedVideoFile, { upsert: true }).then(({ data, error }) => {
                if (error) throw error;
                const { data: { publicUrl } } = supabase.storage.from('college_media').getPublicUrl(filePath);

                savedVideos[currentVideoTargetIdx] = publicUrl;
                const key = currentUserUid ? `cahcetVideos_${currentUserUid}` : 'cahcetVideos';
                localStorage.setItem(key, JSON.stringify(savedVideos));
                renderVideos();
                videoModal.classList.remove('active');
                saveVideoBtn.innerText = 'UPLOAD TO VAULT';
            }).catch((error) => {
                console.error(error);
                alert("Supabase Upload failed: " + error.message);
                saveVideoBtn.innerText = 'UPLOAD TO VAULT';
            });
        });
    }

    // ---- Firebase Auth Gate Logic ----
    const authGate = document.getElementById('authGate');
    const mainApp = document.getElementById('mainApp');
    const googleLoginBtn = document.getElementById('googleLoginBtn');
    const loginBtn = document.getElementById('loginBtn'); // The nav button

    const provider = new GoogleAuthProvider();

    // Trigger Google Popup
    if(googleLoginBtn) {
        googleLoginBtn.addEventListener('click', () => {
            signInWithPopup(auth, provider)
            .catch((error) => {
                alert("Google Sign In Failed: " + error.message);
            });
        });
    }

    // Toggle Logout
    if(loginBtn) {
        loginBtn.addEventListener('click', () => {
            if(auth.currentUser) {
                signOut(auth).then(() => {
                    alert("Logged out successfully.");
                }).catch(error => alert("Error logging out: " + error.message));
            }
        });
    }

    // Listen to Firebase Auth state to lock/unlock the site
    onAuthStateChanged(auth, (user) => {
        if (user) {
            currentUserUid = user.uid;

            loadWallData();
            loadLettersData();
            loadEventsData();
            loadVideosData();

            // User is signed in. Reveal the site.
            if(authGate) authGate.classList.add('hidden');
            if(mainApp) mainApp.classList.add('visible');
            
            if(loginBtn) {
                loginBtn.innerText = "Logout";
                loginBtn.style.color = "var(--accent-1)";
                loginBtn.style.borderColor = "var(--accent-1)";
            }
            // Optional: reset scroll position
            window.scrollTo(0, 0);
            
        } else {
            currentUserUid = null;

            // User is signed out. Hide the site.
            if(authGate) authGate.classList.remove('hidden');
            if(mainApp) mainApp.classList.remove('visible');
            
            if(loginBtn) {
                loginBtn.innerText = "Portal";
                loginBtn.style.color = "white";
                loginBtn.style.borderColor = "rgba(255,255,255,0.5)";
            }
        }
    });

});
