import { initializeApp } from
"https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
 getAuth,
 onAuthStateChanged,
 signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
 getFirestore,
 collection,
 addDoc,
 serverTimestamp,
 query,
 orderBy,
 onSnapshot,
 doc,
 getDoc,
 setDoc
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
 apiKey: "AIzaSyDolF__Pg5hKMUk8bqkilt37OWocEuyD2g",
 authDomain: "abhishek-yadav-platform.firebaseapp.com",
 projectId: "abhishek-yadav-platform",
 storageBucket: "abhishek-yadav-platform.firebasestorage.app",
 messagingSenderId: "946560964126",
 appId: "1:946560964126:web:789fe9466a59f17c75400f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = id => document.getElementById(id);

let user = null;
let privateChatId = null;
let stopGroup = null;
let stopPrivate = null;

function message(text) {
 $("status").textContent = text;
}

function showMessages(element, docs) {
 const box = $(element);
 box.innerHTML = "";

 if (!docs.length) {
  box.textContent = "अभी कोई संदेश नहीं है।";
  return;
 }

 docs.forEach(item => {
  const data = item.data();

  const div = document.createElement("div");
  div.className = "msg";

  const sender = document.createElement("small");
  sender.textContent =
   data.senderId === user.uid ? "You" : "Member";

  const text = document.createElement("div");
  text.textContent = data.text || "";

  div.append(sender, text);
  box.appendChild(div);
 });

 box.scrollTop = box.scrollHeight;
}

function listen(chatId, element) {
 const q = query(
  collection(db, "chats", chatId, "messages"),
  orderBy("createdAt", "asc")
 );

 return onSnapshot(q, snapshot => {
  showMessages(element, snapshot.docs);
 }, error => {
  console.error(error);
  message("Messages load नहीं हुए। Firestore Rules जाँचें।");
 });
}

onAuthStateChanged(auth, currentUser => {
 if (!currentUser) {
  location.replace("index.html#account");
  return;
 }

 user = currentUser;

 $("account").textContent =
  "Logged in: " + (user.displayName || "Member");

 $("myUid").textContent =
  "Your User ID: " + user.uid;

 if (stopGroup) stopGroup();

 stopGroup = listen("group_main", "groupMessages");
});

// Group / Private tabs

$("groupTab").onclick = () => {
 $("groupPanel").classList.remove("hidden");
 $("privatePanel").classList.add("hidden");
};

$("privateTab").onclick = () => {
 $("privatePanel").classList.remove("hidden");
 $("groupPanel").classList.add("hidden");
};

// Send group message

$("groupForm").onsubmit = async e => {
 e.preventDefault();

 if (!user) return;

 const input = $("groupInput");
 const text = input.value.trim();

 if (!text) return;

 try {
  await addDoc(
   collection(db, "chats", "group_main", "messages"),
   {
    senderId: user.uid,
    text: text,
    createdAt: serverTimestamp()
   }
  );

  input.value = "";
  message("Group message sent!");

 } catch (error) {
  console.error(error);
  message("Message नहीं भेजा गया। Rules जाँचें।");
 }
};

// Open private chat

$("openPrivate").onclick = async () => {
 if (!user) return;

 const otherUid = $("recipientUid").value.trim();

 if (!otherUid || otherUid === user.uid) {
  message("दूसरे सदस्य की सही User ID डालें।");
  return;
 }

 const members = [user.uid, otherUid].sort();
 const chatId = "private_" + members.join("_");
 const ref = doc(db, "chats", chatId);

 try {
  const existing = await getDoc(ref);

  if (!existing.exists()) {
   await setDoc(ref, {
    type: "private",
    members: members,
    createdAt: serverTimestamp()
   });
  }

  if (stopPrivate) stopPrivate();

  privateChatId = chatId;

  $("privateInput").disabled = false;
  $("privateForm").querySelector("button").disabled = false;

  stopPrivate = listen(chatId, "privateMessages");

  message("Private chat opened.");

 } catch (error) {
  console.error(error);
  message("Private chat नहीं खुली। Rules जाँचें।");
 }
};

// Send private message

$("privateForm").onsubmit = async e => {
 e.preventDefault();

 if (!user || !privateChatId) return;

 const input = $("privateInput");
 const text = input.value.trim();

 if (!text) return;

 try {
  await addDoc(
   collection(db, "chats", privateChatId, "messages"),
   {
    senderId: user.uid,
    text: text,
    createdAt: serverTimestamp()
   }
  );

  input.value = "";
  message("Private message sent!");

 } catch (error) {
  console.error(error);
  message("Private message नहीं भेजा गया।");
 }
};

$("logout").onclick = async () => {
 await signOut(auth);
 location.replace("index.html");
};
