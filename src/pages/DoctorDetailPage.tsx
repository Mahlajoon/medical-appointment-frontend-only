import { useMemo,useState } from 'react';
import { CalendarDays,Clock,Stethoscope,CheckCircle2 } from 'lucide-react';
import { useParams,Link,useNavigate } from '@/router';
import { useData } from '@/context/DataContext';
import { useLang } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { formatDate,formatTime } from '@/lib/format';
import { Modal } from '@/components/Modal';
export function DoctorDetailPage(){
 const {id}=useParams();const {t,lang}=useLang();const {user}=useAuth();const navigate=useNavigate();const {doctors,specialties,slots,addBooking}=useData();
 const doctor=doctors.find(d=>d.id===id);const [selected,setSelected]=useState<string|null>(null);const [success,setSuccess]=useState(false);
 const available=slots.filter(s=>s.doctor_id===id&&!s.is_booked).sort((a,b)=>a.slot_date.localeCompare(b.slot_date)||a.start_time.localeCompare(b.start_time));
 const dates=useMemo(()=>Array.from(new Set(available.map(s=>s.slot_date))),[available]);const [activeDate,setActiveDate]=useState('');
 const currentDate=activeDate&&dates.includes(activeDate)?activeDate:dates[0];const daySlots=available.filter(s=>s.slot_date===currentDate);
 if(!doctor)return <p className="py-20 text-center text-red-600">{t('errorOccurred')}</p>;
 const name=lang==='fa'?doctor.full_name_fa:doctor.full_name_en;const spec=specialties.find(s=>s.id===doctor.specialty_id);
 const selectedSlot=slots.find(s=>s.id===selected);
 const confirm=()=>{if(!selectedSlot||!user)return;const ok=addBooking(selectedSlot.id,user.user_metadata.full_name,user.email);if(ok){setSelected(null);setSuccess(true);}else alert(t('slotTaken'));};
 return <div className="mx-auto max-w-4xl px-4 py-8"><Link to="/doctors" className="mb-4 inline-block text-sm text-teal-700 hover:underline">← {t('doctors')}</Link>
 <div className="mb-8 rounded-2xl border border-teal-100 bg-white p-6 shadow-sm"><div className="flex items-start gap-4"><span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-teal-700"><Stethoscope className="h-8 w-8"/></span><div><h1 className="text-2xl font-bold text-teal-900">{name}</h1>{spec&&<span className="mt-1 inline-block rounded-full bg-teal-50 px-3 py-0.5 text-sm font-medium text-teal-700">{lang==='fa'?spec.name_fa:spec.name_en}</span>}<p className="mt-3 leading-relaxed text-gray-600">{lang==='fa'?doctor.bio_fa:doctor.bio_en}</p></div></div></div>
 <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-teal-900"><CalendarDays className="h-5 w-5"/>{t('availableSlots')}</h2>
 {success&&<div className="mb-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-green-800"><CheckCircle2 className="h-5 w-5"/>{t('bookingConfirmed')}<button onClick={()=>navigate('/my-appointments')} className="ms-auto rounded-lg bg-green-600 px-3 py-1 text-sm font-medium text-white">{t('myAppointments')}</button></div>}
 {dates.length===0?<p className="rounded-xl bg-gray-50 py-10 text-center text-gray-500">{t('noSlots')}</p>:<><div className="mb-5 flex flex-wrap gap-2">{dates.map(d=><button key={d} onClick={()=>setActiveDate(d)} className={`rounded-xl border px-3.5 py-2 text-sm font-medium ${currentDate===d?'border-teal-600 bg-teal-600 text-white':'border-teal-100 bg-white text-teal-900'}`}>{formatDate(d,lang)}</button>)}</div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{daySlots.map(s=><button key={s.id} onClick={()=>{if(!user){navigate('/login');return;}setSelected(s.id);}} className="flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-white py-2.5 text-sm font-medium text-teal-900 hover:bg-teal-600 hover:text-white"><Clock className="h-4 w-4"/>{formatTime(s.start_time,lang)}</button>)}</div></>}
 {selectedSlot&&<Modal title={t('confirmBooking')} onClose={()=>setSelected(null)}><div className="mb-4 space-y-1 text-sm text-gray-700"><p className="font-semibold text-teal-900">{name}</p><p>{t('date')}: {formatDate(selectedSlot.slot_date,lang)}</p><p>{t('time')}: {formatTime(selectedSlot.start_time,lang)}</p></div><div className="flex gap-2"><button onClick={confirm} className="flex-1 rounded-xl bg-teal-600 py-2.5 font-semibold text-white">{t('confirmBooking')}</button><button onClick={()=>setSelected(null)} className="rounded-xl border border-gray-200 px-4 py-2.5">{t('close')}</button></div></Modal>}
 </div>;
}
