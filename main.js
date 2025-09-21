// main.js

// Initialize Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCn55poT-Cwqc0pf3yq7ENJaFxe5LPiY1c",
  authDomain: "celma-one.firebaseapp.com",
  projectId: "celma-one",
  storageBucket: "celma-one.firebasestorage.app",
  messagingSenderId: "175778538918",
  appId: "1:175778538918:web:a2311dd94035fb8d391b67",
  measurementId: "G-L3GF1L5E82"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();
const auth = firebase.auth();

// --- Universal State ---
let currentUser = null;
let friends = [];
let rejectedUsers = [];


// --- Global DOM Elements (Conditional access for various pages) ---
// These are included here but should only be accessed if they exist on the current HTML page.
const friendsListDiv = document.getElementById('friendsList');
const searchResultsEl = document.getElementById('searchResults');
const findFriendsPanel = document.getElementById('findFriendsPanel');
const findFriendsToggle = document.getElementById('findFriendsToggle');
const minAgeFilter = document.getElementById('minAgeFilter');
const maxAgeFilter = document.getElementById('maxAgeFilter');

// --- Side Menu Toggle ---
const menuBtn = document.getElementById('menuBtn');
const sideMenu = document.getElementById('sideMenu');
if (menuBtn && sideMenu) {
  menuBtn.addEventListener('click', () => {
    if (sideMenu.style.width === "250px") {
      sideMenu.style.width = "0";
    } else {
      sideMenu.style.width = "250px";
    }
  });
}

// --- Theme Toggle Logic ---
const THEME_KEY = 'celma-app-theme';
const DARK_THEME_CLASS = 'dark-theme';
const LIGHT_THEME_CLASS = 'light-theme';

function applyTheme(theme) {
  document.body.classList.remove(DARK_THEME_CLASS, LIGHT_THEME_CLASS);
  document.body.classList.add(theme);
}

// Make toggleTheme globally accessible for HTML onclick
window.toggleTheme = function() {
  const currentTheme = localStorage.getItem(THEME_KEY);
  let newTheme;

  if (currentTheme === LIGHT_THEME_CLASS) {
    newTheme = DARK_THEME_CLASS;
  } else {
    newTheme = LIGHT_THEME_CLASS;
  }

  applyTheme(newTheme);
  localStorage.setItem(THEME_KEY, newTheme);
};

// Initialize theme when the page loads
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) {
    applyTheme(savedTheme);
  } else {
    applyTheme(DARK_THEME_CLASS);
    localStorage.setItem(THEME_KEY, DARK_THEME_CLASS);
  }
});

// --- Logout Function (Globally accessible) ---
window.logoutFn = function() {
  auth.signOut().then(() => {
    window.location.href = 'index.html';
  }).catch(error => {
    console.error("Error signing out:", error);
  });
};

// --- Panel Navigation Functions (Globally accessible) ---
window.showFriendsPanelFn = function() {
  window.location.href = 'home.html';
};
window.showMessagesPanelFn = function() {
  window.location.href = 'messages.html';
};


