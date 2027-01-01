import { classify } from './floodIntent';
import { useState, type FormEvent } from 'react';
import { useLanguage } from './localization/LanguageProvider';
import { GUIDANCE_SOURCE, publishedGuidance } from './publishedGuidance';
import { isEmergencyQuestion } from '@banjir-ready/fixtures';
const storageKey = 'banjirready-published-plan-v1';
export function PublishedChecklist() {
 const { language } = useLanguage(); const ms = language === 'ms';
 const [done,setDone] = useState<string[]>(() => { try { const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]'); return Array.isArray(saved) ? [...new Set(saved.filter((id): id is string => typeof id === 'string' && publishedGuidance.some(g => g.id === id)))] : []; } catch { return []; } });
 const [saveEnabled,setSaveEnabled] = useState(false); const [notice,setNotice] = useState('');
 function persist(next: string[]) {
   try {
     localStorage.setItem(storageKey, JSON.stringify(next));
     setSaveEnabled(true);
     setNotice(ms ? 'Kemajuan disimpan.' : 'Progress saved.');
   } catch {
     setSaveEnabled(false);
     setNotice(ms ? 'Tidak dapat menyimpan. Salinan lama mungkin masih ada.' : 'Unable to save. An older copy may still exist.');
   }
 }
 function update(next: string[]) {
   setDone(next);
   if (saveEnabled) persist(next);
 }
 function removeSaved(clear: boolean) {
   try {
     localStorage.removeItem(storageKey);
   } catch {
     setNotice(ms ? 'Tidak dapat memadam salinan pada peranti ini. Cuba lagi.' : 'Unable to remove the saved copy on this device. Try again.');
     return;
   }
   setSaveEnabled(false);
   if (clear) setDone([]);
   setNotice(clear
     ? (ms ? 'Kemajuan dipadam.' : 'Progress cleared.')
     : (ms ? 'Salinan pada peranti dipadam.' : 'Saved copy removed from this device.'));
 }
 return <div className="plan-layout"><aside className="plan-intro"><div className="section-eyebrow">{ms?'SEDIKIT DEMI SEDIKIT':'ONE STEP AT A TIME'}</div><h3>{ms?'Pelan kecil. Kesan besar.':'Small steps. A stronger plan.'}</h3><p>{ms?'Mulakan dengan empat tindakan asas daripada panduan keselamatan banjir NADMA.':'Start with four essentials from NADMA’s published flood safety advice.'}</p><div className="plan-score"><strong>{done.length}<span>/{publishedGuidance.length}</span></strong><p>{ms?'tindakan ditandakan':'actions checked'}</p></div><progress value={done.length} max={publishedGuidance.length} aria-label={ms?'Kemajuan persediaan':'Preparation progress'}/><p className="source-caption">{ms?'Ini panduan umum, bukan arahan pemindahan semasa.':'General guidance, not a current evacuation instruction.'}</p></aside><section className="plan-card"><h3>{ms?'Senarai semak anda':'Your checklist'}</h3><ul className="task-list">{publishedGuidance.map(g => <li key={g.id}><label className="task-row"><input type="checkbox" checked={done.includes(g.id)} onChange={e => update(e.target.checked?[...done,g.id]:done.filter(id=>id!==g.id))}/><span>{ms?g.ms:g.en}</span></label><a className="source-link" href={GUIDANCE_SOURCE} target="_blank" rel="noreferrer">NADMA · 20 Dis 2023 · {ms?'halaman 4':'page 4'} ↗</a></li>)}</ul><label className="task-row no-print"><input type="checkbox" checked={saveEnabled} onChange={e => { if(e.target.checked && !window.confirm(ms?'Simpan kemajuan pada pelayar ini? Orang lain yang menggunakan peranti ini boleh melihatnya.':'Save progress in this browser? Others using this device can see it.')) return; if(e.target.checked) persist(done); else removeSaved(false); }}/><span>{ms?'Simpan kemajuan pada peranti ini':'Save progress on this device'}</span></label><div className="action-row no-print"><button onClick={()=>window.print()}>{ms?'Cetak pelan':'Print plan'}</button><button className="secondary" onClick={()=>{if(window.confirm(ms?'Padam kemajuan anda?':'Clear your progress?')) removeSaved(true); }}>{ms?'Padam kemajuan':'Clear progress'}</button></div><p role="status">{notice}</p><p className="privacy-note">{ms?'Tiada akaun atau profil peribadi dihantar. Kemajuan yang disimpan kekal sehingga anda memadamnya.':'No account or personal profile is sent. Saved progress remains until you clear it.'}</p></section></div>;
}
export function PublishedAssistant() {
 const { language } = useLanguage(); const ms = language === 'ms'; const [draft,setDraft] = useState(''); const [answer,setAnswer] = useState<string|null>(null);
 function submit(e:FormEvent){e.preventDefault();if(!draft.trim())return;setAnswer(isEmergencyQuestion(draft)?'emergency':classify(draft));setDraft('');}
 return <section className="chat-card"><div className="assistant-mark" aria-hidden="true">✦</div><div className="section-eyebrow">BANJIRREADY AI</div><h3>{ms?'Tanya. Faham. Bersedia.':'Ask. Understand. Prepare.'}</h3><p>{ms?'Model AI kecil memadankan soalan Bahasa Melayu atau Inggeris dengan panduan NADMA. Tiada kemas kini langsung.':'A small AI model matches Malay or English questions to NADMA advice. No live updates.'}</p><div className="suggestions">{(ms?['Apa persediaan sebelum banjir?','Keselamatan kanak-kanak','Apa isi beg kecemasan?','Saya terperangkap']:['How should I prepare?','Children’s safety','What should I pack?','I am trapped']).map(q=><button className="secondary" key={q} onClick={()=>{setDraft(q);setAnswer(isEmergencyQuestion(q) ? "emergency" : classify(q));}}>{q}</button>)}</div><form onSubmit={submit}><label htmlFor="official-question">{ms?'Soalan anda':'Your question'}</label><textarea id="official-question" value={draft} onChange={e=>setDraft(e.target.value)} rows={3} maxLength={1000} placeholder={ms?'Bagaimana keluarga saya boleh bersedia?':'How can my household prepare?'}/><button disabled={!draft.trim()}>{ms?'Cari panduan':'Find guidance'} ↗</button></form><div aria-live="polite">{answer==='emergency'&&<div className="emergency-chat" role="alert"><h3>{ms?'Hubungi bantuan kecemasan sekarang':'Call emergency services now'}</h3><a className="emergency-action" href="tel:999">{ms?'Hubungi 999':'Call 999'}</a><p>{ms?'Aplikasi tidak menghantar penyelamat. Jangan sentuh peralatan elektrik atau wayar di kawasan banjir.':'The app does not dispatch rescue. Do not touch electrical equipment or wires in flooded areas.'}</p><a href={GUIDANCE_SOURCE} target="_blank" rel="noreferrer">NADMA · {ms?'Sumber panduan':'Guidance source'}</a></div>}{answer && answer!=='unknown' && answer!=='emergency' &&<div className="chat-answer"><h4>{ms?'Panduan daripada NADMA':'Guidance from NADMA'}</h4>{publishedGuidance.filter(g => answer === "guidance" || g.id === answer).map(g=><article key={g.id}><p>{ms?g.ms:g.en}</p></article>)}{(answer==="bag" || answer==="guidance") && <p>{ms?"Masukkan dokumen penting, makanan kering, pakaian dan ubat-ubatan.":"Pack important documents, dry food, clothing and medication."} <a href="https://mydims.nadma.gov.my/storage/Laporan%20Situasi%20Semasa/2025/Laporan%20Situasi%20Semasa%2016-10-2025.pdf#page=4" target="_blank" rel="noreferrer">NADMA · 16 Oct 2025 ↗</a></p>}<a href={GUIDANCE_SOURCE} target="_blank" rel="noreferrer">NADMA · 20 Dec 2023 · {ms?'halaman 4':'page 4'} ↗</a></div>}{answer==='unknown'&&<p className="information-note">{ms?'Panduan ini tidak dapat mengesahkan keadaan semasa, laluan selamat atau PPS yang beroperasi. Semak sumber rasmi.':'This guidance cannot verify current conditions, safe routes or operating relief centres. Check official sources.'} <a href="https://portalbencana.nadma.gov.my/en/" target="_blank" rel="noreferrer">NADMA ↗</a></p>}</div><p><a href="tel:999">{ms?"Kecemasan? Hubungi 999":"Emergency? Call 999"}</a></p><p className="privacy-note">{ms?'Soalan diproses pada pelayar dan tidak disimpan.':'Questions are processed in your browser and are not saved.'}</p></section>;
}
