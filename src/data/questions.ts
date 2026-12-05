export type TopicId = 'reasoning' | 'gk' | 'quant' | 'english';

export type Question = {
  id: string;
  topic: TopicId;
  q: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain: string;
};

export const TOPICS: { id: TopicId; name: string; short: string; color: string; soft: string }[] = [
  { id: 'reasoning', name: 'Reasoning', short: 'RSN', color: '#3B4A2A', soft: '#E5E9D7' },
  { id: 'gk', name: 'General Awareness', short: 'GA', color: '#1E3560', soft: '#DDE3EF' },
  { id: 'quant', name: 'Quantitative Aptitude', short: 'QA', color: '#8A5A12', soft: '#F6EDD3' },
  { id: 'english', name: 'English Language', short: 'ENG', color: '#B3362B', soft: '#F6E0DC' },
];

export const topicById = (id: TopicId) => TOPICS.find((t) => t.id === id)!;

type Raw = [string, [string, string, string, string], 0 | 1 | 2 | 3, string];

const reasoning: Raw[] = [
  ['If TIGER is coded as UJHFS, how is HORSE coded?', ['IPSTF', 'IPTSF', 'GNQRD', 'IQSTF'], 0, 'Each letter moves one place forward: H→I, O→P, R→S, S→T, E→F.'],
  ['Find the next number: 2, 6, 12, 20, 30, ?', ['40', '42', '44', '36'], 1, 'The terms are n(n+1): 6 × 7 = 42.'],
  ['Which one is the odd one out?', ['Square', 'Rectangle', 'Triangle', 'Rhombus'], 2, 'The others are quadrilaterals; a triangle has three sides.'],
  ['A is the brother of B. B is the sister of C. C is the father of D. How is A related to D?', ['Father', 'Uncle', 'Brother', 'Cousin'], 1, 'A is a brother of C, and C is D’s father, so A is D’s uncle.'],
  ['Find the next number: 3, 9, 27, 81, ?', ['162', '243', '216', '324'], 1, 'Each term is multiplied by 3: 81 × 3 = 243.'],
  ['If CAT = 24 (C=3, A=1, T=20), what is DOG?', ['24', '26', '27', '25'], 1, 'D=4, O=15, G=7; 4 + 15 + 7 = 26.'],
  ['You face North, turn right, turn right again, then turn left. Which way do you face?', ['North', 'South', 'East', 'West'], 2, 'North → East → South → (left) East.'],
  ['Doctor : Hospital :: Teacher : ?', ['Student', 'School', 'Book', 'Class test'], 1, 'A doctor works in a hospital; a teacher works in a school.'],
  ['Find the next letter: A, C, F, J, O, ?', ['T', 'U', 'V', 'S'], 1, 'Gaps grow by one: +2, +3, +4, +5, +6. O (15) + 6 = U (21).'],
  ['Which number is the odd one out?', ['121', '144', '169', '190'], 3, '121, 144 and 169 are perfect squares; 190 is not.'],
  ['What is the angle between the hands of a clock at 3:00?', ['60°', '90°', '120°', '180°'], 1, 'Each hour mark is 30°; three marks apart gives 90°.'],
  ['Find the next number: 5, 11, 23, 47, ?', ['94', '95', '96', '99'], 1, 'Each term is doubled plus one: 47 × 2 + 1 = 95.'],
  ['Ravi is 7th from the left and 12th from the right in a row. How many are in the row?', ['18', '19', '20', '17'], 0, '7 + 12 − 1 = 18 (Ravi is counted twice).'],
  ['If MONDAY is coded as NPOEBZ, how is FRIDAY coded?', ['GSJEBZ', 'GSJEAZ', 'GRJEBZ', 'HSJEBZ'], 0, 'Each letter moves one place forward.'],
  ['If today is Monday, what day will it be 61 days from now?', ['Friday', 'Saturday', 'Sunday', 'Thursday'], 1, '61 = 8 weeks + 5 days. Monday + 5 = Saturday.'],
  ['All soldiers are disciplined. Some disciplined people are athletes. Are some soldiers athletes?', ['Definitely yes', 'Definitely no', 'Cannot be determined', 'Only in wartime'], 2, 'The athletes may or may not overlap with soldiers, so it cannot be determined.'],
  ['Neha says of a man: “His mother is the only daughter of my mother.” Who is he to Neha?', ['Brother', 'Nephew', 'Son', 'Cousin'], 2, 'The only daughter of Neha’s mother is Neha herself, so he is her son.'],
  ['Find the next number: 1, 4, 9, 16, 25, ?', ['30', '34', '36', '49'], 2, 'Perfect squares: 6² = 36.'],
  ['Which one is the odd one out?', ['Rifle', 'Pistol', 'Carbine', 'Helmet'], 3, 'The others are firearms; a helmet is protective gear.'],
  ['A walks 5 km North, 3 km East, then 5 km South. How far is A from the start?', ['3 km', '5 km', '8 km', '13 km'], 0, 'The North and South legs cancel, leaving 3 km East.'],
];

