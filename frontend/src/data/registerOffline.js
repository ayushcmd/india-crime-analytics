// Only production builds have a generated service worker.
export function registerOffline(){
 if(!import.meta.env.PROD||!('serviceWorker' in navigator)||!window.isSecureContext)return
 const register=()=>navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(()=>console.warn('Offline shell registration unavailable'))
 if(document.readyState==='complete')register()
 else window.addEventListener('load',register,{once:true})
}
