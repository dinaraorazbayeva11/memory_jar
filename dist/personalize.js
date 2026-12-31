"use strict";
let onboardingPending=false;
function openOnboarding(){
$('onboardName').value=prefs.name;$('onboardTime').value=validReminderTime(prefs.reminderTime);
$('onboardingDialog').showModal();
}
function saveOnboardingFields(){prefs.name=$('onboardName').value.trim();prefs.reminderTime=validReminderTime($('onboardTime').value);persist();renderSettings();updateName();if(composeMode==='editor')setPrompt(true)}
function finishOnboarding(){prefs.onboarded=true;persist();renderSettings();updateName();drawWorld();toast('Твоя копилка готова!')}
function wirePersonalization(){
$('onboardingDialog').addEventListener('cancel',e=>{e.preventDefault()});
$('onboardNext').onclick=()=>{saveOnboardingFields();onboardingPending=true;$('onboardingDialog').close();showWorld()};
$('onboardSkip').onclick=()=>{saveOnboardingFields();$('onboardingDialog').close();finishOnboarding()};
$('onboardCalendar').onclick=()=>{prefs.reminderTime=validReminderTime($('onboardTime').value);persist();showReminderOptions(prefs.reminderTime)};
$('worldDialog').addEventListener('close',()=>{if(onboardingPending){onboardingPending=false;openOnboarding()}});

}