const gk: Raw[] = [
  ['What does CRPF stand for?', ['Central Reserve Police Force', 'Central Regional Police Force', 'Civil Reserve Protection Force', 'Central Rapid Police Force'], 0, 'CRPF is the Central Reserve Police Force, India’s largest CAPF.'],
  ['Which force guards India’s borders with Pakistan and Bangladesh?', ['ITBP', 'SSB', 'BSF', 'CISF'], 2, 'The Border Security Force guards the Pakistan and Bangladesh borders.'],
  ['ITBP mainly guards India’s border with which country?', ['Nepal', 'China', 'Myanmar', 'Bhutan'], 1, 'The Indo-Tibetan Border Police guards the border with China.'],
  ['Sashastra Seema Bal (SSB) guards India’s borders with:', ['Nepal and Bhutan', 'China and Nepal', 'Bangladesh and Myanmar', 'Pakistan and China'], 0, 'SSB is the border-guarding force for Nepal and Bhutan.'],
  ['Which force provides security at most Indian airports?', ['NSG', 'CISF', 'BSF', 'RPF'], 1, 'The Central Industrial Security Force secures airports and public-sector units.'],
  ['Which is the oldest paramilitary force in India?', ['Assam Rifles', 'CRPF', 'BSF', 'ITBP'], 0, 'Assam Rifles was raised in 1835 as the Cachar Levy.'],
  ['Article 21 of the Constitution protects:', ['Freedom of speech', 'Life and personal liberty', 'Right to equality', 'Right to property'], 1, 'Article 21: no person shall be deprived of life or personal liberty except by procedure established by law.'],
  ['The Constitution of India came into force on:', ['15 August 1947', '26 November 1949', '26 January 1950', '2 October 1950'], 2, 'It was adopted on 26 November 1949 and came into force on 26 January 1950.'],
  ['Who is the Supreme Commander of India’s Armed Forces?', ['Prime Minister', 'Defence Minister', 'Chief of Defence Staff', 'President'], 3, 'The President is the Supreme Commander.'],
  ['Which is India’s largest state by area?', ['Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Uttar Pradesh'], 2, 'Rajasthan is the largest, at about 3.42 lakh km².'],
  ['India’s highest peacetime gallantry award is the:', ['Kirti Chakra', 'Ashoka Chakra', 'Shaurya Chakra', 'Vir Chakra'], 1, 'The Ashoka Chakra is the peacetime equivalent of the Param Vir Chakra.'],
  ['India’s highest wartime gallantry award is the:', ['Param Vir Chakra', 'Maha Vir Chakra', 'Ashoka Chakra', 'Sena Medal'], 0, 'The Param Vir Chakra is the highest wartime gallantry award.'],
  ['Fundamental Duties were added by which Constitutional Amendment?', ['24th', '42nd', '44th', '73rd'], 1, 'The 42nd Amendment (1976) added Article 51A.'],
  ['Police Commemoration Day is observed on:', ['21 October', '15 January', '8 October', '1 December'], 0, 'It honours the CRPF men who fell at Hot Springs, Ladakh, on 21 October 1959.'],
  ['Who gave the slogan “Jai Jawan Jai Kisan”?', ['Jawaharlal Nehru', 'Lal Bahadur Shastri', 'Indira Gandhi', 'Atal Bihari Vajpayee'], 1, 'Lal Bahadur Shastri, during the 1965 war.'],
  ['What is the capital of Arunachal Pradesh?', ['Dispur', 'Itanagar', 'Aizawl', 'Kohima'], 1, 'Itanagar is the capital of Arunachal Pradesh.'],
  ['CRPF was first raised in 1939 under what name?', ['Crown Representative’s Police', 'Imperial Police Reserve', 'Royal Indian Constabulary', 'Central Police Corps'], 0, 'It became the CRPF by an Act of Parliament in 1949.'],
  ['Which gas makes up most of Earth’s atmosphere?', ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'], 2, 'Nitrogen is about 78% of the atmosphere.'],
  ['A lack of which vitamin causes scurvy?', ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'], 2, 'Scurvy is caused by a lack of vitamin C.'],
  ['Who appoints the Chief Election Commissioner of India?', ['Prime Minister', 'President', 'Chief Justice', 'Parliament'], 1, 'The President appoints the CEC.'],
];

const quant: Raw[] = [
  ['What is 15% of 240?', ['32', '36', '38', '42'], 1, '240 × 0.15 = 36.'],
  ['What is the average of 12, 15, 18, 21 and 24?', ['17', '18', '19', '20'], 1, 'Sum 90 ÷ 5 = 18.'],
  ['72 km/h in metres per second is:', ['18', '20', '22', '25'], 1, 'Multiply by 5/18: 72 × 5/18 = 20 m/s.'],
  ['A finishes a job in 10 days, B in 15 days. Together they take:', ['5 days', '6 days', '8 days', '12.5 days'], 1, '1/10 + 1/15 = 1/6, so 6 days.'],
  ['Simple interest on ₹5,000 at 8% a year for 3 years is:', ['₹1,000', '₹1,200', '₹1,500', '₹1,350'], 1, '5000 × 8 × 3 ÷ 100 = ₹1,200.'],
  ['What is the LCM of 12 and 18?', ['24', '36', '54', '72'], 1, '12 = 2²×3, 18 = 2×3², LCM = 2²×3² = 36.'],
  ['Bought for ₹400 and sold for ₹500. What is the profit %?', ['20%', '25%', '30%', '15%'], 1, 'Profit 100 on 400 = 25%.'],
  ['What is √1764?', ['38', '41', '42', '44'], 2, '42 × 42 = 1764.'],
  ['Two numbers are in the ratio 3:5 and add up to 64. The larger is:', ['24', '36', '40', '45'], 2, '64 ÷ 8 = 8; 5 × 8 = 40.'],
  ['A 150 m train at 54 km/h passes a pole in:', ['8 s', '10 s', '12 s', '15 s'], 1, '54 km/h = 15 m/s; 150 ÷ 15 = 10 s.'],
  ['What is the HCF of 36 and 48?', ['6', '8', '12', '24'], 2, '36 = 2²×3², 48 = 2⁴×3; HCF = 2²×3 = 12.'],
  ['What is 2¹⁰?', ['512', '1000', '1024', '2048'], 2, '2¹⁰ = 1024.'],
  ['If x + 1/x = 3, then x² + 1/x² = ?', ['7', '9', '11', '5'], 0, 'Square both sides: x² + 2 + 1/x² = 9, so 7.'],
  ['Area of a circle of radius 7 cm (π = 22/7):', ['144 cm²', '154 cm²', '164 cm²', '176 cm²'], 1, '22/7 × 7 × 7 = 154.'],
  ['A price rises 20%, then falls 20%. The net change is:', ['No change', '4% decrease', '4% increase', '2% decrease'], 1, '1.2 × 0.8 = 0.96, a 4% decrease.'],
  ['What is 25% of 25% of 1600?', ['100', '200', '400', '50'], 0, '25% of 1600 = 400; 25% of 400 = 100.'],
  ['Which number is 30% more than 50?', ['60', '65', '70', '80'], 1, '50 × 1.3 = 65.'],
  ['120 km in 2 hours 30 minutes is an average speed of:', ['40 km/h', '45 km/h', '48 km/h', '50 km/h'], 2, '120 ÷ 2.5 = 48 km/h.'],
  ['The perimeter of a square of side 9 cm is:', ['18 cm', '27 cm', '36 cm', '81 cm'], 2, '4 × 9 = 36 cm.'],
  ['What is 0.25 as a fraction?', ['1/5', '1/4', '2/5', '1/3'], 1, '0.25 = 25/100 = 1/4.'],
];

const english: Raw[] = [
  ['Choose the synonym of VALIANT.', ['Brave', 'Timid', 'Careless', 'Polite'], 0, 'Valiant means showing courage.'],
  ['Choose the antonym of ANCIENT.', ['Old', 'Modern', 'Historic', 'Aged'], 1, 'Ancient means very old; modern is its opposite.'],
  ['Choose the correctly spelt word.', ['Acommodation', 'Accomodation', 'Accommodation', 'Acomodation'], 2, 'Double c, double m: accommodation.'],
  ['One who cannot be defeated:', ['Invisible', 'Invincible', 'Invaluable', 'Inevitable'], 1, 'Invincible means too strong to be defeated.'],
  ['What does “to bite the dust” mean?', ['To eat quickly', 'To be defeated', 'To clean up', 'To work hard'], 1, 'To bite the dust is to fail or be defeated.'],
  ['He has been working here ___ 2019.', ['for', 'since', 'from', 'by'], 1, '“Since” is used with a point in time.'],
  ['Choose the synonym of VIGILANT.', ['Alert', 'Lazy', 'Angry', 'Weak'], 0, 'Vigilant means watchful and alert.'],
  ['Choose the antonym of CANDID.', ['Frank', 'Open', 'Guarded', 'Honest'], 2, 'Candid means frank; guarded is the opposite.'],
  ['What is the plural of “criterion”?', ['Criterions', 'Criterias', 'Criteria', 'Criterion'], 2, 'Criterion becomes criteria.'],
  ['Neither the officer nor his men ___ present.', ['was', 'were', 'is', 'has been'], 1, 'With “neither … nor”, the verb agrees with the nearer subject, “men”.'],
  ['Passive voice of “They built the bridge.”', ['The bridge is built by them.', 'The bridge was built by them.', 'The bridge has been built.', 'The bridge built by them.'], 1, 'Past simple active becomes “was/were + past participle”.'],
  ['The fear of heights is called:', ['Claustrophobia', 'Hydrophobia', 'Acrophobia', 'Agoraphobia'], 2, 'Acrophobia is the fear of heights.'],
  ['What does “a blessing in disguise” mean?', ['A hidden gift', 'Something good that first seemed bad', 'A secret plan', 'A false promise'], 1, 'It is a misfortune that turns out well.'],
  ['Choose the grammatically correct sentence.', ['He do not like tea.', 'He does not likes tea.', 'He does not like tea.', 'He not like tea.'], 2, 'Third person singular takes “does” + base verb.'],
  ['Choose the synonym of METICULOUS.', ['Careless', 'Careful', 'Quick', 'Rough'], 1, 'Meticulous means very careful and precise.'],
  ['Choose the antonym of SCARCE.', ['Rare', 'Abundant', 'Limited', 'Few'], 1, 'Scarce means in short supply; abundant is its opposite.'],
  ['The troops marched ___ the bridge.', ['across', 'among', 'between', 'along with'], 0, 'You go across a bridge, from one side to the other.'],
  ['A person who loves their country is a:', ['Traitor', 'Patriot', 'Pilgrim', 'Nomad'], 1, 'A patriot loves and defends their country.'],
  ['Fill in the article: ___ honest man.', ['A', 'An', 'The', 'No article'], 1, '“Honest” starts with a vowel sound, so “an”.'],
  ['Indirect speech: He said, “I am tired.”', ['He said that he is tired.', 'He said that he was tired.', 'He said that I was tired.', 'He says he was tired.'], 1, 'Present tense moves back to past in reported speech.'],
];

const build = (topic: TopicId, rows: Raw[]): Question[] =>
  rows.map(([q, options, answer, explain], i) => ({ id: `${topic}-${i + 1}`, topic, q, options, answer, explain }));

export const QUESTIONS: Question[] = [
  ...build('reasoning', reasoning),
  ...build('gk', gk),
  ...build('quant', quant),
  ...build('english', english),
];

/** Small seeded random generator, so both duel players draw the same questions. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: T[], rnd: () => number = Math.random): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The same seed always yields the same mixed set: what makes a duel fair. */
export function duelSet(seed: number, count = 10): Question[] {
  const rnd = seeded(seed);
  const perTopic = TOPICS.map((t) => shuffle(QUESTIONS.filter((q) => q.topic === t.id), rnd));
  const out: Question[] = [];
  for (let i = 0; out.length < count; i++) {
    const pool = perTopic[i % perTopic.length];
    const q = pool[Math.floor(i / perTopic.length)];
    if (q) out.push(q);
  }
  return shuffle(out, rnd);
}

export function practiceSet(topic: TopicId | 'mixed', count = 10): Question[] {
  const pool = topic === 'mixed' ? QUESTIONS : QUESTIONS.filter((q) => q.topic === topic);
  return shuffle(pool).slice(0, count);
}
