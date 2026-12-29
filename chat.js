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
  setDoc,
  updateDoc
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

function makeButton(label, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.onclick = action;
  return button;
}

function showMessages(element, docs, chatId) {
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

    if (data.deleted === true) {
      text.textContent = "यह संदेश हटा दिया गया";
      div.append(sender, text);
      box.appendChild(div);
      return;
    }

    text.textContent = data.text || "";
    div.append(sender, text);

    if (data.senderId === user.uid) {
      const actions = document.createElement("div");
      actions.className = "message-actions";

      actions.append(
        makeButton("Edit", async () => {
          const updated = prompt("संदेश बदलें:", data.text || "");
          if (updated === null) return;

          const newText = updated.trim();

          if (!newText || newText.length > 1000) {
            message("संदेश 1 से 1000 अक्षरों के बीच होना चाहिए।");
            return;
          }

          try {
            await updateDoc(
              doc(db, "chats", chatId, "messages", item.id),
              {
                text: newText,
                editedAt: serverTimestamp()
              }
            );
            message("संदेश अपडेट हो गया।");
          } catch (error) {
            console.error(error);
            message("Edit नहीं हुआ। Firestore Rules जाँचें।");
          }
        }),

        makeButton("Delete", async () => {
          if (!confirm("क्या यह संदेश हटाना चाहते हैं?")) return;

          try {
            await updateDoc(
              doc(db, "chats", chatId, "messages", item.id),
              {
                text: "",
                deleted: true,
                deletedBy: user.uid,
                deletedAt: serverTimestamp()
              }
            );
            message("संदेश हटा दिया गया।");
          } catch (error) {
            console.error(error);
            message("Delete नहीं हुआ। Firestore Rules जाँचें।");
          }
        })
      );

      div.appendChild(actions);
    }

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
    showMessages(element, snapshot.docs, chatId);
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

// Tabs

$("groupTab").onclick = () => {
  $("groupPanel").classList.remove("hidden");
  $("privatePanel").classList.add("hidden");
};

$("privateTab").onclick = () => {
  $("privatePanel").classList.remove("hidden");
  $("groupPanel").classList.add("hidden");
};

// Group message

$("groupForm").onsubmit = async e => {
  e.preventDefault();
  if (!user) return;

  const input = $("groupInput");
  const text = input.value.trim();

  if (!text || text.length > 1000) return;

  try {
    await addDoc(
      collection(db, "chats", "group_main", "messages"),
      {
        senderId: user.uid,
        text,
        createdAt: serverTimestamp()
      }
    );

    input.value = "";
    message("Group message sent!");
  } catch (error) {
    console.error(error);
    message("Message नहीं भेजा गया।");
  }
};

// Private chat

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
        members,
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
    message("Private chat नहीं खुली।");
  }
};

// Send private message

$("privateForm").onsubmit = async e => {
  e.preventDefault();

  if (!user || !privateChatId) return;

  const input = $("privateInput");
  const text = input.value.trim();

  if (!text || text.length > 1000) return;

  try {
    await addDoc(
      collection(db, "chats", privateChatId, "messages"),
      {
        senderId: user.uid,
        text,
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

// Logout

$("logout").onclick = async () => {
  if (stopGroup) stopGroup();
  if (stopPrivate) stopPrivate();

  await signOut(auth);
  location.replace("index.html");
};
