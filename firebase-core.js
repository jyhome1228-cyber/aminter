import {firebaseConfig,appCheckSiteKey} from './firebase-config.js?v=20261218-live';
export const configured = Boolean(firebaseConfig?.apiKey && firebaseConfig?.projectId && firebaseConfig?.appId);
const cdn='https://www.gstatic.com/firebasejs/13.5.1/';
let instance;
export function connect(){
 if(!configured) return Promise.reject(new Error('firebase-not-configured'));
 if(!instance) instance=(async()=>{
  const [appSDK,dbSDK]=await Promise.all([import(cdn+'firebase-app.js'),import(cdn+'firebase-firestore.js')]);
  const app=appSDK.getApps().length?appSDK.getApp():appSDK.initializeApp(firebaseConfig);
  if(appCheckSiteKey){const check=await import(cdn+'firebase-app-check.js');check.initializeAppCheck(app,{provider:new check.ReCaptchaEnterpriseProvider(appCheckSiteKey),isTokenAutoRefreshEnabled:true});}
  return {app,db:dbSDK.getFirestore(app),fs:dbSDK};
 })().catch(e=>{instance=null;throw e});
 return instance;
}
export async function connectAdmin(){
 const core=await connect(), authSDK=await import(cdn+'firebase-auth.js');
 return {...core,auth:authSDK.getAuth(core.app),authSDK};
}
