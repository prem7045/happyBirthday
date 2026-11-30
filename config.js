/* ==================================================================
   ✏️  PERSONALISE EVERYTHING HERE — this is the only file to edit.

   • {name} is replaced with her name, {from} with yours.
   • Keep the quotes "..." and the commas at the end of lines.
   ================================================================== */

window.BIRTHDAY = {

  name: "Sanjana",            // ✏️ EDIT ME – her name
  from: "Prem",        // ✏️ EDIT ME – your name / nickname

  candles: 5,                 // number of candles on the cake (1–9)
  trickCandle: true,          // one candle sneakily re-lights once 😈 (false = off)


  /* 📸 THE CUTIE GALLERY (photos of her) ------------------------------
     Where to find them: her Instagram / WhatsApp DP / photos she's sent
     you (screenshots work too).
     1. Save them in the "photos" folder as 1.jpg, 2.jpg, 3.jpg …
     2. Use .jpg / .png (not iPhone .HEIC). Square-ish photos look best.
     3. File names must match EXACTLY (GitHub cares about 1.jpg vs 1.JPG).
     Fewer photos? Just delete the extra lines (2, 3 or 4 is fine).
     Missing photos show a cute placeholder, so nothing breaks.
     Delete ALL lines inside [ ] to skip the photo page completely.     */
  photos: [
    { src: "photos/1.jpg", caption: "Main character energy 💅" },   // ✏️ EDIT ME
    { src: "photos/2.jpg", caption: "Too cute to be legal 🚨" },    // ✏️ EDIT ME
    { src: "photos/3.jpg", caption: "That smile though ✨" },       // ✏️ EDIT ME
    { src: "photos/4.jpg", caption: "Professional selfie queen 🤳" }, // ✏️ EDIT ME
    { src: "photos/5.jpg", caption: "Serving looks, as usual 😎" }, // ✏️ EDIT ME
    { src: "photos/6.jpg", caption: "The birthday girl 👑" },       // ✏️ EDIT ME
  ],


  /* 📋 OFFICIAL BIRTHDAY REPORT ---------------------------------------
     gag: "overflow" (bar breaks out of the chart), "loading" (fills,
     then gives up), "rainbow" (sparkly), or leave it out for normal.   */
  report: [
    { label: "Cuteness",            value: 100, text: "100% ✅" },
    { label: "Drama",               value: 300, text: "300% ⚠️", gag: "overflow",
      note: "ERROR: drama levels exceed the chart" },
    { label: "Reply Speed",         value: 5,   text: "5% 🐢", gag: "loading", note: "Estimated wait: 3–5 business days" },
    { label: "Snack capacity",      value: 100, text: "bottomless 🍟" },
    { label: "Free Time",           value: 12,  text: "VIP access only 🎟️", gag: "loading" },
    { label: "Best-friend quality", value: 100, text: "∞ 💖",    gag: "rainbow" },
  ],


  /* 💌 THE LETTER (last page) ---------------------------------------- */
  letter: {
    greeting: "Dear {name},",
    paragraphs: [                                                          // ✏️ EDIT ME
      "Happy birthday to the girl who turns ordinary days into the best stories! 🎉",
      "Thank you for the endless laughs, the late-night talks, and for always being there — even when I'm being the most annoying human alive.",
      "This year I hope you get everything you deserve: big dreams coming true, tiny everyday joys, good hair days, cozy naps, and way too much cake.",
      "Never stop being your wonderfully weird self. The world is brighter with you in it — and I'm the luckiest person ever to call you my best friend. 💖",
    ],
    signoff: "Love you loads,",
    sign: "{from}",
    ps: "P.S. I ate a slice of your cake. Okay… two. 🍰",
  },


  /* 🐱 What Mochi (the little party cat) says ------------------------ */
  mochi: {
    giftStart:   "Psst… package for {name}! 📦 Contents: 100% chaos. No refunds.",
    giftTaps:   ["Hmm, it's stuck. Tap harder! 💪", "One more… it's shy! 🙈"],
    giftOpen:    "SURPRIIISE!! 🎉 Follow me, I have stuff to show you.",
    reportStart: "Running a full birthday scan… beep boop 🤖",
    reportDone:  "Results are in: dangerously lovable. 📈",
    photos:      "I investigated your camera roll 🕵️ Found illegal levels of cuteness.",
    cakeStart:   "Close your eyes, make a wish… then blow like those candles owe you money! 🌬️",
    cakeNag:     "Those candles are laughing at you 😂 Blow harder!",
    trick:       "Oops — trick candle! 😈 Blow again!",
    micFallback: "No mic? No problem — tap each candle to blow it out! 👆",
    cakeDone:    "Wish uploaded to the cloud ☁️ ",
    letterStart: "Psst… someone left you a letter. 💌",
    letterDone:  "Okay I'm not crying, YOU'RE crying. 🥹",
    balloons:    "5 balloons popped. Violent. I love it. 😂",
  },
};
