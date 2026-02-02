import { useState, useEffect, useCallback, useRef } from "react";

// ─── Colors ───
const catColors = { Hero: "#E8A838", Leader: "#5B8C5A", Scientist: "#8B5DAF", Artist: "#D4625B" };

// ─── Sound engine (lazy-loaded) ───
let audioReady = false;
let Tone = null;

const initAudio = async () => {
  if (!audioReady) {
    try {
      Tone = await import("tone");
      await Tone.start();
      audioReady = true;
    } catch (e) {
      console.warn("Audio init failed:", e);
    }
  }
};

const sounds = {
  pop: () => {
    if (!audioReady || !Tone) return;
    const s = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.005, decay: 0.15, sustain: 0, release: 0.1 }, volume: -12 }).toDestination();
    s.triggerAttackRelease("E5", "16n");
    setTimeout(() => s.dispose(), 500);
  },
  chime: () => {
    if (!audioReady || !Tone) return;
    const s = new Tone.Synth({ oscillator: { type: "triangle" }, envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.2 }, volume: -14 }).toDestination();
    s.triggerAttackRelease("G5", "8n");
    setTimeout(() => { s.triggerAttackRelease("B5", "8n"); }, 120);
    setTimeout(() => s.dispose(), 800);
  },
  celebrate: () => {
    if (!audioReady || !Tone) return;
    const s = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 0.01, decay: 0.4, sustain: 0.05, release: 0.3 }, volume: -10 }).toDestination();
    s.triggerAttackRelease(["C5", "E5", "G5"], "4n");
    setTimeout(() => s.triggerAttackRelease(["E5", "G5", "C6"], "4n"), 250);
    setTimeout(() => s.dispose(), 1500);
  },
  complete: () => {
    if (!audioReady || !Tone) return;
    const s = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 0.01, decay: 0.5, sustain: 0.1, release: 0.4 }, volume: -8 }).toDestination();
    const chords = [["C5","E5","G5"], ["D5","F5","A5"], ["E5","G5","B5"], ["F5","A5","C6"]];
    chords.forEach((ch, i) => setTimeout(() => s.triggerAttackRelease(ch, "4n"), i * 300));
    setTimeout(() => s.dispose(), 2500);
  },
};

// ─── Speak helper ───
// Smart voice selection — picks the warmest, most natural voice available
let cachedVoice = null;
function getBestVoice() {
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis?.getVoices() || [];
  if (!voices.length) return null;
  // Ranked preference: natural-sounding female English voices across platforms
  const preferred = [
    // iOS / macOS premium voices (these sound genuinely good)
    "Samantha", "Zoe", "Nicky", "Allison", "Ava", "Susan",
    // Google voices (Android / Chrome)
    "Google US English", "Google UK English Female",
    // Microsoft voices (Windows / Edge)
    "Microsoft Aria", "Microsoft Jenny", "Microsoft Zira",
    // Fallback decent options
    "Karen", "Moira", "Tessa", "Fiona", "Victoria",
  ];
  for (const name of preferred) {
    const match = voices.find(v => v.name.includes(name) && v.lang.startsWith("en"));
    if (match) { cachedVoice = match; return match; }
  }
  // Last resort: pick any English female-likely voice (heuristic: avoid "Male"/"David"/"Daniel" etc)
  const english = voices.filter(v => v.lang.startsWith("en"));
  const notMale = english.find(v => !/\b(male|david|daniel|james|mark|guy|fred)\b/i.test(v.name));
  cachedVoice = notMale || english[0] || voices[0];
  return cachedVoice;
}
// Preload voices (some browsers need this)
if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => { cachedVoice = null; getBestVoice(); };
}

function speak(text) {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = getBestVoice();
    if (voice) u.voice = voice;
    u.rate = 0.85; u.pitch = 1.08; u.volume = 1;
    window.speechSynthesis.speak(u);
  }
}

