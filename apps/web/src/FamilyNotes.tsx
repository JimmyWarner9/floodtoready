import { useState } from 'react';
import { useLanguage } from './localization/LanguageProvider';
interface Draft { contact: string; note: string }
export function FamilyNotes({ draft, onChange }: { draft: Draft; onChange: (value: Draft) => void }) {
  const { language } = useLanguage(); const ms = language === 'ms';
  const { contact, note } = draft;
  const [confirmed, setConfirmed] = useState(false);
  const notice = ms ? 'Catatan tersedia sepanjang sesi ini.' : 'Notes are available for this session.';
  return <section className="family-notes no-print"><div className="section-eyebrow">{ms ? 'BINCANG BERSAMA' : 'PLAN TOGETHER'}</div><h3>{ms ? 'Catatan keluarga' : 'Family notes'}</h3>
    <p>{ms ? 'Catatan dipadam apabila halaman dimuat semula atau ditutup. Tiada maklumat dihantar atau disimpan pada peranti.' : 'You can switch sections. Reloading or closing this page clears your notes. Nothing is sent or saved to the device.'}</p>
    <form onSubmit={event => { event.preventDefault(); setConfirmed(true); }}>
      <label htmlFor="family-contact">{ms ? 'Orang untuk dihubungi' : 'Contact person'}</label><input id="family-contact" value={contact} onChange={event => { onChange({ ...draft, contact: event.target.value }); setConfirmed(false); }} maxLength={200} placeholder={ms ? 'Nama dan nombor telefon' : 'Name and phone number'} />
      <label htmlFor="family-note">{ms ? 'Catatan persediaan' : 'Preparation notes'}</label><textarea id="family-note" value={note} onChange={event => { onChange({ ...draft, note: event.target.value }); setConfirmed(false); }} maxLength={1000} rows={3} />
      <button type="submit">{ms ? 'Simpan untuk sesi ini' : 'Keep for this session'}</button>
    </form><p role="status">{confirmed && notice}</p></section>;
}
