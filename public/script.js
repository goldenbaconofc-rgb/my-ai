let waiting = false;

const chat = document.getElementById("chat");
const input = document.getElementById("prompt");
const sendBtn = document.getElementById("sendBtn");

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

marked.setOptions({
    breaks: true,
    gfm: true
});

// =======================
// Sidebar
// =======================

function openSidebar(){

    sidebar.classList.add("open");
    sidebar.classList.remove("closed");

    overlay.classList.add("show");

}

function closeSidebar(){

    if(window.innerWidth <= 768){

        sidebar.classList.remove("open");

    }else{

        sidebar.classList.add("closed");

    }

    overlay.classList.remove("show");

}

function toggleSidebar(){

    if(window.innerWidth <= 768){

        sidebar.classList.toggle("open");
        overlay.classList.toggle("show");

    }else{

        sidebar.classList.toggle("closed");

    }

}

menuBtn.onclick = toggleSidebar;

overlay.onclick = closeSidebar;

// Desktop starts open
if(window.innerWidth > 768){

    sidebar.classList.remove("closed");

}

// =======================
// Helpers
// =======================

function scrollBottom(){

    requestAnimationFrame(()=>{

        chat.scrollTop = chat.scrollHeight;

    });

}

function escapeHTML(text){

    return text
        .replace(/&/g,"&amp;")
        .replace(/</g,"&lt;")
        .replace(/>/g,"&gt;");

}

function addMessage(text,type){

    const message=document.createElement("div");

    message.className=`message ${type}`;

    if(type==="user"){

        message.innerHTML=`
        <div class="message-text">
            ${escapeHTML(text)}
        </div>
        `;

    }else{

        message.innerHTML=`
        <div class="message-text markdown-body">

            ${marked.parse(text)}

        </div>

        <div class="message-actions">

            <button class="copy-btn" onclick="copyMessage(this)">

                <span class="material-symbols-outlined">
                    content_copy
                </span>

            </button>

        </div>
        `;

    }

    chat.appendChild(message);

    scrollBottom();

    return message;

}

// =======================
// Send
// =======================

async function send(){

    if(waiting) return;

    const prompt=input.value.trim();

    if(!prompt) return;
 

    addMessage(prompt,"user");
  


    input.value="";

    waiting=true;

    input.disabled=true;
    sendBtn.disabled=true;    

    const thinking=document.createElement("div");

    thinking.className="message ai";

    thinking.innerHTML=`
    <div class="message-text">

        <div class="typing">

            <span></span>
            <span></span>
            <span></span>

        </div>

    </div>
    `;

    chat.appendChild(thinking);

    scrollBottom();


    try{

        const res=await fetch("/chat",{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                prompt
            })

        });

        if(!res.ok){

            throw new Error("Server Error");

        }

        const data=await res.json();

        thinking.innerHTML=`
        <div class="message-text markdown-body">

            ${marked.parse(data.response)}

        </div>

        <div class="message-actions">

            <button class="copy-btn" onclick="copyMessage(this)">

                <span class="material-symbols-outlined">
                    content_copy
                </span>

            </button>

        </div>
        `;

    }catch(err){

        thinking.innerHTML=`
        <div class="message-text">

            Something went wrong.

        </div>
        `;

    }

    waiting=false;

    input.disabled=false;
    sendBtn.disabled=false;

    input.focus();

    scrollBottom();
 
}    


// =======================
// Copy
// =======================

function copyMessage(button){

    const text=button.parentElement.previousElementSibling.innerText;

    navigator.clipboard.writeText(text);

}

// =======================
// New Chat
// =======================

async function newChat(){

    if(!confirm("Start a new chat?")) return;

    await fetch("/new-chat",{

        method:"POST"

    });

    chat.innerHTML="";

    if(window.innerWidth <= 768){

        closeSidebar();

    }

}

// =======================
// Download
// =======================

function downloadChat(){

    let text="";

    document.querySelectorAll(".message").forEach(msg=>{

        if(msg.classList.contains("user")){

            text+="You:\n";

        }else{

            text+="My AI:\n";

        }

        text+=msg.querySelector(".message-text").innerText+"\n\n";

    });

    const blob=new Blob([text],{
        type:"text/plain"
    });

    const a=document.createElement("a");

    a.href=URL.createObjectURL(blob);

    a.download="MyAI-Chat.txt";

    a.click();

}

// =======================
// Enter
// =======================

input.addEventListener("keydown",(e)=>{

    if(e.key==="Enter"){

        e.preventDefault();

        send();

    }

});

// =======================
// Auto Scroll
// =======================

const observer = new MutationObserver(scrollBottom);

observer.observe(chat,{
    childList:true,
    subtree:true
});

window.onload=()=>{

    input.focus();

    scrollBottom();

};

window.onresize=()=>{

    if(window.innerWidth>768){

        overlay.classList.remove("show");

        sidebar.classList.remove("open");

    }

}; 