// ─── 28 people ───
const people = [
  {
    day: 1, name: "Harriet Tubman", years: "c.1822–1913", emoji: "🌟", color: "#E8A838", bg: "#FFF3D6", category: "Hero",
    vocab: { word: "Freedom", definition: "Freedom means being able to make your own choices and go where you want. Like how you can choose what to play with!" },
    story: [
      { scene: "🏠⛓️😢", text: "A long time ago, some people were forced to work and weren't allowed to leave. They weren't free. Harriet was born into that unfair world." },
      { scene: "🌙🌲🌟👩🏾", text: "But Harriet was SO brave. One night, she followed the stars through dark woods and escaped to freedom! Her heart was pounding, but she kept going." },
      { scene: "👩🏾💪🌙🌲👨🏾👩🏾👶🏾", text: "Did Harriet just enjoy her freedom alone? No way! She went BACK thirteen times to help other families escape too — about 70 people!" },
      { scene: "🎖️👩🏾🦸🏾‍♀️✨", text: "She even helped soldiers during a big war. Harriet showed the whole world what one brave person can do." },
    ],
    feeling: "Harriet must have been really scared walking through those dark woods. But she went back to help others anyway. What do you think made her so brave?",
    wouldYou: "If your friend needed help but it was really scary, would you try to help them? What would you do?",
    quiz: { question: "How many trips did Harriet make to help people escape?", answer: "13", reveal: "That's right — THIRTEEN brave trips! 🌟" },
  },
  {
    day: 2, name: "Frederick Douglass", years: "c.1818–1895", emoji: "📜", color: "#5B8C5A", bg: "#E4F2E4", category: "Leader",
    vocab: { word: "Knowledge", definition: "Knowledge means all the things you learn and know — like knowing your colors, your ABCs, or how to tie your shoes!" },
    story: [
      { scene: "👦🏾⛓️📖❌", text: "Frederick was born in a time when he wasn't free, and people said he wasn't allowed to learn to read. They thought reading would make him too smart." },
      { scene: "👦🏾🤫📖✨", text: "But Frederick wanted to learn SO badly! He secretly taught himself to read by watching other people and practicing with any paper he could find." },
      { scene: "🏃🏾‍♂️💨🌅📜", text: "When he grew up, he escaped to freedom! Then he started writing and giving speeches, telling everyone how wrong it was to keep people as slaves." },
      { scene: "👨🏾📢👥👥👥🏛️", text: "He became such a powerful speaker that even the President listened to him! His words helped change the whole country." },
    ],
    feeling: "Imagine someone told you that you weren't allowed to read ANY books. How would that make you feel?",
    wouldYou: "Frederick taught himself to read even when it wasn't allowed. What's something you've worked really hard to learn?",
    quiz: { question: "What did Frederick teach himself to do, even though people said he couldn't?", answer: "Read", reveal: "Yes! He taught himself to READ — and then used words to change the world! 📜" },
  },
  {
    day: 3, name: "Rosa Parks", years: "1913–2005", emoji: "🚌", color: "#D4625B", bg: "#FFE5E3", category: "Hero",
    vocab: { word: "Fairness", definition: "Fairness means treating everyone the same and making sure the rules are good for everybody — like sharing toys so everyone gets a turn!" },
    story: [
      { scene: "🚌🪧😠", text: "A long time ago, there were unfair rules. On buses, Black people had to sit in the back and give up their seats if a white person wanted them. That's not fair at all!" },
      { scene: "👩🏾💺🚌✋", text: "One day, Rosa was sitting on the bus after a long day. Someone told her to give up her seat. Rosa thought about it... and said NO. She stayed right where she was." },
      { scene: "👩🏾🚔😟➡️💪", text: "Rosa got in trouble for saying no. But she wasn't wrong — the RULES were wrong. And lots of people agreed with her." },
      { scene: "🚶🏾‍♂️🚶🏾‍♀️🚶🏾🚶🏾‍♂️🌟", text: "For 381 days — that's more than a YEAR — a whole city walked instead of riding the bus! And guess what? The unfair rule was finally changed!" },
    ],
    feeling: "Rosa felt tired and knew the rule wasn't fair. Have you ever seen something that wasn't fair? How did it make you feel?",
    wouldYou: "If someone made an unfair rule at the playground, what would you do about it?",
    quiz: { question: "What did Rosa do when she was told to give up her seat?", answer: "She said no", reveal: "She said NO! And that one brave choice helped change unfair rules for everyone! 🚌" },
  },
  {
    day: 4, name: "Dr. Martin Luther King Jr.", years: "1929–1968", emoji: "✊", color: "#6B7DB3", bg: "#E3E8F5", category: "Leader",
    vocab: { word: "Peace", definition: "Peace means solving problems with words and kindness instead of fighting. Like when you use your words to work things out with a friend!" },
    story: [
      { scene: "👦🏾🤔💭❓", text: "When Martin was a little boy, he noticed something wrong. Some kids couldn't play together, eat together, or go to the same schools — just because of their skin color." },
      { scene: "👨🏾📢💛🕊️", text: "Martin grew up and decided to change things — but NOT with fighting. He believed in using words, walking together, and love. He said that was even MORE powerful." },
      { scene: "👨🏾👥👥👥👥🏛️", text: "He organized the biggest march ever! Over 250,000 people came to Washington, D.C., and he shared his dream that ALL children could be friends." },
      { scene: "🏆📜✨🌍", text: "His dream started coming true! New laws were made so everyone could vote, go to the same schools, and be treated fairly. He won a big prize for peace!" },
    ],
    feeling: "Martin saw kids who couldn't play together and that made him sad. How would you feel if someone said you couldn't play with your best friend?",
    wouldYou: "Martin solved problems with words, not fighting. Next time you're upset, can you think of kind words you could use instead?",
    quiz: { question: "How did Martin want to solve problems — with fighting or with peace?", answer: "Peace", reveal: "With PEACE! He showed the whole world that love and kindness are the strongest powers! 🕊️" },
  },
  {
    day: 5, name: "Katherine Johnson", years: "1918–2020", emoji: "🚀", color: "#8B5DAF", bg: "#EEE3F7", category: "Scientist",
    vocab: { word: "Counting", definition: "Counting means figuring out how many of something there are — and math is like super-powered counting that can solve amazing puzzles!" },
    story: [
      { scene: "👧🏾🔢✨💡", text: "Katherine LOVED numbers from the very beginning. When she was little, she counted everything — steps, dishes, stars! She was so good at math that she skipped grades in school." },
      { scene: "👩🏾‍💼🔢🚀❌", text: "She grew up and got a job helping build rockets. But people didn't always treat her fairly because she was a Black woman. She didn't let that stop her!" },
      { scene: "👩🏾‍💼🔢✅👨🏻‍🚀🚀", text: "When America wanted to send a man to space, the astronaut said: 'I won't go unless KATHERINE checks the math!' He trusted her brain more than the computer!" },
      { scene: "🚀🌙⭐👩🏾‍💼🎉", text: "Her math helped send people to SPACE and even to the MOON! She proved that a girl who loves numbers can reach the stars." },
    ],
    feeling: "People didn't always believe Katherine could do big things. But she kept going! Have you ever done something that surprised people?",
    wouldYou: "Katherine counted everything when she was little. Can you count how many fingers you have? How about your toes?",
    quiz: { question: "What did Katherine use to help people get to space?", answer: "Math", reveal: "MATH! Her amazing counting and math sent rockets to the moon! 🚀🔢" },
  },
  {
    day: 6, name: "Thurgood Marshall", years: "1908–1993", emoji: "⚖️", color: "#4A90A4", bg: "#DFF0F5", category: "Leader",
    vocab: { word: "Justice", definition: "Justice means making sure the rules are fair for everyone — not just some people. Like making sure everyone gets to play at recess!" },
    story: [
      { scene: "👦🏾🏫🚫😢", text: "When Thurgood was young, Black children and white children had to go to different schools. The schools for Black kids didn't have as many books or supplies. That wasn't fair!" },
      { scene: "👨🏾📚⚖️💪", text: "Thurgood became a lawyer — that's someone who fights for fairness using the rules. He decided to fight the biggest, most unfair rule of all." },
      { scene: "👨🏾🏛️📢👨‍⚖️👩‍⚖️", text: "He went to the most important court in the whole country and argued that ALL kids deserve to learn together. And he WON!" },
      { scene: "👨🏾‍⚖️⭐🏛️✨", text: "Later, he became the first Black person to be a Supreme Court Justice — one of the most important judges in America! He spent his whole life making things fairer." },
    ],
    feeling: "How would you feel if you had to go to a different school than your friends, just because of how you looked?",
    wouldYou: "Thurgood fought for fair rules. If you saw an unfair rule at school, who would you talk to about it?",
    quiz: { question: "What did Thurgood fight to change so all kids could learn together?", answer: "School rules", reveal: "The unfair school rules! He made it so ALL kids could go to school together! ⚖️" },
  },
  {
    day: 7, name: "Ida B. Wells", years: "1862–1931", emoji: "🗞️", color: "#C47D3B", bg: "#FAEBD7", category: "Hero",
    vocab: { word: "Truth", definition: "Truth means saying what really happened, even when it's hard. Like telling the truth even when you're worried you might get in trouble." },
    story: [
      { scene: "👩🏾📰✏️🔍", text: "Ida was a writer who believed in telling the truth. She worked at a newspaper and wrote stories about things that were happening to Black people." },
      { scene: "👩🏾😡📝💔", text: "She discovered that terrible things were happening and nobody was talking about it. That made her really upset. So she picked up her pen and started writing!" },
      { scene: "👩🏾📰🌍👀", text: "Her stories traveled all around the world! People read what she wrote and said, 'That's not okay! We need to stop this!' Her words woke people up." },
      { scene: "👩🏾✊🗞️💪✨", text: "Ida kept telling the truth her whole life, even when people tried to scare her into being quiet. She helped start a big group called the NAACP to protect people's rights." },
    ],
    feeling: "Sometimes telling the truth is scary. Ida did it anyway because she knew it was important. Can you think of a time when being honest felt hard?",
    wouldYou: "If you saw something wrong happening, would you tell someone about it? Who would you tell?",
    quiz: { question: "What did Ida use to tell the truth and help people?", answer: "Writing", reveal: "Her WRITING! She used her pen to tell the truth and change the world! 🗞️" },
  },
  {
    day: 8, name: "Langston Hughes", years: "1901–1967", emoji: "✒️", color: "#5C8A6E", bg: "#E0F0E7", category: "Artist",
    vocab: { word: "Dream", definition: "A dream is something wonderful you wish for or imagine — like when you close your eyes and picture something amazing you want to do someday!" },
    story: [
      { scene: "👦🏾✏️📝💭", text: "Langston loved words from the time he was little. He would write poems about everything he saw — the sky, his neighborhood, the people he loved." },
      { scene: "👨🏾📝🎶🎷", text: "He moved to a place called Harlem in New York City, where AMAZING art and music were everywhere! He wrote poems that sounded like jazz music — smooth and swingy." },
      { scene: "👨🏾📖👥😊😢💪", text: "His poems talked about what it felt like to be Black in America — the happy times AND the hard times. People read his words and felt like someone understood them." },
      { scene: "👨🏾📚🌟✨📜", text: "Langston asked a really important question in one of his poems: 'What happens to a dream when you have to wait too long for it?' That question still makes people think today!" },
    ],
    feeling: "Langston wrote about happy times AND hard times. What would YOU write a poem about if you could?",
    wouldYou: "Close your eyes! Can you picture your biggest dream? What is it? Now you're thinking just like Langston!",
    quiz: { question: "What did Langston write that sounded like music?", answer: "Poems", reveal: "POEMS! Beautiful poems that made people feel understood! ✒️🎶" },
  },
  {
    day: 9, name: "Mae Jemison", years: "Born 1956", emoji: "🌌", color: "#2D5F8A", bg: "#DCE9F5", category: "Scientist",
    vocab: { word: "Explore", definition: "Explore means going to new places and learning new things — like when you look under rocks at the park or try a food you've never tasted!" },
    story: [
      { scene: "👧🏾📺🚀⭐💭", text: "When Mae was a little girl, she watched astronauts on TV and thought, 'I want to go to space too!' Some people said girls couldn't be astronauts. Mae didn't listen!" },
      { scene: "👩🏾‍⚕️👩🏾‍🔬🌍💪", text: "She studied really hard and became a DOCTOR. Then she traveled to Africa to help people who were sick. But she still had that big space dream!" },
      { scene: "👩🏾‍🚀🚀🌍⭐😮", text: "In 1992, Mae put on a spacesuit, climbed into a rocket, and WHOOOOSH — she blasted off into space! She was the first Black woman to EVER go to space!" },
      { scene: "👩🏾‍🚀🌍🔭⭐✨", text: "She looked down at Earth from way up high and thought about how amazing our world is. Now she helps kids fall in love with science, just like she did!" },
    ],
    feeling: "When Mae was floating in space and looked out the window at Earth, how do you think she felt? Happy? Amazed? A little scared?",
    wouldYou: "If you could go ANYWHERE — space, the ocean, a jungle — where would you explore? What would you look for?",
    quiz: { question: "What made Mae special when she went to space?", answer: "First Black woman in space", reveal: "She was the FIRST Black woman to ever go to space! 🚀🌟" },
  },
  {
    day: 10, name: "George W. Carver", years: "c.1864–1943", emoji: "🌱", color: "#6A994E", bg: "#E5F0DB", category: "Scientist",
    vocab: { word: "Invention", definition: "An invention is when you figure out a new way to make or do something that nobody thought of before — like building something brand new with your blocks!" },
    story: [
      { scene: "👦🏾🌿🔍🌸✨", text: "George loved nature SO much as a little kid! He would talk to plants and take care of sick flowers. People called him 'the plant doctor' even when he was tiny!" },
      { scene: "👨🏾📚🌱🔬", text: "He grew up and went to school to learn ALL about plants and science. He became a teacher and started figuring out how to help farmers grow better food." },
      { scene: "👨🏾🥜💡🧴🖍️🧈", text: "Here's the amazing part — he took a simple PEANUT and figured out how to make over 300 things from it! Soap, paint, glue, snacks — all from one little nut!" },
      { scene: "👨🏾‍🏫🌾👨🏾‍🌾👩🏾‍🌾⭐", text: "He taught farmers smart ways to grow food so the soil stayed healthy. He helped so many people feed their families!" },
    ],
    feeling: "George saw something special in a tiny peanut that nobody else saw. What's something small that YOU think is really special?",
    wouldYou: "George invented 300 things from peanuts! If you could invent something from YOUR favorite food, what would it be?",
    quiz: { question: "How many things did George figure out how to make from peanuts?", answer: "Over 300", reveal: "Over THREE HUNDRED things from one little peanut! 🥜✨" },
  },
  {
    day: 11, name: "Nina Simone", years: "1933–2003", emoji: "🎹", color: "#9B5DE5", bg: "#F0E4FF", category: "Artist",
    vocab: { word: "Courage", definition: "Courage means being brave even when your tummy feels fluttery and scared — like trying something new even though you're nervous!" },
    story: [
      { scene: "👧🏾🎹✨😊", text: "Nina could play piano when she was only THREE years old — maybe about YOUR age! She heard music in her head and her fingers just knew where to go." },
      { scene: "👧🏾🎹🏫❌😢", text: "She dreamed of going to a famous music school, but they said NO — just because of the color of her skin. That hurt her heart a lot." },
      { scene: "👩🏾🎹🎤🎵💥", text: "But Nina didn't give up on music. She played piano and sang with SO much feeling that people couldn't look away. Her music was powerful like a thunderstorm!" },
      { scene: "👩🏾🎤✊🎵🌍", text: "She wrote songs about fairness and freedom that made people want to stand up and change the world. Her music made people feel brave!" },
    ],
    feeling: "Nina felt really hurt when the school said no. But she kept making music anyway. Have you ever felt sad but kept trying?",
    wouldYou: "Music can make people feel different things. Can you hum a happy song? Now a sad one? See how music changes how you feel!",
    quiz: { question: "How old was Nina when she started playing piano?", answer: "3 years old", reveal: "Only THREE! She was probably about your age! 🎹✨" },
  },
  {
    day: 12, name: "Jackie Robinson", years: "1919–1972", emoji: "⚾", color: "#2563EB", bg: "#DBEAFE", category: "Hero",
    vocab: { word: "Brave", definition: "Brave means doing the right thing even when people are being mean or scary — like standing tall when things feel really hard!" },
    story: [
      { scene: "⚾🏟️🚫👨🏾😢", text: "A long time ago, Black people weren't allowed to play baseball with white people. They had separate teams, even though they were amazing players. That wasn't fair!" },
      { scene: "👨🏾⚾🏟️👥😡📢", text: "Jackie was SO good at baseball that he was asked to join a big team. But many people were really mean to him. They yelled horrible things and tried to scare him." },
      { scene: "👨🏾⚾💪😤➡️😌⚾", text: "Jackie promised he would NOT fight back with anger. Instead, he let his PLAYING do the talking. And wow — he was INCREDIBLE on the field!" },
      { scene: "👨🏾⚾🏆4️⃣2️⃣⭐🌟", text: "He won big awards and changed baseball forever. His number, 42, is so special that NO player on ANY team can ever wear it again!" },
    ],
    feeling: "People said mean things to Jackie and he didn't fight back. That must have been SO hard. How do you think he stayed so strong?",
    wouldYou: "Jackie showed that doing your best is the best answer to mean words. What's something YOU do really well that makes you proud?",
    quiz: { question: "What special number did Jackie wear that no baseball player can ever wear again?", answer: "42", reveal: "Number 42! Every single baseball team retired that number to honor Jackie! ⚾⭐" },
  },
  {
    day: 13, name: "Shirley Chisholm", years: "1924–2005", emoji: "🏛️", color: "#DB7093", bg: "#FDE8EF", category: "Leader",
    vocab: { word: "Leader", definition: "A leader is someone who helps others and shows them the way — like when you help a younger kid learn a new game!" },
    story: [
      { scene: "👧🏾💭🏛️❓", text: "Shirley grew up knowing the rules weren't the same for everyone. She thought, 'If the people making the rules don't look like me, maybe I should help make the rules!'" },
      { scene: "👩🏾📢✊🏛️🎉", text: "She became the FIRST Black woman ever elected to Congress — that's where the laws are made! People said she couldn't do it, but she showed them!" },
      { scene: "👩🏾🇺🇸🏛️📢💪", text: "Then she did something even BIGGER — she tried to become the President! She was the first Black woman to ever try. People all over the country cheered for her." },
      { scene: "👩🏾⭐👧🏾👧🏽👧🏻💫", text: "Shirley said 'If they don't give you a seat at the table, bring a folding chair!' She showed every girl that they can be leaders too." },
    ],
    feeling: "People told Shirley she couldn't be a leader. But she did it anyway! How do you feel when someone says 'you can't do that'?",
    wouldYou: "Shirley helped make rules for everyone. If YOU could make one rule to make things better, what would it be?",
    quiz: { question: "What was special about Shirley being in Congress?", answer: "First Black woman", reveal: "She was the FIRST Black woman elected to Congress! 🏛️ She opened the door for everyone!" },
  },
  {
    day: 14, name: "W.E.B. Du Bois", years: "1868–1963", emoji: "📚", color: "#7C6350", bg: "#F0E6DD", category: "Leader",
    vocab: { word: "Understanding", definition: "Understanding means really listening and trying to know how someone else feels — like when your friend is sad and you try to figure out why." },
    story: [
      { scene: "👦🏾📚📖💡✨", text: "W.E.B. loved learning more than almost anything! He read every book he could find and asked questions about everything. He wanted to understand the world." },
      { scene: "👨🏾🎓🏫📜⭐", text: "He worked SO hard that he became the FIRST Black person to earn the highest degree from a really famous school called Harvard. Everyone was impressed!" },
      { scene: "👨🏾📝📰💭🌍", text: "He wrote books and a magazine that helped people understand what it felt like to be Black in America. He wanted people to really SEE each other." },
      { scene: "👨🏾🤝👥🏛️✨", text: "He helped start the NAACP that protects people's rights. He spent his whole life teaching people to understand and respect each other." },
    ],
    feeling: "W.E.B. wanted people to really understand each other. Is there someone in your life who is different from you? What's something cool about them?",
    wouldYou: "W.E.B. loved asking questions. What's the BIGGEST question you want to know the answer to?",
    quiz: { question: "What did W.E.B. love to do more than almost anything?", answer: "Learning and reading", reveal: "LEARNING! He read everything and asked questions about everything — just like you! 📚" },
  },
  {
    day: 15, name: "Ella Baker", years: "1903–1986", emoji: "🤝", color: "#E07A5F", bg: "#FDE8E1", category: "Hero",
    vocab: { word: "Teamwork", definition: "Teamwork means working together with other people to do something none of you could do alone — like building a really tall block tower with your friends!" },
    story: [
      { scene: "👧🏾👂🧓🏾📖✨", text: "Ella's grandma told her stories about slavery and fighting for freedom. Those stories made Ella want to help people and make the world better." },
      { scene: "👩🏾🤝👥👥👥", text: "Ella had a special idea. She believed that REGULAR people — not just famous leaders — could change the world if they worked TOGETHER." },
      { scene: "👩🏾👨🏾👩🏾‍🦱🧑🏾👩🏽✊", text: "She helped young people become leaders! She taught college students how to organize and speak up, and they started a group that changed history." },
      { scene: "👩🏾🌟👥➡️🌍✨", text: "Ella worked behind the scenes her whole life, helping OTHER people shine. She showed that you don't need to be famous to make a big difference." },
    ],
    feeling: "Ella liked helping other people become leaders, not being the famous one herself. Do you think it's nice to help your friends be their best?",
    wouldYou: "Ella believed regular people can change things when they work together. Can you think of something that's easier when you do it with friends?",
    quiz: { question: "What did Ella believe regular people could do if they worked together?", answer: "Change the world", reveal: "CHANGE THE WORLD! Teamwork makes the dream work! 🤝✨" },
  },
  {
    day: 16, name: "John Lewis", years: "1940–2020", emoji: "🌉", color: "#457B9D", bg: "#DAE9F2", category: "Hero",
    vocab: { word: "Trouble", definition: "Sometimes 'good trouble' means standing up for what's right, even if grown-ups say you shouldn't. It's trouble that helps people!" },
    story: [
      { scene: "👦🏾🐔📢😄", text: "When John was a little boy on a farm, he used to practice giving speeches — to the CHICKENS! He'd stand in the barn and talk to them about fairness!" },
      { scene: "👨🏾📢👥🏛️✨", text: "He grew up and became the YOUNGEST speaker at a huge march where Dr. King gave his famous speech. John was only 23 and he spoke to 250,000 people!" },
      { scene: "👨🏾🌉😡🤕💪", text: "He marched across a bridge for the right to vote, and people hurt him badly. But the next day, he got up and marched AGAIN. Nothing could stop him." },
      { scene: "👨🏾🏛️⭐💬✊", text: "He became an important leader in Congress for 33 years! He always told young people: 'Get in good trouble. NECESSARY trouble.' He meant: stand up for what's right!" },
    ],
    feeling: "John got hurt but marched again the very next day. What do you think gave him the strength to keep going?",
    wouldYou: "John practiced speeches to chickens! Can you stand up right now and say 'I can make the world better!' in your biggest voice?",
    quiz: { question: "Who did little John practice his speeches to on the farm?", answer: "Chickens", reveal: "The CHICKENS! 🐔😄 He practiced until he could speak to the whole country!" },
  },
  {
    day: 17, name: "Madam C.J. Walker", years: "1867–1919", emoji: "💎", color: "#B08968", bg: "#F2E6D9", category: "Leader",
    vocab: { word: "Business", definition: "A business is when you make or sell something that people want — like if you made lemonade and sold it to your neighbors!" },
    story: [
      { scene: "👧🏾🏠💔😢", text: "Sarah — who later became Madam C.J. Walker — grew up very poor. Her parents had been enslaved, and life was really, really hard." },
      { scene: "👩🏾💡🧴✨", text: "But Sarah was smart and creative! She invented special hair products for Black women. She tried lots of different recipes until she got it just right." },
      { scene: "👩🏾🧴👩🏾‍💼👩🏾‍💼👩🏾‍💼💰", text: "Her products worked great, and she built a whole COMPANY! She gave jobs to thousands of Black women who became businesswomen too." },
      { scene: "👩🏾💰🏫🏥🤝⭐", text: "She became one of the first women millionaires in America! And she gave lots of her money to schools, hospitals, and groups helping Black people." },
    ],
    feeling: "Sarah started with nothing but worked really hard to build something amazing. What's something you've worked really hard on?",
    wouldYou: "If you started a business, what would you sell? What would you do with the money you earned?",
    quiz: { question: "What did Madam Walker give to thousands of Black women?", answer: "Jobs", reveal: "JOBS! She helped thousands of women succeed too! 💎" },
  },
  {
    day: 18, name: "Toni Morrison", years: "1931–2019", emoji: "📖", color: "#6D597A", bg: "#EBE4EF", category: "Artist",
    vocab: { word: "Story", definition: "A story is a way of sharing something that happened or something you imagined — like when you tell about your day or make up a tale about dragons!" },
    story: [
      { scene: "👧🏾📖👨🏾‍👩🏾‍👧🏾🌙✨", text: "Toni grew up in a family that LOVED stories. Her parents told her folktales and ghost stories, and she fell in love with the magic of words." },
      { scene: "👩🏾📝📖✨💭", text: "When she grew up, she started writing her own stories. Her books were about Black families, their joys, their struggles, and the beautiful ways they loved each other." },
      { scene: "👩🏾📖🌍👥😢😊💕", text: "Her stories were SO beautiful and SO true that people all around the world read them and felt something deep in their hearts." },
      { scene: "👩🏾🏆🌟📖✨", text: "She won the biggest prize a writer can get — the Nobel Prize! She showed the world that Black stories are important and need to be told." },
    ],
    feeling: "Toni's family told her stories at bedtime. What's YOUR favorite story that someone tells you?",
    wouldYou: "Toni wrote stories about families. Can you make up a tiny story about YOUR family right now? Even just one sentence!",
    quiz: { question: "What did Toni use to share beautiful truths with the world?", answer: "Stories and books", reveal: "STORIES! She wrote stories so beautiful they won the biggest prize in the world! 📖✨" },
  },
  {
    day: 19, name: "Dr. Charles Drew", years: "1904–1950", emoji: "🩸", color: "#E63946", bg: "#FDECEE", category: "Scientist",
    vocab: { word: "Helping", definition: "Helping means doing something good for someone who needs it — like when you share your snack with a friend." },
    story: [
      { scene: "👦🏾⚽🏆📚", text: "Charles was great at sports AND school! He won awards for football and also loved learning about science and how the body works." },
      { scene: "👨🏾‍⚕️🔬🩸💡", text: "He became a doctor and had a BIG idea. When people get hurt, they sometimes need extra blood. Charles figured out how to SAVE blood and keep it fresh in a 'blood bank!'" },
      { scene: "👨🏾‍⚕️🩸🏥💉✨🌍", text: "His blood bank idea saved SO MANY lives! During a big war, hurt soldiers could get the blood they needed because of Charles's invention." },
      { scene: "👨🏾‍⚕️🏥⭐👨🏾‍⚕️👩🏾‍⚕️", text: "He also helped train lots of other Black doctors. He saved lives AND helped others learn to save lives too!" },
    ],
    feeling: "Charles's invention saves people every single day. How does it feel to know that one person's idea can help SO many people?",
    wouldYou: "Charles liked sports AND science. What are two things that YOU love that are really different from each other?",
    quiz: { question: "What did Charles invent that saves people who are hurt?", answer: "Blood banks", reveal: "BLOOD BANKS! His idea saves lives every single day! 🩸⭐" },
  },
  {
    day: 20, name: "Bayard Rustin", years: "1912–1987", emoji: "📋", color: "#588157", bg: "#E2EDDF", category: "Hero",
    vocab: { word: "Organize", definition: "Organize means putting things in order and making a plan — like when you sort your toys into groups or plan a party!" },
    story: [
      { scene: "👦🏾🎵👵🏾💛", text: "Bayard was raised by his grandma, who taught him to always stand up for what's right. He loved singing and was really good at bringing people together." },
      { scene: "👨🏾📋📝🗺️💡", text: "He was AMAZING at planning. When Dr. King needed someone to organize a huge march, Bayard was the one who figured out every single detail." },
      { scene: "👨🏾📋🚌🍽️🎤👥👥👥", text: "He planned the March on Washington for 250,000 people! He organized the buses, the food, the speakers — EVERYTHING. And it went perfectly!" },
      { scene: "👨🏾✨👥✊💛", text: "Bayard fought for fairness for EVERYONE. Even though some people were mean to him, he never stopped helping others." },
    ],
    feeling: "Bayard did SO much work but most people didn't know his name. How would you feel if you did something amazing but nobody knew?",
    wouldYou: "Bayard was great at planning. If YOU planned a big party for your friends, what's the first thing you'd think about?",
    quiz: { question: "How many people came to the march that Bayard planned?", answer: "250,000", reveal: "TWO HUNDRED AND FIFTY THOUSAND! Bayard organized every detail! 📋🌟" },
  },
  {
    day: 21, name: "Maya Angelou", years: "1928–2014", emoji: "🕊️", color: "#BC6C25", bg: "#F5E6D3", category: "Artist",
    vocab: { word: "Voice", definition: "Your voice is how you share what you think and feel — by talking, singing, writing, or even drawing pictures!" },
    story: [
      { scene: "👧🏾🤐😢💔", text: "Something really sad happened to Maya when she was little, and she stopped talking for almost FIVE years. She didn't say a single word." },
      { scene: "👧🏾📚📖💛👵🏾", text: "During that quiet time, she read LOTS of books. A kind woman gave her poetry and taught her that words have power. Slowly, Maya found her voice again." },
      { scene: "👩🏾📝📖🌍😊😢💪", text: "She wrote a book about her life that helped millions of people. She showed that even when hard things happen, you can find your voice again." },
      { scene: "👩🏾🎤🏛️🌟🕊️", text: "She became so famous for her words that she read a poem at the President's special ceremony! Her voice was now heard by the whole world." },
    ],
    feeling: "Maya was quiet for five years. Then she found her voice and shared it with everyone. What do you think helped her start talking again?",
    wouldYou: "Can you tell me one thing that makes you happy and one thing that makes you sad? That's using YOUR voice!",
    quiz: { question: "What did Maya use to share her feelings with the whole world?", answer: "Words and poetry", reveal: "Her beautiful WORDS! She went from silence to speaking to the whole world! 🕊️✨" },
  },
  {
    day: 22, name: "Robert Smalls", years: "1839–1915", emoji: "⚓", color: "#264653", bg: "#D9E6EB", category: "Hero",
    vocab: { word: "Clever", definition: "Clever means being really smart about solving problems — like figuring out how to reach something on a high shelf!" },
    story: [
      { scene: "👦🏾⛓️🚢👀🧠", text: "Robert was enslaved and forced to work on a big ship. But he was SO smart — he watched everything the captain did and learned how to steer the ship himself." },
      { scene: "👨🏾🌙🚢👨🏾‍👩🏾‍👧🏾🤫", text: "One dark night, he came up with a WILD plan. He put on the captain's hat, snuck his family onto the ship, and started sailing toward freedom!" },
      { scene: "👨🏾🚢💨🏰🏰🏰😰✨", text: "He had to sail right past enemy forts! His heart was pounding. He gave the secret signals he'd memorized, and they let him through!" },
      { scene: "👨🏾🦸🏾‍♂️🇺🇸🏛️⭐", text: "He made it! He was free! Later he became a hero in the war and was elected to Congress FIVE times. What an incredible story!" },
    ],
    feeling: "Imagine sailing a big ship past enemy forts at night! Robert must have been SO scared but SO determined!",
    wouldYou: "Robert made a clever plan. Can you think of a time you had to be extra clever to figure something out?",
    quiz: { question: "What did Robert steer to escape to freedom?", answer: "A ship", reveal: "A big SHIP! He sailed right past the enemy forts! ⚓🌟" },
  },
  {
    day: 23, name: "Bessie Coleman", years: "1892–1926", emoji: "✈️", color: "#E9C46A", bg: "#FDF5E1", category: "Hero",
    vocab: { word: "Determination", definition: "Determination means not giving up, even when things are really hard — like trying to ride a bike again after you fall off!" },
    story: [
      { scene: "👧🏾👀☁️✈️💭", text: "Bessie looked up at the sky and dreamed of flying! But every flying school in America said NO — because she was a Black woman." },
      { scene: "👩🏾📚🇫🇷✈️💪", text: "NO WAY did she give up! She learned French! Then she traveled across the ocean to France, where a school said YES!" },
      { scene: "👩🏾‍✈️✈️🌤️😃🎉", text: "She got her pilot's license and became the FIRST Black woman AND first Native American woman to be a licensed pilot!" },
      { scene: "👩🏾‍✈️✈️🔄👥👏⭐", text: "She flew amazing airshows with loops and dives! Huge crowds watched her soar. She showed everyone that the sky belongs to ALL of us." },
    ],
    feeling: "Every school in America said no. But Bessie went to a WHOLE other country! How do you think she felt when she finally flew?",
    wouldYou: "If someone said you can't do something you REALLY want to do, what would you try?",
    quiz: { question: "Where did Bessie go to learn to fly when America said no?", answer: "France", reveal: "FRANCE! She crossed the whole ocean because NOTHING was stopping her! ✈️🌟" },
  },
  {
    day: 24, name: "James Baldwin", years: "1924–1987", emoji: "🔥", color: "#D4625B", bg: "#FFE5E3", category: "Artist",
    vocab: { word: "Honest", definition: "Honest means telling the truth about what you see and feel, even when it's hard — like saying 'that's not right' when something isn't fair." },
    story: [
      { scene: "👦🏾📚📝🏙️", text: "James grew up in Harlem. He started writing stories and essays when he was young, and his teachers could tell he was really special." },
      { scene: "👨🏾📝🌍😢✈️", text: "The unfairness in America made him sad. He moved to another country, but he kept writing about what was happening back home." },
      { scene: "👨🏾📖📝🔥💡", text: "His writing was like a BRIGHT LIGHT shining on things people didn't want to see. He wrote about racism so honestly people couldn't ignore it." },
      { scene: "👨🏾📚🌍💬⭐✨", text: "His books are still read today because the truth in them is still important. James showed that honest words can change how people think." },
    ],
    feeling: "James wrote about things that were hard to talk about. Why do you think it's important to be honest?",
    wouldYou: "Look around the room — can you describe exactly what you see? That's being an observer, just like James!",
    quiz: { question: "What did James use to shine a light on unfairness?", answer: "His writing", reveal: "His WRITING! His honest words made people open their eyes and think! 🔥📝" },
  },
  {
    day: 25, name: "Fannie Lou Hamer", years: "1917–1977", emoji: "🗳️", color: "#7B904B", bg: "#E8EDDB", category: "Hero",
    vocab: { word: "Vote", definition: "Voting means choosing who you want to be in charge — like when your class votes on what game to play!" },
    story: [
      { scene: "👩🏾🌾☀️💪", text: "Fannie Lou grew up picking cotton on a farm. She worked SO hard. She didn't even know she had the right to VOTE until she was 44 years old!" },
      { scene: "👩🏾📝🗳️❌😡🤕", text: "When she tried to sign up to vote, people hurt her. But Fannie Lou was tough — she wouldn't back down." },
      { scene: "👩🏾📢📺👥👥😮", text: "She went on TV and told the WHOLE country what was happening. People were shocked. Her powerful words changed minds!" },
      { scene: "👩🏾🗳️✊⭐👥🎉", text: "She spent her life making sure Black people could vote. She said she was 'sick and tired of being sick and tired!' — and she did something about it!" },
    ],
    feeling: "Fannie Lou didn't know she could vote until she was a grown-up. Then people hurt her for trying! What kept her fighting?",
    wouldYou: "If your family voted on dinner tonight, what would YOU vote for?",
    quiz: { question: "What did Fannie Lou fight to make sure Black people could do?", answer: "Vote", reveal: "VOTE! She fought so EVERYONE could have a say! 🗳️✊" },
  },
  {
    day: 26, name: "Dr. Daniel H. Williams", years: "1856–1931", emoji: "❤️", color: "#E07A5F", bg: "#FDE8E1", category: "Scientist",
    vocab: { word: "Heart", definition: "Your heart pumps blood all through your body — put your hand on your chest and feel it beating!" },
    story: [
      { scene: "👨🏾‍⚕️🏥❌😠", text: "Daniel wanted to help sick people, but many hospitals wouldn't let Black doctors work there. So he built his OWN hospital!" },
      { scene: "👨🏾‍⚕️🏥🤝👨🏾‍⚕️👩🏻‍⚕️👨🏽‍⚕️", text: "His hospital was special — doctors of ALL races worked together. It was one of the first hospitals like that in the whole country!" },
      { scene: "👨🏾‍⚕️😱❤️🔧✨", text: "One day, a man was badly hurt near his HEART. Nobody had ever fixed a heart! But Daniel was brave and skilled — he operated on it!" },
      { scene: "👨🏾‍⚕️❤️✅⭐🌟", text: "The man LIVED! Daniel did one of the first heart surgeries in HISTORY! He saved a life everyone said couldn't be saved!" },
    ],
    feeling: "Put your hand on your chest — feel your heart? Daniel was the first to fix one! What do you think the man felt when he woke up?",
    wouldYou: "Daniel built a hospital when others weren't fair. If you could build something to help people, what would it be?",
    quiz: { question: "What body part did Daniel operate on for the first time ever?", answer: "The heart", reveal: "The HEART! ❤️ He did something nobody had EVER done and saved a life!" },
  },
  {
    day: 27, name: "Octavia Butler", years: "1947–2006", emoji: "🌀", color: "#7209B7", bg: "#EFE0FA", category: "Artist",
    vocab: { word: "Imagine", definition: "Imagine means making pictures in your mind of things that haven't happened — like pretending you're a superhero or living on the moon!" },
    story: [
      { scene: "👧🏾📺🤔📝💭", text: "Octavia was a shy girl who watched movies and thought, 'I can write BETTER stories than these!' So she started writing!" },
      { scene: "👩🏾📝🚀👽🌍✨", text: "She wrote about the FUTURE — space, time travel, other worlds! And the heroes were Black women. That was brand new!" },
      { scene: "👩🏾📖😮🏆⭐", text: "Her books were SO creative that she won the 'genius' award! She was the first science fiction writer to get it!" },
      { scene: "👩🏾📚👧🏾👦🏾💫🌌", text: "Octavia showed every kid that YOU can imagine any future you want — and you can be the hero of that story!" },
    ],
    feeling: "Octavia was shy and quiet, but inside her mind were AMAZING stories! Do you have big ideas inside your head too?",
    wouldYou: "If you could write a story about the future, what would happen? Space ships? Robots? Magic animals?",
    quiz: { question: "What kind of stories did Octavia write — about the past or the future?", answer: "The future", reveal: "The FUTURE! 🌀🚀 She imagined amazing worlds with Black women heroes!" },
  },
  {
    day: 28, name: "Barack Obama", years: "Born 1961", emoji: "🇺🇸", color: "#1D3557", bg: "#DAE3EF", category: "Leader",
    vocab: { word: "Possible", definition: "Possible means something CAN happen, even if it hasn't happened yet — like how you can learn to do things you can't do today!" },
    story: [
      { scene: "👦🏾🌴📚🌍💭", text: "Barack grew up in Hawaii and loved reading. He was curious about the world and wondered how he could help make things better." },
      { scene: "👨🏾📚🤝👥🏙️", text: "He moved to Chicago and helped neighborhoods get better jobs, schools, and parks. He listened to people and worked hard to help." },
      { scene: "👨🏾📢🇺🇸👥👥👥🎉", text: "Then he did something NOBODY thought was possible — he ran for President and WON! He became the FIRST Black President ever!" },
      { scene: "👨🏾🏛️🌍✨⭐👧🏾👦🏾", text: "He showed every kid that YES, you CAN grow up to be President. When people say 'Yes We Can!' — that started with him!" },
    ],
    feeling: "On the night Barack won, people all over the world cried happy tears. Why do you think it meant so much?",
    wouldYou: "Barack said 'Yes We Can!' What's something hard that you want to say 'Yes I can!' about?",
    quiz: { question: "What was special about Barack becoming President?", answer: "First Black President", reveal: "He was the FIRST Black President! 🇺🇸⭐ He showed the world what's POSSIBLE!" },
  },
];

