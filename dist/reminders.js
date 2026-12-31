"use strict";
// Calendar events are created by the person in their own calendar.
// No background push, server account or diary content is needed.
const REMINDER_TITLE='Что хорошего сегодня?';
function getReminderUrl(){try{if(location&&/^https?:/.test(location.protocol))return location.origin+location.pathname.replace(/index\.html$/,'')}catch{}return 'https://dinaraorazbayeva11.github.io/memory_jar/'}
const REMINDER_URL=getReminderUrl();
function validReminderTime(value){return typeof value==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value)?value:'20:30'}
function calendarDay(d){return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')}
function calendarStamp(d){return calendarDay(d)+'T'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+'00'}
function reminderSchedule(time,now=new Date()){
 time=validReminderTime(time);const [h,m]=time.split(':').map(Number);
 const first=new Date(2027,0,1,h,m),last=new Date(2027,11,31,23,59,59);
 let date=new Date(now.getFullYear(),now.getMonth(),now.getDate(),h,m);
 if(now<first)date=first;else if(date<now)date.setDate(date.getDate()+1);
 if(date>last||now>last)return null;
 const end=new Date(date.getTime()+5*60000);
 const count=1+Math.round((Date.UTC(2027,11,31)-Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()))/86400000);
 return{date,end,count,start:calendarStamp(date),finish:calendarStamp(end),time,rule:'RRULE:FREQ=DAILY;COUNT='+count};
}
function reminderDescription(){return 'Открой свою Копилку мгновений: '+REMINDER_URL}
function icsEscape(s){return s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,')}
function foldCalendarLine(line){
 const enc=new TextEncoder();let chunks=[],part='',length=0;
 for(const ch of line){const bytes=enc.encode(ch).length;if(length+bytes>75){chunks.push(part);part=' ';length=1}part+=ch;length+=bytes}
 chunks.push(part);return chunks.join('\r\n');
}
function reminderICS(schedule,created=new Date()){
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kopilka Moments//RU','CALSCALE:GREGORIAN','BEGIN:VEVENT',
 'UID:kopilka-mgnoveniy-2027@'+((()=>{try{return location.hostname||'memory-jar-2027.local'}catch{return 'memory-jar-2027.local'}})()),
 'DTSTAMP:'+created.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),
 'DTSTART:'+schedule.start,'DTEND:'+schedule.finish,schedule.rule,
 'SUMMARY:'+icsEscape(REMINDER_TITLE),'DESCRIPTION:'+icsEscape(reminderDescription()),
 'URL:'+REMINDER_URL,'TRANSP:TRANSPARENT','BEGIN:VALARM','TRIGGER:-PT0M','ACTION:DISPLAY',
 'DESCRIPTION:'+icsEscape(REMINDER_TITLE),'END:VALARM','END:VEVENT','END:VCALENDAR'].map(foldCalendarLine).join('\r\n')+'\r\n';
}
function googleReminderURL(schedule){
 const params=new URLSearchParams({action:'TEMPLATE',text:REMINDER_TITLE,dates:schedule.start+'/'+schedule.finish,recur:schedule.rule,details:reminderDescription()});
 try{const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;if(zone)params.set('ctz',zone)}catch{}
 return 'https://calendar.google.com/calendar/render?'+params.toString();
}
function showReminderOptions(value){
 prefs.reminderTime=validReminderTime(value);persist();
 const schedule=reminderSchedule(prefs.reminderTime);
 if(!schedule){toast('2027 год уже закончился.');return}
 $('reminderDialogTime').textContent='Каждый день в '+schedule.time;
 $('googleReminder').href=googleReminderURL(schedule);
 $('calendarFile').onclick=async()=>{if(!(await saveFile(new Blob([reminderICS(schedule)],{type:'text/calendar;charset=utf-8'}),'Копилка-мгновений-2027.ics')))return;toast('Файл готов. Добавь его в свой календарь.')};
 $('reminderDialog').showModal();
}