// ---- INDEX.HTML (Sign in) ----
const loginForm = document.getElementById('loginForm');
const googleSignInBtn = document.getElementById('googleSignInBtn');
const forgotPasswordLink = document.getElementById('forgotPasswordLink');
const forgotPasswordPopup = document.getElementById('forgotPasswordPopup');
const forgotPasswordForm = document.getElementById('forgotPasswordForm');
const verificationPopup = document.getElementById('verificationPopup');
const verificationForm = document.getElementById('verificationForm');
const newPasswordPopup = document.getElementById('newPasswordPopup');
const newPasswordForm = document.getElementById('newPasswordForm');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('loginBtn');
    btn.querySelector('.btn-text').classList.add('hidden');
    btn.querySelector('.loading-spinner').classList.remove('hidden');
    try {
      await auth.signInWithEmailAndPassword(email, password);
      window.location.href = "home.html";
    } catch (err) {
      document.getElementById('loginError').textContent = "Incorrect email or password.";
    }
    btn.querySelector('.btn-text').classList.remove('hidden');
    btn.querySelector('.loading-spinner').classList.add('hidden');
  });
}
if (googleSignInBtn) {
  googleSignInBtn.addEventListener('click', async () => {
    const provider = new firebase.auth.GoogleAuthProvider();
    try {
      await auth.signInWithPopup(provider);
      window.location.href = "home.html";
    } catch (err) {
      document.getElementById('loginError').textContent = "Google sign-in failed.";
    }
  });
}
if (forgotPasswordLink) {
  forgotPasswordLink.addEventListener('click', () => {
    if (forgotPasswordPopup) forgotPasswordPopup.classList.remove('hidden');
  });
  window.closeForgotPasswordPopup = function() {
    if (forgotPasswordPopup) forgotPasswordPopup.classList.add('hidden');
  };
}
if (forgotPasswordForm) {
  forgotPasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('resetEmail').value.trim();
    try {
      await auth.sendPasswordResetEmail(email);
      document.getElementById('resetError').textContent = '';
      if (document.getElementById('resetSuccess')) document.getElementById('resetSuccess').classList.remove('hidden');
    } catch (err) {
      document.getElementById('resetError').textContent = "Failed to send reset email.";
    }
  });
}
if (verificationForm) {
  verificationForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    // Your verification logic here if you use codes
  });
  window.closeVerificationPopup = function() {
    if (verificationPopup) verificationPopup.classList.add('hidden');
  };
}
if (newPasswordForm) {
  newPasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    // Your new password logic here
  });
  window.closeNewPasswordPopup = function() {
    if (newPasswordPopup) newPasswordPopup.classList.add('hidden');
  };
}

// ---- SIGNUP.HTML ----
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  const ageSelect = document.getElementById('age');
  if (ageSelect) {
    for (let i = 18; i <= 99; i++) {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = i;
      ageSelect.appendChild(opt);
    }
  }
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const firstName = document.getElementById('firstName').value.trim();
    const surname = document.getElementById('surname').value.trim();
    const nickname = document.getElementById('nickname').value.trim();
    const gender = document.getElementById('gender').value;
    const age = Number(document.getElementById('age').value);
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const btn = document.getElementById('signupBtn');
    btn.querySelector('.btn-text').classList.add('hidden');
    btn.querySelector('.loading-spinner').classList.remove('hidden');
    try {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      await db.collection('users').doc(userCredential.user.uid).set({
        displayName: firstName + " " + surname,
        nickname,
        gender,
        age,
        email,
        friends: [],
        rejected: [],
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      window.location.href = "home.html";
    } catch (err) {
      document.getElementById('signupError').textContent = err.message || "Sign up failed.";
    }
    btn.querySelector('.btn-text').classList.remove('hidden');
    btn.querySelector('.loading-spinner').classList.add('hidden');
  });
}

// ---- SETTINGS.HTML ----
const settingsForm = document.getElementById('settingsForm');
const settingsFirstName = document.getElementById('settingsFirstName');
const settingsSurname = document.getElementById('settingsSurname');
const settingsNickname = document.getElementById('settingsNickname');
const settingsGender = document.getElementById('settingsGender');
const settingsAge = document.getElementById('settingsAge');
const settingsPassword = document.getElementById('settingsPassword');
const settingsBio = document.getElementById('settingsBio');
const showOnlineStatus = document.getElementById('showOnlineStatus');
const hideFromSearch = document.getElementById('hideFromSearch');
const settingsBtn = document.getElementById('settingsBtn');
const privacyBtn = document.getElementById('privacyBtn');