// ─── Confetti ───
function Confetti() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 200, overflow: "hidden" }}>
      {Array.from({ length: 50 }, (_, i) => (
        <div key={i} style={{
          position: "absolute", left: `${3 + Math.random() * 94}%`, top: "-4%",
          width: 6 + Math.random() * 10, height: 6 + Math.random() * 10,
          borderRadius: Math.random() > 0.5 ? "50%" : "2px",
          background: ["#FFD700","#FF6B6B","#4ECDC4","#A78BFA","#FB923C","#34D399","#F472B6"][i % 7],
          animation: `confetti-fall ${1.2 + Math.random() * 1.5}s ease-in forwards`,
          animationDelay: `${Math.random() * 0.5}s`,
        }} />
      ))}
    </div>
  );
}

// ─── Sparkles ───
function Sparkles({ color }) {
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 50 }}>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{
          position: "absolute", width: 4 + Math.random() * 5, height: 4 + Math.random() * 5,
          borderRadius: "50%", top: "50%", left: "50%",
          background: i % 2 === 0 ? color : "#FFD700",
          animation: `sparkle-fly 0.5s ease-out forwards`,
          "--angle": `${(i / 8) * 360}deg`, "--dist": `${30 + Math.random() * 20}px`, opacity: 0,
        }} />
      ))}
    </div>
  );
}

