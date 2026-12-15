/* يلتقط حدث التثبيت مبكراً قبل تحميل app.js حتى لا يفوت */
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__bip=e});
