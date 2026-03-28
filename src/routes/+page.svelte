<script>
  import { invoke } from "@tauri-apps/api/core";
  import { scale, fly, fade} from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  import {timerData, toggleTimer, resetTimer, handleTimeChange} from './timer.state.svelte';

  let hours = $derived(Math.floor(timerData.timeLeft / 3600).toString().padStart(2, '0'));
  let minutes = $derived(Math.floor((timerData.timeLeft % 3600) / 60).toString().padStart(2, '0'));
  let seconds = $derived(Math.floor(timerData.timeLeft % 60).toString().padStart(2, '0'));
  let nameInput = $state("");
  let greetMsg = $state("");
  let currentPath = $state(window.location.hash || '#/');
  let isHelpOpen = $state(false);

  window.addEventListener('hashchange', () => {
    currentPath = window.location.hash;
  });

  /**
   * @param {{ preventDefault: () => void; }} event
   */
  async function greet(event) {
    event.preventDefault();
    const rustResponse = await invoke("greet", { name: nameInput });
    greetMsg = rustResponse.message;
    
    timerData.userName = rustResponse.returned_name; 

    setTimeout(() => { greetMsg = ""; }, 3000);
  }
</script>


<div class="app-layout">
  
  <aside>
    <div class="clock">
        <svg xmlns="http://www.w3.org/2000/svg" 
          width="100" 
          height="75" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          stroke-width="2" 
          stroke-linecap="round" 
          stroke-linejoin="round"
          class="pomodoro-icon">
          <path d="M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"/>
          <path d="M12 2v3m-2-1.5 2 1.5 2-1.5m-3.5 2 1.5 1m2-1-1.5 1"/>
        </svg>
    </div>

    {#if currentPath === '#/'}
    <div class="main-sidebar">
      <a href="#/settings" class="toggle-button" style="text-decoration:none;">
          ⚙️ Settings
      </a>
    </div>
    
    {:else if currentPath === '#/settings'}
      <div class="setting-sidebar">
            <a href="#/" class="toggle-button" style="text-decoration:none;">
              ◀ Back to Timer
            </a>
      </div>
    {/if}

    {#if currentPath !== '#/help'}
    <div class="help-sidebar">
      <a href="#/help" class="help-button" style="text-decoration:none;"> 
        Help
      </a>
    </div>
    {:else if currentPath === '#/help'}
      <div class="help-sidebar">
        <a href="#/" class="help-button" style="text-decoration:none;"> 
          Back
        </a>
      </div>
    {/if}
    
  </aside>


  {#if currentPath === '#/'}
    <main class="main-content" in:fly={{ y: 20, duration: 300, delay: 100 }} out:fade={{ duration: 250 }}>
      <h1>Simple Pomodoro Timer</h1>


      <div class="time-display">
        {#if hours !== '00'}{hours}:{/if}{minutes}:{seconds}
      </div>

      {#if timerData.isFinished}
      <div class="Break" transition:scale={{duration:300, start: 0.5, easing:backOut }}>
        <p>Time for a Break {timerData.userName}!</p>
      </div>
      {/if}

      <div class="controls">
        <button onclick={toggleTimer}>{timerData.isRunning ? 'Pause': 'Start'}</button>
        <button class="reset-button" onclick={resetTimer}>Reset</button>
      </div>
    </main>

    {:else if currentPath === '#/settings'}
      <section class="setting-content" in:fly = {{y:20, duration:300, delay:250}} out:fade = {{duration:250}}>

        <h1>Settings</h1>

        <div class="number-input">
          <p>Timer Interval (Minutes)</p>
          <input 
            type="number"
            bind:value={timerData.inputMinutes}
            oninput={handleTimeChange}
          > 
        </div>

        <form class="row" onsubmit={greet}>
          <p>Name:</p>
          <input placeholder="Enter a name..." bind:value={nameInput} />
          <button type="submit">Greet</button>
        </form>
        
        {#if greetMsg}
          <div class="toast-popup"><p>{greetMsg}</p></div>
        {/if}
        </section>

      {:else if currentPath === '#/help'}
      <section class="help-content" in:fly = {{y:20, duration:300, delay:250}} out:fade = {{duration:250}}>
        
        <h1> How To Use</h1>
        
        <p class="helpP">1. Enter your name in the Settings menu</p>
        <p class="helpP">2. Enter how long you want the time interval to be</p>
        <p class="helpP">3. Press the start button on the main menu</p>
        <p>The App will alert you when the timer is done!</p>

      </section>
    {/if}

  </div>

<style>

  div, h1, p {font-family: "Montserrat", sans-serif}

  .app-layout{
    display: grid;
    grid-template-columns: 100px 1fr;
    height: 100vh;
    width: 100vw;
    background-color: #313244;
  }

  .number-input input {
    background-color: #313244;
    color: #cdd6f4;
    border: 1px solid #45475a;
    border-radius: 6px;
    padding: 8px;
    font-size: 1rem;
    width: 100%;
    box-sizing: border-box;
  }

  .main-sidebar{
    grid-column: 1;
    grid-template-rows: 100px 1fr;
    background-color: #313244;
  }

  .setting-sidebar{
    grid-column: 1;
    grid-template-rows: 100px 1fr;
    background-color: #313244;
  }

  .help-sidebar{
    grid-column: 1;
    grid-template-rows: 100px 1fr;
    background-color: #313244;
  }
  
  .clock{
    grid-row: 1;
    max-width: 100px;
  }

  .toggle-button{
    grid-row: 2;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    padding: 25px 10px;
    box-sizing: border-box;
    background-color: transparent;
    color: #a6adc8;
    border-bottom: 1px solid #313244;
    font-size: 0.9rem;
    font-weight: bold;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  
  .toggle-button:hover {
    background-color: #cdd6f4;
    color: #313244;
  }

  .help-button{
    grid-row: 3;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    padding: 25px 10px;
    box-sizing: border-box;
    background-color: transparent;
    color: #a6adc8;
    border-bottom: 1px solid #313244;
    font-size: 0.9rem;
    font-weight: bold;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .help-button:hover {
    background-color: #cdd6f4;
    color: #313244;
  }

  @keyframes slideInBottomLeft {
    from { 
      transform: translateX(-100%) translateY(20px); 
      opacity: 0; 
    }
    to { 
      transform: translateX(0) translateY(0); 
      opacity: 1; 
    }
  }

  .main-content {
    display: flex;
    position: relative;
    grid-column: 2;
    flex-direction: column;
    align-items: center;
    background-image: url('Cat-sniffing-flower-in-grass.jpg');
    background-size: cover;
    background-position: center center;
    background-color:#181825;
    opacity: 0.8;
    height: 100%;
  }

  .main-content h1{
    position: absolute;
    text-align: center;
    top: 20%;
    width: 100%;
  }

  .time-display{
    position: inherit;
    text-align: center;
    top: 30%;
    width: 100%;
    border: 2px solid #cdd6f4;
    border-radius: 8px;
    padding: 8px 10px;
    font-size: 1.5rem;
    background-color:#313244;
    color: #cdd6f4;
    width: fit-content;
    margin: 0 auto;
  }

  .controls{
    position: inherit;
    text-align: center;
    top: 40%;
    width: 100%;
  }

  .controls button{
    background-color: transparent;
    color: #313244;
    border: 1px solid #cdd6f4;
    padding: 8px 16px;
    border-radius: 8px;
    font-size: large;
  }

  .controls button:hover{
    background-color: #313244;
    color: #cdd6f4;
  }

  .Break{
    color: #cdd6f4;
    background-color: green;
    position: inherit;
    text-align: center;
    top: 35%;
    width: 100%;
    border: 1px solid #313244;
    border-radius: 8px;
    width: fit-content;
    margin: 0 auto;
    font-size: large;
  }
  
  .setting-content{
    display: flex;
    position: relative;
    grid-column: 2;
    flex-direction: column;
    align-items: center;
    background-image: url('bengal-kitten-frolics-lush-green-grass-charming-frolicking-384992581.webp');
    background-size: cover;
    background-position: center center;
    background-color:#181825;
    opacity: 0.8;
    height: 100%;
  }

  .setting-content h1{
    color: #a6adc8;
    background-color: #313244;
    position: absolute;
    text-align: center;
    border: 1px solid #a6adc8;
    border-radius: 10px;
    padding: 10px 25px;
    top: 20%;
    width: 100%;
    width: fit-content;
    margin: 0 auto;
  }

  .setting-content p{
    border: 1px #a6adc8;
    color: #a6adc8;
    border-radius: 5px;
    background-color: #313244;
    text-align: left;
    padding: 2px 5px;
  }

  .number-input{
    position: absolute;
    text-align: center;
    top: 30%;
  }

  .row{
    position: relative;
    top: 45%;
  }

  .row input{
    background-color: #313244;
    color: #cdd6f4;
    border: 1px solid #45475a;
    border-radius: 6px;
    padding: 8px;
    font-size: 1rem;
    width: 100%;
    box-sizing: border-box;
  }

  .row button{
    background-color: #45475a;
    color: #a6adc8;
    border: 1px solid #45475a;
    border-radius: 8px;
    position: absolute;
    top: 100px;
    left: 0px;
  }

  .row button:hover {
    background-color: #313244;
    color: #cdd6f4;
  }

  .toast-popup{
    position: fixed;
    bottom: 20px;
    left: 20px;
    background-color: #313244;
    color: #a6e3a1;
    padding: 12px 20px;
    border-radius: 8px;
    border: 1px solid #45475a;
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.4);
    z-index: 9999;
    animation: slideInBottomLeft 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }
  
  .toast-popup p {
    margin: 0;
    font-weight: bold;
    font-size: 1rem;
  }

  .help-content{
    display: flex;
    grid-column: 2;
    flex-direction: column;
    background-color: #a6adc8;
  }

  .help-content h1{
    text-align: center;
    border: 1px dashed #313244;
    border-radius: 8px;
    background-color: #313244;
    color: #a6adc8;
    padding: 8px 10px;
    margin: 0 auto;
  }

  .helpP{
    text-decoration: underline;
  }

  .help-content p{
    text-align: center;
  }

  
</style>