// ─── Welcome screen ───
function WelcomeScreen({ onStart }) {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(170deg, #FFF8ED 0%, #FFEFD5 40%, #FFF3E0 100%)",
      padding: 20,
    }}>
      <div style={{
        maxWidth: 360, textAlign: "center",
        animation: "fade-up 0.6s ease",
      }}>
        <div style={{ fontSize: 64, marginBottom: 12 }}>📖✨</div>
        <h1 style={{
          fontFamily: "'Baloo 2',cursive", fontSize: 30, fontWeight: 800,
          color: "#2D2420", margin: "0 0 6px", lineHeight: 1.15,
        }}>
          28 Days of<br />
          <span style={{
            background: "linear-gradient(90deg,#E8A838,#D4625B,#8B5DAF,#5B8C5A)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>Amazing People!</span>
        </h1>
        <p style={{
          fontFamily: "'Baloo 2',cursive", fontSize: 11, color: "#C4956A",
          letterSpacing: 2, textTransform: "uppercase", marginBottom: 20,
        }}>Black History Month 2026</p>

        <div style={{
          background: "rgba(255,255,255,0.7)", borderRadius: 20,
          padding: "18px 20px", marginBottom: 24, textAlign: "left",
          border: "1.5px solid rgba(232,168,56,0.2)",
        }}>
          <p style={{ fontFamily: "'Baloo 2',cursive", fontSize: 15, color: "#3D3330", lineHeight: 1.6, margin: "0 0 10px" }}>
            Every day in February, explore a new hero from Black history with your child!
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              ["🔊", "Stories read out loud — just tap and listen together"],
              ["💭", "Questions to talk about feelings and ideas"],
              ["📝", "A new vocabulary word every day"],
              ["⭐", "Collect all 28 stickers!"],
            ].map(([icon, text], i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <span style={{ fontSize: 16, lineHeight: 1.3 }}>{icon}</span>
                <span style={{ fontFamily: "'Baloo 2',cursive", fontSize: 13, color: "#5B4A3F", lineHeight: 1.4 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <button onClick={async () => { await initAudio(); sounds.celebrate(); onStart(); }} style={{
          padding: "16px 40px", borderRadius: 22,
          background: "linear-gradient(135deg, #E8A838, #D4625B)",
          border: "none", cursor: "pointer",
          fontFamily: "'Baloo 2',cursive", fontSize: 20, fontWeight: 800,
          color: "white", boxShadow: "0 6px 24px rgba(232,168,56,0.35)",
          animation: "pulse-glow 2.5s ease-in-out infinite",
        }}>
          Let's Go! 🚀
        </button>
      </div>
    </div>
  );
}

// ─── Certificate ───
function Certificate({ onBack }) {
  useEffect(() => { sounds.complete(); }, []);
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(170deg, #FFF8ED 0%, #FFEFD5 40%, #FFF3E0 100%)",
      padding: 20,
    }}>
      <Confetti />
      <div style={{
        maxWidth: 380, width: "100%", textAlign: "center",
        background: "white", borderRadius: 28,
        padding: "32px 24px", position: "relative",
        border: "4px solid #E8A838",
        boxShadow: "0 8px 40px rgba(232,168,56,0.2), inset 0 0 0 2px #E8A83822",
        animation: "modal-pop 0.5s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        {/* Gold corners */}
        {["tl","tr","bl","br"].map(p => (
          <div key={p} style={{
            position: "absolute", width: 20, height: 20, opacity: 0.5,
            ...(p === "tl" && { top: 8, left: 8, borderTop: "3px solid #E8A838", borderLeft: "3px solid #E8A838" }),
            ...(p === "tr" && { top: 8, right: 8, borderTop: "3px solid #E8A838", borderRight: "3px solid #E8A838" }),
            ...(p === "bl" && { bottom: 8, left: 8, borderBottom: "3px solid #E8A838", borderLeft: "3px solid #E8A838" }),
            ...(p === "br" && { bottom: 8, right: 8, borderBottom: "3px solid #E8A838", borderRight: "3px solid #E8A838" }),
          }} />
        ))}

        <div style={{ fontSize: 56, marginBottom: 8 }}>🏆</div>
        <div style={{
          fontFamily: "'Baloo 2',cursive", fontSize: 11, color: "#E8A838",
          letterSpacing: 3, textTransform: "uppercase", marginBottom: 4,
        }}>Certificate of Completion</div>
        <h2 style={{
          fontFamily: "'Baloo 2',cursive", fontSize: 24, fontWeight: 800,
          color: "#2D2420", margin: "0 0 8px", lineHeight: 1.2,
        }}>Amazing Job! 🌟</h2>
        <p style={{
          fontFamily: "'Baloo 2',cursive", fontSize: 16, color: "#5B4A3F",
          lineHeight: 1.5, margin: "0 0 16px",
        }}>
          You learned about all<br />
          <span style={{ fontSize: 28, fontWeight: 800, color: "#E8A838" }}>28</span><br />
          amazing people from Black history!
        </p>

        <div style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 4,
          marginBottom: 20, padding: "0 8px",
        }}>
          {people.map(p => (
            <span key={p.day} style={{ fontSize: 18 }}>{p.emoji}</span>
          ))}
        </div>

        <div style={{
          background: "#FFF8ED", borderRadius: 16, padding: "12px 16px",
          marginBottom: 20, border: "1.5px dashed #E8A83844",
        }}>
          <p style={{
            fontFamily: "'Baloo 2',cursive", fontSize: 14, color: "#5B4A3F",
            lineHeight: 1.5, margin: 0,
          }}>
            You learned words like <strong>Freedom</strong>, <strong>Courage</strong>, <strong>Justice</strong>, and <strong>Peace</strong>. You talked about feelings and big ideas. You're a real history explorer! ✨
          </p>
        </div>

        <div style={{
          fontFamily: "'Baloo 2',cursive", fontSize: 11, color: "#C4956A",
          marginBottom: 16, letterSpacing: 1,
        }}>Black History Month · February 2026</div>

        <button onClick={onBack} style={{
          padding: "12px 28px", borderRadius: 18,
          background: "linear-gradient(135deg, #E8A838, #D4625B)",
          border: "none", cursor: "pointer",
          fontFamily: "'Baloo 2',cursive", fontSize: 15, fontWeight: 700,
          color: "white",
        }}>Back to My Stickers</button>
      </div>
    </div>
  );
}

// ─── Day card ───
function DayCard({ person, collected, onTap, delay }) {
  const [spark, setSpark] = useState(false);
  return (
    <button onClick={() => { initAudio(); sounds.pop(); setSpark(true); setTimeout(() => setSpark(false), 600); onTap(person.day); }} style={{
      position: "relative", background: person.bg,
      border: collected ? `3px solid ${person.color}` : "3px solid transparent",
      borderRadius: 20, padding: "8px 4px 6px", cursor: "pointer",
      display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
      minHeight: 72, transition: "transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s",
      boxShadow: collected ? `0 3px 12px ${person.color}22` : "0 2px 8px rgba(0,0,0,0.04)",
      animation: `pop-in 0.4s cubic-bezier(0.34,1.56,0.64,1) ${delay}s both`,
      outline: "none", WebkitTapHighlightColor: "transparent",
    }}>
      {spark && <Sparkles color={person.color} />}
      <span style={{ fontSize: 26, lineHeight: 1 }}>{person.emoji}</span>
      <span style={{ fontFamily: "'Baloo 2',cursive", fontSize: 9, fontWeight: 700, color: person.color, lineHeight: 1.1, textAlign: "center" }}>
        {person.name.split(" ").pop()}
      </span>
      <span style={{ fontFamily: "'Baloo 2',cursive", fontSize: 8, color: "#9B8E82" }}>Day {person.day}</span>
      {collected && (
        <div style={{
          position: "absolute", top: -4, right: -4, width: 18, height: 18, borderRadius: "50%",
          background: person.color, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 10, color: "white", boxShadow: `0 1px 4px ${person.color}66`,
        }}>⭐</div>
      )}
    </button>
  );
}

// ─── Sticker bar ───
function StickerBar({ n, total, onCert }) {
  const done = n === total;
  return (
    <div style={{
      background: "rgba(255,255,255,0.85)", backdropFilter: "blur(10px)",
      borderRadius: 18, padding: "8px 14px", margin: "0 auto 10px", maxWidth: 380,
      boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <span style={{ fontFamily: "'Baloo 2',cursive", fontSize: 13, fontWeight: 700, color: "#5B4A3F" }}>⭐ My Stickers</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontFamily: "'Baloo 2',cursive", fontSize: 12, color: "#9B8E82" }}>{n}/{total}</span>
          {done && (
            <button onClick={onCert} style={{
              padding: "3px 10px", borderRadius: 10, border: "none",
              background: "linear-gradient(135deg, #E8A838, #D4625B)",
              fontFamily: "'Baloo 2',cursive", fontSize: 10, fontWeight: 700,
              color: "white", cursor: "pointer", animation: "pulse-glow 2s ease-in-out infinite",
            }}>🏆 Certificate!</button>
          )}
        </div>
      </div>
      <div style={{ height: 8, borderRadius: 6, background: "#F0E6D9", overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 6,
          background: done ? "linear-gradient(90deg,#FFD700,#4ECDC4,#A78BFA,#FFD700)" : "linear-gradient(90deg,#FFD700,#FF8C42,#E8A838)",
          width: `${Math.round((n / total) * 100)}%`,
          transition: "width 0.6s cubic-bezier(0.34,1.56,0.64,1)",
          backgroundSize: done ? "200% 100%" : "100%",
          animation: done ? "shimmer 2s linear infinite" : "none",
        }} />
      </div>
    </div>
  );
}

// ─── Story view ───
function StoryView({ person, onClose, onCollect, isCollected }) {
  const [step, setStep] = useState(0);
  const [quizRevealed, setQuizRevealed] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const totalSteps = 8;
  const scrollRef = useRef(null);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; }, [step]);

  useEffect(() => {
    if (step < 4) speak(person.story[step].text);
    else if (step === 4) speak(person.feeling);
    else if (step === 5) speak(person.wouldYou);
    else if (step === 6) speak(`Today's word is ${person.vocab.word}. ${person.vocab.definition}`);
    else if (step === 7 && !quizRevealed) speak(person.quiz.question);
    return () => { if (window.speechSynthesis) window.speechSynthesis.cancel(); };
  }, [step, person, quizRevealed]);

  const next = () => { if (step < totalSteps - 1) { sounds.chime(); setStep(s => s + 1); } };
  const prev = () => { if (step > 0) { sounds.pop(); setStep(s => s - 1); setQuizRevealed(false); } };
  const reveal = () => {
    setQuizRevealed(true);
    sounds.celebrate();
    speak(person.quiz.reveal);
    if (!isCollected) { setConfetti(true); onCollect(person.day); setTimeout(() => setConfetti(false), 2000); }
  };

  const labels = ["Story", "Story", "Story", "Story", "How Did They Feel?", "What Would You Do?", "New Word!", "Quiz Time!"];

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 12, animation: "fade-in 0.3s ease" }}>
      {confetti && <Confetti />}
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)", backdropFilter: "blur(4px)" }} />
      <div style={{
        position: "relative", zIndex: 105, background: person.bg, borderRadius: 28, maxWidth: 400, width: "100%",
        boxShadow: `0 16px 48px rgba(0,0,0,0.15), 0 0 0 4px ${person.color}33`,
        animation: "modal-pop 0.4s cubic-bezier(0.34,1.56,0.64,1)",
        display: "flex", flexDirection: "column", maxHeight: "92vh", overflow: "hidden",
      }}>
        {/* Header */}
        <div style={{ padding: "14px 16px 10px", borderBottom: `1px solid ${person.color}15`, display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <div style={{ width: 42, height: 42, borderRadius: "50%", background: `linear-gradient(135deg,white,${person.bg})`, border: `2px solid ${person.color}44`, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>{person.emoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 10, color: person.color, letterSpacing: 1, textTransform: "uppercase", opacity: 0.7 }}>Day {person.day}</div>
            <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 18, fontWeight: 800, color: "#2D2420", lineHeight: 1.1 }}>{person.name}</div>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,0.7)", border: "none", cursor: "pointer", fontSize: 16, color: "#9B8E82", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
        </div>

        {/* Progress */}
        <div style={{ height: 4, background: `${person.color}15`, flexShrink: 0 }}>
          <div style={{ height: "100%", background: person.color, borderRadius: 2, width: `${((step + 1) / totalSteps) * 100}%`, transition: "width 0.4s ease" }} />
        </div>

        {/* Label */}
        <div style={{ padding: "8px 16px 4px", fontFamily: "'Baloo 2',cursive", fontSize: 12, color: person.color, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", flexShrink: 0 }}>{labels[step]}</div>

        {/* Content */}
        <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: "4px 18px 14px", scrollbarWidth: "thin", scrollbarColor: `${person.color}33 transparent` }}>
          <div key={step} style={{ animation: "fade-up 0.35s ease" }}>
            {step < 4 && (
              <>
                <div style={{ fontSize: 40, textAlign: "center", lineHeight: 1.4, margin: "8px 0 14px", letterSpacing: 4 }}>{person.story[step].scene}</div>
                <p style={{ fontFamily: "'Baloo 2',cursive", fontSize: 17, color: "#3D3330", lineHeight: 1.65, textAlign: "center", margin: 0 }}>{person.story[step].text}</p>
              </>
            )}
            {step === 4 && (
              <div style={{ background: "rgba(255,255,255,0.6)", borderRadius: 18, padding: "18px 16px", border: `2px solid ${person.color}22` }}>
                <div style={{ fontSize: 36, textAlign: "center", marginBottom: 10 }}>💭🤔</div>
                <p style={{ fontFamily: "'Baloo 2',cursive", fontSize: 17, color: "#3D3330", lineHeight: 1.65, textAlign: "center", margin: 0 }}>{person.feeling}</p>
              </div>
            )}
            {step === 5 && (
              <div style={{ background: "rgba(255,255,255,0.6)", borderRadius: 18, padding: "18px 16px", border: `2px dashed ${person.color}33` }}>
                <div style={{ fontSize: 36, textAlign: "center", marginBottom: 10 }}>🌟🫵</div>
                <p style={{ fontFamily: "'Baloo 2',cursive", fontSize: 17, color: "#3D3330", lineHeight: 1.65, textAlign: "center", margin: 0 }}>{person.wouldYou}</p>
              </div>
            )}
            {step === 6 && (
              <div style={{ background: "rgba(255,255,255,0.7)", borderRadius: 18, padding: "18px 16px", border: `2px solid ${person.color}22`, textAlign: "center" }}>
                <div style={{ fontSize: 30, marginBottom: 6 }}>📝</div>
                <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 28, fontWeight: 800, color: person.color, marginBottom: 8 }}>{person.vocab.word}</div>
                <p style={{ fontFamily: "'Baloo 2',cursive", fontSize: 16, color: "#3D3330", lineHeight: 1.6, margin: 0 }}>{person.vocab.definition}</p>
                <button onClick={() => { sounds.pop(); speak(`${person.vocab.word}. ${person.vocab.definition}`); }} style={{
                  marginTop: 14, padding: "8px 20px", borderRadius: 14, background: "white", border: `2px solid ${person.color}44`,
                  cursor: "pointer", fontFamily: "'Baloo 2',cursive", fontSize: 14, fontWeight: 700, color: person.color,
                }}>🔊 Hear It Again</button>
              </div>
            )}
            {step === 7 && (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>🧠❓</div>
                <p style={{ fontFamily: "'Baloo 2',cursive", fontSize: 18, fontWeight: 700, color: "#3D3330", lineHeight: 1.5, marginBottom: 16 }}>{person.quiz.question}</p>
                {!quizRevealed ? (
                  <button onClick={reveal} style={{
                    padding: "14px 28px", borderRadius: 18, background: `linear-gradient(135deg, ${person.color}, ${person.color}CC)`,
                    border: "none", cursor: "pointer", fontFamily: "'Baloo 2',cursive", fontSize: 18, fontWeight: 800, color: "white",
                    boxShadow: `0 4px 16px ${person.color}44`, animation: "pulse-glow 2s ease-in-out infinite",
                  }}>✨ Tap for the Answer! ✨</button>
                ) : (
                  <div style={{ background: "rgba(255,255,255,0.7)", borderRadius: 18, padding: "16px", border: `2px solid ${person.color}33`, animation: "pop-in 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}>
                    <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 24, fontWeight: 800, color: person.color, marginBottom: 6 }}>{person.quiz.answer}</div>
                    <p style={{ fontFamily: "'Baloo 2',cursive", fontSize: 16, color: "#3D3330", lineHeight: 1.5, margin: "0 0 8px" }}>{person.quiz.reveal}</p>
                    <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 14, color: person.color, fontWeight: 700 }}>⭐ Sticker collected!</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Nav */}
        <div style={{ padding: "10px 16px 14px", borderTop: `1px solid ${person.color}10`, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
          <button onClick={prev} disabled={step === 0} style={{
            padding: "8px 16px", borderRadius: 14, fontFamily: "'Baloo 2',cursive", fontSize: 14, fontWeight: 700,
            cursor: step === 0 ? "default" : "pointer", background: step === 0 ? "#E8E0D6" : "white",
            color: step === 0 ? "#C4B5A5" : person.color, border: `2px solid ${step === 0 ? "#E8E0D6" : person.color + "44"}`,
          }}>← Back</button>
          <div style={{ display: "flex", gap: 3 }}>
            {Array.from({ length: totalSteps }, (_, i) => (
              <div key={i} style={{ width: i === step ? 14 : 5, height: 5, borderRadius: 3, background: i === step ? person.color : `${person.color}33`, transition: "all 0.3s" }} />
            ))}
          </div>
          {step < totalSteps - 1 ? (
            <button onClick={next} style={{
              padding: "8px 16px", borderRadius: 14, fontFamily: "'Baloo 2',cursive", fontSize: 14, fontWeight: 700,
              cursor: "pointer", background: `linear-gradient(135deg, ${person.color}, ${person.color}CC)`,
              color: "white", border: "none", boxShadow: `0 2px 8px ${person.color}33`,
            }}>Next →</button>
          ) : (
            <button onClick={onClose} style={{
              padding: "8px 16px", borderRadius: 14, fontFamily: "'Baloo 2',cursive", fontSize: 14, fontWeight: 700,
              cursor: "pointer", background: `linear-gradient(135deg, ${person.color}, ${person.color}CC)`,
              color: "white", border: "none",
            }}>Done! ✨</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main app ───
export default function BlackHistoryBook() {
  const [screen, setScreen] = useState("welcome");
  const [collected, setCollected] = useState(new Set());
  const [openDay, setOpenDay] = useState(null);

  const handleCollect = useCallback((day) => {
    setCollected(prev => { const n = new Set(prev); n.add(day); return n; });
  }, []);

  if (screen === "welcome") return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        @keyframes fade-up { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse-glow { 0%,100% { box-shadow: 0 4px 16px rgba(0,0,0,0.15); transform:scale(1); } 50% { box-shadow: 0 6px 24px rgba(0,0,0,0.25); transform:scale(1.03); } }
      `}</style>
      <WelcomeScreen onStart={() => setScreen("main")} />
    </>
  );

  if (screen === "certificate") return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes modal-pop { from { opacity:0; transform:scale(0.7) translateY(30px); } to { opacity:1; transform:scale(1) translateY(0); } }
        @keyframes confetti-fall { 0% { transform:translateY(0) rotate(0deg); opacity:1; } 100% { transform:translateY(95vh) rotate(720deg); opacity:0; } }
      `}</style>
      <Certificate onBack={() => setScreen("main")} />
    </>
  );

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(170deg, #FFF8ED 0%, #FFEFD5 30%, #FFF3E0 60%, #FFF8ED 100%)",
      padding: "16px 10px 28px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        @keyframes pop-in { from { opacity:0; transform:scale(0.5) translateY(20px); } to { opacity:1; transform:scale(1) translateY(0); } }
        @keyframes fade-in { from { opacity:0; } to { opacity:1; } }
        @keyframes fade-up { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes modal-pop { from { opacity:0; transform:scale(0.7) translateY(30px); } to { opacity:1; transform:scale(1) translateY(0); } }
        @keyframes confetti-fall { 0% { transform:translateY(0) rotate(0deg); opacity:1; } 100% { transform:translateY(95vh) rotate(720deg); opacity:0; } }
        @keyframes sparkle-fly { 0% { opacity:1; transform:translate(-50%,-50%) rotate(var(--angle)) translateX(0); } 100% { opacity:0; transform:translate(-50%,-50%) rotate(var(--angle)) translateX(var(--dist)); } }
        @keyframes pulse-glow { 0%,100% { box-shadow: 0 4px 16px rgba(0,0,0,0.15); transform:scale(1); } 50% { box-shadow: 0 6px 24px rgba(0,0,0,0.25); transform:scale(1.03); } }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        button:active { transform: scale(1.08) !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 2px; }
      `}</style>

      <div style={{ textAlign: "center", marginBottom: 10, animation: "pop-in 0.5s cubic-bezier(0.34,1.56,0.64,1)" }}>
        <div style={{ fontFamily: "'Baloo 2',cursive", fontSize: 11, color: "#C4956A", letterSpacing: 2, textTransform: "uppercase", fontWeight: 600 }}>Black History Month 2026</div>
        <h1 style={{ fontFamily: "'Baloo 2',cursive", fontSize: 26, fontWeight: 800, color: "#2D2420", margin: "2px 0", lineHeight: 1.15 }}>
          28 Days of <span style={{ background: "linear-gradient(90deg,#E8A838,#D4625B,#8B5DAF,#5B8C5A)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Amazing People! ✨</span>
        </h1>
      </div>

      <StickerBar n={collected.size} total={28} onCert={() => setScreen("certificate")} />

      <div style={{ maxWidth: 400, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, padding: "0 2px" }}>
        {people.map((p, i) => (
          <DayCard key={p.day} person={p} collected={collected.has(p.day)} onTap={() => setOpenDay(p.day)} delay={i * 0.025} />
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
        {Object.entries(catColors).map(([cat, color]) => (
          <div key={cat} style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "'Baloo 2',cursive", fontSize: 11, color: "#9B8E82" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />{cat}
          </div>
        ))}
      </div>

      {openDay && (
        <StoryView key={openDay} person={people[openDay - 1]} onClose={() => setOpenDay(null)} onCollect={handleCollect} isCollected={collected.has(openDay)} />
      )}
    </div>
  );
}
