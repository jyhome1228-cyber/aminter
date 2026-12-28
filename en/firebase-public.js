import {configured as sdkConfigured,connect} from '../firebase-core.js?v=20261218-live';
import {enableVisitTracking,enablePublicWrites} from '../firebase-config.js?v=20261218-live';
export const configured = sdkConfigured && enablePublicWrites;
export async function saveInquiry(form){
 if(!form.elements.namedItem('privacyConsent')?.checked) throw Error('consent-required');
 const {db,fs}=await connect(), f=new FormData(form);
 const read=(name,max)=>String(f.get(name)||'').trim().slice(0,max);
 const product=form.querySelector('[name=product]');
 const data={type:read('type',30),product:read('type',30)==='product'?read('product',50):'',productLabel:read('type',30)==='product'&&product?.value?product.selectedOptions[0].textContent.trim().slice(0,150):'',company:read('company',150),name:read('name',100),email:read('email',254),phone:read('phone',50),message:read('message',5000),status:'new',createdAt:fs.serverTimestamp()};
 if(!data.name||!data.email||!data.message||!data.type) throw Error('required-fields');
 await fs.addDoc(fs.collection(db,'inquiries'),data);
}
export function prepareForm(form){
 if(!configured||!form)return;
 const note=form.querySelector('.form-note'), button=form.querySelector('[type=submit]');
 if(note&&!form.querySelector('[name=privacyConsent]'))note.textContent="Your personal information is stored to review and respond to your inquiry.";
 if(button)button.textContent="Submit inquiry";
 if(note&&!form.querySelector('[name=privacyConsent]')){const label=document.createElement('label');label.style.cssText='display:flex;align-items:center;gap:8px;margin:12px 0;font-size:14px';const box=document.createElement('input');box.type='checkbox';box.name='privacyConsent';box.required=true;label.append(box,document.createTextNode("I agree to the collection and use of personal information for inquiry review and response."));note.after(label);}
 const caption=form.querySelector('.proposal-form-caption');if(caption)caption.textContent="Complete the required fields to submit your partnership proposal.";
 const copy=form.querySelector('[data-copy-inquiry]');if(copy)copy.textContent="Copy inquiry";
 for(const [name,max] of Object.entries({company:150,name:100,email:254,phone:50,message:5000})){const field=form.elements.namedItem(name);if(field)field.maxLength=max;}
}
export async function recordVisit(){
 if(!configured||!enableVisitTracking||document.visibilityState==='prerender'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true)return;
 try{
  const path=location.pathname.split('/').pop()||'index.html';
  if(!/^[a-zA-Z0-9-]+\.html$/.test(path)||path==='admin.html')return;
  const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  let id=sessionStorage.getItem('aminter_stats_sid');
  if(!id){id=crypto.randomUUID();sessionStorage.setItem('aminter_stats_sid',id);}
  const key='aminter_stats_'+day+'_'+path;
  if(sessionStorage.getItem(key))return;
  sessionStorage.setItem(key,'pending');
  try{
   const {db,fs}=await connect();
   await fs.addDoc(fs.collection(db,'visits'),{sessionId:id,path,createdAt:fs.serverTimestamp()});
   sessionStorage.setItem(key,'1');
  }catch(e){sessionStorage.removeItem(key);console.warn('Visit statistics not recorded.');}
 }catch(e){/* Storage blocked: skip nonessential statistics. */}
}

