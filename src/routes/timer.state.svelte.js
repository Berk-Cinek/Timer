import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification';

export const timerData = $state({
  inputMinutes: 25,
  timeLeft: 25 * 60,
  isRunning: false,
  isFinished: false,
  userName: ""
});

let timerInterval = $state(0);

export async function showDesktopNotification(){
    let hasPermision = await isPermissionGranted();

    if(!hasPermision){
      const answer = await requestPermission();
      hasPermision = (answer === 'granted');
    }

    if(hasPermision)
    sendNotification({title: "Done!", body: "Time for a break"})
  }

export async function toggleTimer() {
     if (timerData.isRunning) {
      window.clearInterval(timerInterval);
      timerData.isRunning = false;
      timerData.isFinished = false;
    } else {
      timerData.isRunning = true;
      timerInterval = window.setInterval(async() => {
        if (timerData.timeLeft > 0) {
          timerData.timeLeft -= 1;
        } else {
          window.clearInterval(timerInterval);
          showDesktopNotification();
          timerData.isFinished = true;
          timerData.isRunning = false;
        }
      }, 1000);
    }
}

export function resetTimer() {
    window.clearInterval(timerInterval);
    timerData.isRunning = false;
    timerData.isFinished = false;
    timerData.timeLeft = timerData.inputMinutes * 60;
}

  export function handleTimeChange() {
  if (!timerData.isRunning) {
    timerData.timeLeft = (timerData.inputMinutes || 0) * 60;
    timerData.isFinished = false;
  }
}