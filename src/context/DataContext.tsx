import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Doctor, Specialty, AppointmentSlot, Booking } from '@/lib/types';

const initialSpecialties: Specialty[] = [
 {id:'sp1',name_fa:'قلب و عروق',name_en:'Cardiology'},
 {id:'sp2',name_fa:'پوست و مو',name_en:'Dermatology'},
 {id:'sp3',name_fa:'اطفال',name_en:'Pediatrics'},
 {id:'sp4',name_fa:'ارتوپدی',name_en:'Orthopedics'}
];
const initialDoctors: Doctor[] = [
 {id:'d1',full_name_fa:'دکتر سارا احمدی',full_name_en:'Dr. Sara Ahmadi',bio_fa:'متخصص قلب و عروق با تجربه در تشخیص و درمان بیماری‌های قلبی.',bio_en:'Cardiologist experienced in diagnosing and treating heart conditions.',specialty_id:'sp1',is_active:true},
 {id:'d2',full_name_fa:'دکتر علی رضایی',full_name_en:'Dr. Ali Rezaei',bio_fa:'متخصص پوست و مو با تمرکز بر سلامت و مراقبت پوست.',bio_en:'Dermatologist focused on skin health and care.',specialty_id:'sp2',is_active:true},
 {id:'d3',full_name_fa:'دکتر نازنین کریمی',full_name_en:'Dr. Nazanin Karimi',bio_fa:'متخصص کودکان و مراقبت‌های سلامت کودک.',bio_en:'Pediatrician providing child healthcare.',specialty_id:'sp3',is_active:true},
 {id:'d4',full_name_fa:'دکتر امیر محمدی',full_name_en:'Dr. Amir Mohammadi',bio_fa:'متخصص ارتوپدی و درمان مشکلات استخوان و مفاصل.',bio_en:'Orthopedic specialist treating bone and joint conditions.',specialty_id:'sp4',is_active:true}
];
const dateOffset = (n:number) => { const d=new Date(); d.setDate(d.getDate()+n); const y=d.getFullYear(); const m=String(d.getMonth()+1).padStart(2,'0'); const day=String(d.getDate()).padStart(2,'0'); return `${y}-${m}-${day}`; };
const initialSlots: AppointmentSlot[] = initialDoctors.flatMap((doc,di) =>
 [1,2,3].flatMap((day) => ['09:00','11:00','14:30'].map((time,ti)=>({id:`${doc.id}-${day}-${ti}`,doctor_id:doc.id,slot_date:dateOffset(day+di%2),start_time:time,is_booked:false})))
);
type DataValue = { doctors: Doctor[]; specialties: Specialty[]; slots: AppointmentSlot[]; bookings: Booking[];
 addBooking:(slotId:string, patientName:string, patientEmail:string)=>boolean; cancelBooking:(id:string)=>void;
 addDoctor:(d:Doctor)=>void; updateDoctor:(d:Doctor)=>void; deleteDoctor:(id:string)=>void;
 addSpecialty:(s:Specialty)=>void; deleteSpecialty:(id:string)=>void; addSlot:(s:AppointmentSlot)=>boolean; deleteSlot:(id:string)=>void;
};
const DataContext=createContext<DataValue | null>(null);
function read<T>(key:string, fallback:T):T { try { const raw=localStorage.getItem(key); return raw?JSON.parse(raw) as T:fallback; } catch { return fallback; } }
export function DataProvider({children}:{children:ReactNode}) {
 const [doctors,setDoctors]=useState<Doctor[]>(()=>read('demo-doctors',initialDoctors));
 const [specialties,setSpecialties]=useState<Specialty[]>(()=>read('demo-specialties',initialSpecialties));
 const [slots,setSlots]=useState<AppointmentSlot[]>(()=>read('demo-slots',initialSlots));
 const [bookings,setBookings]=useState<Booking[]>(()=>read('demo-bookings',[]));
 useEffect(()=>{localStorage.setItem('demo-doctors',JSON.stringify(doctors));},[doctors]);
 useEffect(()=>{localStorage.setItem('demo-specialties',JSON.stringify(specialties));},[specialties]);
 useEffect(()=>{localStorage.setItem('demo-slots',JSON.stringify(slots));},[slots]);
 useEffect(()=>{localStorage.setItem('demo-bookings',JSON.stringify(bookings));},[bookings]);
 const addBooking=(slotId:string,patientName:string,patientEmail:string)=>{
   const slot=slots.find(s=>s.id===slotId && !s.is_booked); if(!slot)return false;
   const doctor=doctors.find(d=>d.id===slot.doctor_id);
   const booking:Booking={id:`b-${Date.now()}`,slot_id:slotId,patient_id:'demo-patient',patient_name:patientName,patient_email:patientEmail,status:'confirmed',appointment_slots:{id:slot.id,slot_date:slot.slot_date,start_time:slot.start_time,doctors:doctor?[{full_name_fa:doctor.full_name_fa,full_name_en:doctor.full_name_en}]:[]}};
   setBookings(p=>[booking,...p]); setSlots(p=>p.map(s=>s.id===slotId?{...s,is_booked:true}:s)); return true;
 };
 const cancelBooking=(id:string)=>{setBookings(p=>p.map(b=>b.id===id?{...b,status:'cancelled'}:b)); const b=bookings.find(x=>x.id===id); if(b)setSlots(p=>p.map(s=>s.id===b.slot_id?{...s,is_booked:false}:s));};
 const addDoctor=(d:Doctor)=>setDoctors(p=>[...p,d]);
 const updateDoctor=(d:Doctor)=>setDoctors(p=>p.map(x=>x.id===d.id?d:x));
 const deleteDoctor=(id:string)=>{setDoctors(p=>p.filter(d=>d.id!==id));setSlots(p=>p.filter(s=>s.doctor_id!==id));};
 const addSpecialty=(s:Specialty)=>setSpecialties(p=>[...p,s]);
 const deleteSpecialty=(id:string)=>{if(doctors.some(d=>d.specialty_id===id)){window.alert('ابتدا پزشکان وابسته به این تخصص را حذف یا ویرایش کنید.');return;}setSpecialties(p=>p.filter(s=>s.id!==id));};
 const addSlot=(s:AppointmentSlot)=>{if(slots.some(x=>x.doctor_id===s.doctor_id&&x.slot_date===s.slot_date&&x.start_time===s.start_time))return false;setSlots(p=>[...p,s]);return true;};
 const deleteSlot=(id:string)=>setSlots(p=>p.filter(s=>s.id!==id));
 return <DataContext.Provider value={{doctors,specialties,slots,bookings,addBooking,cancelBooking,addDoctor,updateDoctor,deleteDoctor,addSpecialty,deleteSpecialty,addSlot,deleteSlot}}>{children}</DataContext.Provider>;
}
export function useData(){const value=useContext(DataContext);if(!value)throw new Error('DataProvider is missing');return value;}