if (settingsForm && settingsFirstName && settingsSurname && settingsNickname && settingsGender && settingsAge) {
  for (let i = 18; i <= 99; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = i;
    settingsAge.appendChild(opt);
  }
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      currentUser = user; // Set currentUser for settings page
      const doc = await db.collection('users').doc(user.uid).get();
      if (doc.exists) {
        const d = doc.data();
        const [first, ...rest] = (d.displayName || '').split(' ');
        settingsFirstName.value = first || '';
        settingsSurname.value = rest.join(' ') || '';
        settingsNickname.value = d.nickname || '';
        settingsGender.value = d.gender || '';
        settingsAge.value = d.age || '';
        if (settingsBio) settingsBio.value = d.bio || '';
        if (showOnlineStatus) showOnlineStatus.checked = !!d.onlineStatus;
        if (hideFromSearch) hideFromSearch.checked = !!d.hideFromSearch;
      }
    } else {
      window.location.href = 'index.html'; // Redirect if not logged in
    }
  });
  settingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (settingsBtn) {
      settingsBtn.querySelector('.btn-text').classList.add('hidden');
      settingsBtn.querySelector('.loading-spinner').classList.remove('hidden');
    }
    const displayName = settingsFirstName.value + " " + settingsSurname.value;
    const nickname = settingsNickname.value;
    const gender = settingsGender.value;
    const age = Number(settingsAge.value);
    const bio = settingsBio ? settingsBio.value : '';
    const updates = { displayName, nickname, gender, age, bio };
    if (settingsPassword && settingsPassword.value) {
      try {
        await currentUser.updatePassword(settingsPassword.value);
        alert('Password updated successfully!');
      } catch (error) {
        console.error("Error updating password:", error);
        alert('Failed to update password. Please re-authenticate if it has been too long.');
      }
    }
    try {
      await db.collection('users').doc(currentUser.uid).update(updates);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error("Error updating profile:", error);
      alert('Failed to update profile.');
    }
    if (settingsBtn) {
      settingsBtn.querySelector('.btn-text').classList.remove('hidden');
      settingsBtn.querySelector('.loading-spinner').classList.add('hidden');
    }
  });
  window.savePrivacySettings = async function() {
    if (privacyBtn) {
      privacyBtn.querySelector('.btn-text').classList.add('hidden');
      privacyBtn.querySelector('.loading-spinner').classList.remove('hidden');
    }
    try {
      await db.collection('users').doc(currentUser.uid).update({
        onlineStatus: showOnlineStatus ? !!showOnlineStatus.checked : false,
        hideFromSearch: hideFromSearch ? !!hideFromSearch.checked : false
      });
      alert('Privacy settings updated!');
    } catch (error) {
      console.error("Error updating privacy settings:", error);
      alert('Failed to update privacy settings.');
    }
    if (privacyBtn) {
      privacyBtn.querySelector('.btn-text').classList.remove('hidden');
      privacyBtn.querySelector('.loading-spinner').classList.add('hidden');
    }
  };
}


// ---- HOME.HTML Specific Logic ----
// Auth state listener for home.html to load friends and enable search
auth.onAuthStateChanged(async (user) => {
  if (user) {
    currentUser = user;
    await loadUserFriendsAndRejected(); // Load friends/rejected once for home page

    // Only load FriendsList and search filters if on home.html
    if (friendsListDiv) {
      loadFriendsList();
    }
    if (minAgeFilter && maxAgeFilter) {
      for (let i = 18; i <= 99; i++) {
        const optionMin = document.createElement('option');
        optionMin.value = i;
        optionMin.textContent = i;
        minAgeFilter.appendChild(optionMin);
        const optionMax = document.createElement('option');
        optionMax.value = i;
        optionMax.textContent = i;
        maxAgeFilter.appendChild(optionMax);
      }
    }
  } else {
    // If user is not authenticated, redirect to index.html
    // This check is duplicated with the general one, but ensures prompt redirect for home.
    if (window.location.pathname.endsWith('home.html')) {
        window.location.href = 'index.html';
    }
  }
});

// Utility function to load user's friends and rejected lists
async function loadUserFriendsAndRejected() {
  if (!currentUser) return;
  try {
    const userDoc = await db.collection('users').doc(currentUser.uid).get();
    if (userDoc.exists) {
      const data = userDoc.data();
      friends = data.friends || [];
      rejectedUsers = data.rejected || [];
    } else {
      friends = [];
      rejectedUsers = [];
      await db.collection('users').doc(currentUser.uid).set({
        friends: [],
        rejected: [],
        displayName: currentUser.displayName || 'User',
        email: currentUser.email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    }
  } catch (error) {
    console.error('Error loading user data:', error);
  }
}

// Function to render the friends list
function loadFriendsList() {
  if (!friendsListDiv) return;
  friendsListDiv.innerHTML = '';
  if (friends.length === 0) {
    friendsListDiv.innerHTML = '<p class="text-gray-600">You have no friends added yet.</p>';
    return;
  }
  friends.forEach(async (friendId) => {
    try {
      const friendDoc = await db.collection('users').doc(friendId).get();
      if (!friendDoc.exists) return;
      const friend = friendDoc.data();
      const friendCard = document.createElement('div');
      friendCard.className = "flex items-center justify-between p-3 mb-3 rounded-lg bg-gray-100 dark:bg-gray-800 shadow";
      friendCard.innerHTML = `
        <div class="flex items-center">
          <img src="${friend.photoURL || 'logo.png'}" alt="${friend.nickname || friend.displayName || 'User'}" class="w-12 h-12 rounded-full object-cover mr-3" onerror="this.style.display='none';">
          <div>
            <div class="font-semibold text-lg text-purple-700">${friend.nickname || friend.displayName || 'User'}</div>
            <div class="text-sm text-gray-500">${friend.gender ? friend.gender.charAt(0).toUpperCase() + friend.gender.slice(1) : ''}${friend.age ? ', Age ' + friend.age : ''}</div>
          </div>
        </div>
        <div class="flex gap-2">
          <button class="btn-secondary1" onclick="removeFriend('${friendId}')">Uninterested</button>
          <button class="btn-primary1" onclick="openChatWithUser('${friendId}')">Message</button>
        </div>
      `;
      friendsListDiv.appendChild(friendCard);
    } catch (error) {
      console.error('Error loading friend data:', error);
    }
  });
}

// Function to remove a friend (Globally accessible)
window.removeFriend = function(friendId) {
  if (!currentUser) return;
  if (!confirm('Remove this friend? This will delete your chat history with them.')) return;
  friends = friends.filter(id => id !== friendId);
  db.collection('users').doc(currentUser.uid).update({ friends })
    .then(() => {
      const chatId = [currentUser.uid, friendId].sort().join('_');
      db.collection('chats').doc(chatId).delete().catch((err) => {
        console.error("Error deleting chat:", err);
      });
      loadFriendsList(); // Re-render friends list
      // Note: If on home.html, chats won't be reloaded here. messages.js handles chat loading.
    })
    .catch(error => console.error("Error removing friend:", error));
};


// --- Friend Search ---
if (findFriendsToggle && findFriendsPanel) {
  findFriendsToggle.addEventListener('click', () => {
    findFriendsPanel.classList.toggle('hidden');
  });
}

// Function to search for friends (Globally accessible)
window.searchFriendsFn = async function() {
  if (!currentUser || !searchResultsEl) return;
  searchResultsEl.innerHTML = '';
  const gender = minAgeFilter ? document.getElementById('genderFilter').value : '';
  const minAge = minAgeFilter ? parseInt(minAgeFilter.value) || 0 : 0;
  const maxAge = maxAgeFilter ? parseInt(maxAgeFilter.value) || 150 : 150;
  if (minAge > maxAge) {
    alert('Min age cannot be greater than max age.');
    return;
  }
  const searchBtn = document.getElementById('searchFriendsBtn');
  if (searchBtn) {
    searchBtn.querySelector('.btn-text').classList.add('hidden');
    searchBtn.querySelector('.loading-spinner').classList.remove('hidden');
  }

  try {
    let query = db.collection('users');
    if (gender) {
      query = query.where('gender', '==', gender);
    }

    const snapshot = await query.get();
    const users = [];
    snapshot.forEach(doc => {
      if (doc.id === currentUser.uid) return;
      const data = doc.data();
      if (data.age >= minAge && data.age <= maxAge && !data.hideFromSearch) {
        users.push({ id: doc.id, ...data });
      }
    });

    const filteredUsers = users.filter(u => !friends.includes(u.id) && !rejectedUsers.includes(u.id));

    if (filteredUsers.length === 0) {
      searchResultsEl.innerHTML = '<p class="text-gray-600">No users found matching your criteria.</p>';
    } else {
      filteredUsers.forEach(user => {
        const userCard = document.createElement('div');
        userCard.className = 'user-card p-3 mb-3 border rounded-lg bg-white dark:bg-gray-800';
        userCard.innerHTML = `
          <div class="mb-2">
            <img src="${user.photoURL || 'logo.png'}" alt="${user.nickname || user.displayName || 'User'}" class="w-10 h-10 rounded-full object-cover inline-block mr-2" onerror="this.style.display='none';">
            <strong>${user.nickname || user.displayName || 'Unnamed'}</strong> (${user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : 'Unknown'}, ${user.age || 'Unknown'})
          </div>
          <div class="flex gap-2">
            <button class="btn-primary" onclick="markInterested('${user.id}')">👍 Interested</button>
            <button class="btn-secondary" onclick="markNotInterested('${user.id}')">👎 Not Interested</button>
            <button class="btn-secondary" onclick="openChatWithUser('${user.id}')">💬 Message</button>
          </div>
        `;
        searchResultsEl.appendChild(userCard);
      });
    }
  } catch (error) {
    console.error("Error searching users:", error);
    alert('Error searching users.');
  } finally {
    if (searchBtn) {
      searchBtn.querySelector('.btn-text').classList.remove('hidden');
      searchBtn.querySelector('.loading-spinner').classList.add('hidden');
    }
  }
};

// Function to mark a user as interested (Globally accessible)
window.markInterested = async function(userId) {
  if (!currentUser || friends.includes(userId)) return;
  friends.push(userId);
  await db.collection('users').doc(currentUser.uid).update({ friends });

  rejectedUsers = rejectedUsers.filter(id => id !== userId);
  await db.collection('users').doc(currentUser.uid).update({ rejected: rejectedUsers });

  await getOrCreateChat(userId); // Ensure chat document exists for immediate messaging
  loadFriendsList();
  alert('Added to friends! You can now message them.');
  removeUserFromSearchResults(userId);
};

// Function to mark a user as not interested (Globally accessible)
window.markNotInterested = async function(userId) {
  if (!currentUser || rejectedUsers.includes(userId)) return;
  rejectedUsers.push(userId);
  await db.collection('users').doc(currentUser.uid).update({ rejected: rejectedUsers });
  alert('User marked as not interested and will not appear in future searches.');
  removeUserFromSearchResults(userId);
};

// Utility to remove user cards from search results
function removeUserFromSearchResults(userId) {
  if (!searchResultsEl) return;
  const cards = Array.from(searchResultsEl.querySelectorAll('.user-card'));
  for (const card of cards) {
    if (card.querySelector(`button[onclick*="'${userId}'"]`)) {
      card.remove();
      break;
    }
  }
}

// Utility to get or create a chat (Globally accessible, used by markInterested)
window.getOrCreateChat = async function(friendId) {
  if (!currentUser) return;
  const ids = [currentUser.uid, friendId].sort();
  const chatId = ids.join('_');
  const chatRef = db.collection('chats').doc(chatId);
  const chatDoc = await chatRef.get();
  if (!chatDoc.exists) {
    await chatRef.set({
      users: ids,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      lastMessage: "",
      lastTimestamp: firebase.firestore.FieldValue.serverTimestamp(),
      [`unread_${currentUser.uid}`]: false,
      [`unread_${friendId}`]: false
    });
  }
  return chatId;
};

// Placeholder for openChatWithUser - it will be defined in messages.js.
// This is needed for the 'Message' buttons in home.html to work.
// It will simply redirect to messages.html and then messages.js will handle opening the chat.
window.openChatWithUser = function(friendId) {
  // Store the friendId in sessionStorage or localStorage to be picked up by messages.js
  sessionStorage.setItem('openChatWithFriendId', friendId);
  window.location.href = 'messages.html';
};
