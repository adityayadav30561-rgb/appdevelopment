"""Writes src/data/testbank.json: the Genesis Batch test series (sample questions for the demo).

    python3 scripts/make-testbank.py

Each subject has 16 questions: 1-10 make its subject test, 11-13 go to full-length mock 1 and
14-16 to full-length mock 2. Each question: q, options (4), a (index of the answer), e (explanation).
"""
import json
import random
from pathlib import Path

Q = lambda q, o, a, e: {"q": q, "o": o, "a": a, "e": e}

BANK = {
    "history": [
        Q("Which Harappan site had a dockyard?", ["Kalibangan", "Lothal", "Dholavira", "Banawali"], 1, "Lothal in Gujarat had a dockyard used for trade."),
        Q("Which ruler fought the Kalinga war around 261 BCE?", ["Chandragupta Maurya", "Bindusara", "Ashoka", "Samudragupta"], 2, "The bloodshed at Kalinga turned Ashoka towards dhamma."),
        Q("Who founded the Delhi Sultanate in 1206?", ["Iltutmish", "Qutbuddin Aibak", "Balban", "Alauddin Khalji"], 1, "Qutbuddin Aibak founded the Mamluk (Slave) dynasty in 1206."),
        Q("Whom did Babur defeat at the First Battle of Panipat (1526)?", ["Rana Sanga", "Hemu", "Ibrahim Lodi", "Sikandar Lodi"], 2, "Babur's victory over Ibrahim Lodi founded Mughal rule."),
        Q("The Vijayanagara empire was founded in 1336 by:", ["Harihara and Bukka", "Krishnadevaraya", "Devaraya II", "Pulakeshin II"], 0, "The brothers Harihara and Bukka of the Sangama dynasty founded it."),
        Q("Where did the Revolt of 1857 break out on 10 May 1857?", ["Delhi", "Kanpur", "Meerut", "Lucknow"], 2, "Sepoys at Meerut rose on 10 May and marched to Delhi."),
        Q("Who founded the Brahmo Samaj?", ["Raja Ram Mohan Roy", "Dayanand Saraswati", "Keshab Chandra Sen", "Swami Vivekananda"], 0, "Raja Ram Mohan Roy founded the Brahmo Samaj in 1828."),
        Q("Where was the first session of the Indian National Congress held in 1885?", ["Calcutta", "Poona", "Madras", "Bombay"], 3, "It met in Bombay; it had been planned for Poona but moved because of cholera."),
        Q("Gandhi called off the Non-Cooperation Movement after:", ["the Jallianwala Bagh massacre", "the Chauri Chaura incident", "the Dandi March", "the Simon Commission"], 1, "Violence at Chauri Chaura in February 1922 led him to withdraw it."),
        Q("In which year did the Quit India Movement begin?", ["1940", "1942", "1945", "1930"], 1, "The Quit India resolution was passed on 8 August 1942."),
        Q("Who founded the Arya Samaj?", ["Raja Ram Mohan Roy", "Dayanand Saraswati", "Ishwar Chandra Vidyasagar", "Jyotiba Phule"], 1, "Swami Dayanand Saraswati founded the Arya Samaj in 1875."),
        Q("Lord Curzon partitioned Bengal in:", ["1885", "1905", "1911", "1919"], 1, "The 1905 partition sparked the Swadeshi movement; it was annulled in 1911."),
        Q("The mansabdari system was introduced by:", ["Babur", "Humayun", "Akbar", "Shah Jahan"], 2, "Akbar ranked nobles by zat (personal rank) and sawar (cavalry)."),
        Q("In which year did the Dandi Salt March begin?", ["1920", "1928", "1930", "1932"], 2, "Gandhi set out from Sabarmati on 12 March 1930."),
        Q("Which Act ended the rule of the East India Company?", ["Regulating Act, 1773", "Pitt's India Act, 1784", "Charter Act, 1833", "Government of India Act, 1858"], 3, "After 1857 the Crown took over from the Company under the 1858 Act."),
        Q("Who presided over the first session of the Indian National Congress?", ["A. O. Hume", "Dadabhai Naoroji", "W. C. Bonnerjee", "Surendranath Banerjee"], 2, "W. C. Bonnerjee presided; A. O. Hume helped found the Congress."),
    ],
    "polity": [
        Q("Who chaired the Drafting Committee of the Constitution?", ["Jawaharlal Nehru", "Rajendra Prasad", "B. R. Ambedkar", "Sardar Patel"], 2, "Ambedkar chaired it; Rajendra Prasad presided over the Constituent Assembly."),
        Q("The Constitution of India came into force on:", ["15 August 1947", "26 November 1949", "26 January 1950", "26 January 1949"], 2, "It was adopted on 26 November 1949 and came into force on 26 January 1950."),
        Q("Fundamental Rights are in which Part of the Constitution?", ["Part II", "Part III", "Part IV", "Part IVA"], 1, "Part III, Articles 12 to 35."),
        Q("Article 32 deals with:", ["Right to equality", "Right to freedom of religion", "Right to constitutional remedies", "Right against exploitation"], 2, "Ambedkar called it the heart and soul of the Constitution."),
        Q("Fundamental Duties were added by the:", ["24th Amendment", "42nd Amendment", "44th Amendment", "73rd Amendment"], 1, "The 42nd Amendment (1976) added Part IVA, Article 51A."),
        Q("A Money Bill is defined in Article:", ["110", "112", "123", "368"], 0, "Article 110; the Speaker certifies whether a bill is a Money Bill."),
        Q("A National Emergency is declared under Article:", ["352", "356", "360", "370"], 0, "352 is National Emergency, 356 President's Rule, 360 Financial Emergency."),
        Q("The basic structure doctrine was laid down in:", ["Golaknath case", "Kesavananda Bharati case", "Minerva Mills case", "Maneka Gandhi case"], 1, "Kesavananda Bharati v. State of Kerala, 1973."),
        Q("One-third of the members of the Rajya Sabha retire every:", ["year", "two years", "three years", "five years"], 1, "The Rajya Sabha is permanent; one-third retire every second year."),
        Q("The Supreme Court is established under Article:", ["124", "214", "226", "32"], 0, "Article 124; Article 214 sets up the High Courts."),
        Q("The Constituent Assembly first met on:", ["9 December 1946", "15 August 1947", "26 November 1949", "6 July 1946"], 0, "Its first meeting was on 9 December 1946."),
        Q("Directive Principles of State Policy are in:", ["Part III", "Part IV", "Part V", "Part VI"], 1, "Part IV, Articles 36 to 51; they are not enforceable in court."),
        Q("'Police' is a subject in which list?", ["Union List", "State List", "Concurrent List", "Residuary powers"], 1, "Police and public order are State subjects; CAPFs come under the Union."),
        Q("The President of India is elected by:", ["All members of Parliament", "Elected members of Parliament and of the State Legislative Assemblies", "The people directly", "The Lok Sabha only"], 1, "An electoral college of elected MPs and elected MLAs (including Delhi and Puducherry)."),
        Q("'Socialist' and 'secular' were added to the Preamble by the:", ["1st Amendment", "42nd Amendment", "44th Amendment", "86th Amendment"], 1, "The 42nd Amendment, 1976, also added 'integrity'."),
        Q("The longest gap allowed between two sessions of Parliament is:", ["three months", "four months", "six months", "one year"], 2, "Article 85: no more than six months between sessions."),
    ],
    "geography": [
        Q("At Devprayag the Bhagirathi meets which river to form the Ganga?", ["Yamuna", "Alaknanda", "Mandakini", "Pindar"], 1, "The Bhagirathi and the Alaknanda join at Devprayag."),
        Q("Which river flows west through a rift valley?", ["Godavari", "Krishna", "Narmada", "Mahanadi"], 2, "The Narmada and the Tapi flow west through rift valleys."),
        Q("The longest river of peninsular India is the:", ["Krishna", "Kaveri", "Godavari", "Mahanadi"], 2, "The Godavari, called the Dakshin Ganga."),
        Q("The outermost range of the Himalaya is the:", ["Himadri", "Himachal", "Shiwalik", "Karakoram"], 2, "The Shiwalik is the outer, youngest range."),
        Q("India's longest international land border is with:", ["China", "Pakistan", "Nepal", "Bangladesh"], 3, "About 4,096 km with Bangladesh, guarded by BSF."),
        Q("The McMahon Line marks India's border with:", ["Pakistan", "China", "Nepal", "Myanmar"], 1, "It marks the eastern boundary with China in Arunachal Pradesh."),
        Q("The south-west monsoon reaches India first in:", ["Tamil Nadu", "Kerala", "West Bengal", "Goa"], 1, "It usually reaches Kerala around 1 June."),
        Q("Tamil Nadu gets most of its rain from:", ["the south-west monsoon", "the retreating (north-east) monsoon", "western disturbances", "pre-monsoon showers"], 1, "The retreating monsoon brings rain from October to December."),
        Q("The oldest fold mountains in India are the:", ["Himalaya", "Aravalli", "Vindhya", "Satpura"], 1, "The Aravalli are among the oldest fold mountains in the world."),
        Q("The Brahmaputra enters India in:", ["Sikkim", "Assam", "Arunachal Pradesh", "Nagaland"], 2, "It enters Arunachal Pradesh as the Siang (Dihang)."),
        Q("Which force guards the India-Nepal border?", ["BSF", "ITBP", "SSB", "Assam Rifles"], 2, "SSB guards the Nepal and Bhutan borders."),
        Q("The Durand Line separates:", ["India and Pakistan", "Pakistan and Afghanistan", "India and China", "India and Nepal"], 1, "It was drawn in 1893 between British India and Afghanistan."),
        Q("Mawsynram is in which state?", ["Assam", "Meghalaya", "Mizoram", "Sikkim"], 1, "Mawsynram, Meghalaya, is among the wettest places on Earth."),
        Q("Western disturbances bring winter rain mainly to:", ["north-west India", "the Deccan", "the North-East", "the Andaman Islands"], 0, "They come from the Mediterranean region in winter."),
        Q("Which pass connects Srinagar and Leh?", ["Nathu La", "Shipki La", "Zoji La", "Rohtang"], 2, "Zoji La links the Kashmir valley with Ladakh."),
        Q("The Palk Strait separates India from:", ["Maldives", "Sri Lanka", "Myanmar", "Indonesia"], 1, "It lies between Tamil Nadu and northern Sri Lanka."),
    ],
    "economy": [
        Q("The Reserve Bank of India was set up in:", ["1935", "1947", "1949", "1951"], 0, "Set up in 1935 and nationalised in 1949."),
        Q("Who decides the repo rate?", ["Finance Ministry", "Monetary Policy Committee", "NITI Aayog", "SEBI"], 1, "The six-member MPC of the RBI sets the repo rate."),
        Q("India's inflation target is:", ["2% ± 1%", "4% ± 2%", "5% ± 1%", "6% ± 2%"], 1, "Consumer price inflation of 4 per cent, within 2 to 6 per cent."),
        Q("GST came into force on:", ["1 April 2017", "1 July 2017", "1 April 2016", "8 November 2016"], 1, "Through the 101st Constitutional Amendment."),
        Q("The GST Council is set up under Article:", ["270", "279A", "280", "246A"], 1, "Article 279A; the Union Finance Minister chairs it."),
        Q("NITI Aayog replaced the Planning Commission in:", ["2014", "2015", "2016", "2017"], 1, "On 1 January 2015."),
        Q("MGNREGA guarantees how many days of wage work a year?", ["50", "100", "150", "200"], 1, "100 days to every rural household that asks for work."),
        Q("The Union Budget (Annual Financial Statement) is under Article:", ["110", "112", "266", "280"], 1, "Article 112."),
        Q("The current base year for India's GDP is:", ["2004-05", "2011-12", "2015-16", "2017-18"], 1, "The 2011-12 series is in use."),
        Q("Which of these is a direct tax?", ["GST", "Customs duty", "Income tax", "Excise duty"], 2, "Income tax is paid directly by the person taxed."),
        Q("The RBI was nationalised in:", ["1935", "1947", "1949", "1969"], 2, "On 1 January 1949. (Fourteen banks were nationalised in 1969.)"),
        Q("Fiscal deficit is total expenditure minus:", ["total receipts", "total receipts excluding borrowings", "revenue receipts only", "tax revenue only"], 1, "It shows how much the government must borrow."),
        Q("Pradhan Mantri Jan Dhan Yojana was launched in:", ["2012", "2014", "2016", "2018"], 1, "In August 2014, for zero-balance bank accounts."),
        Q("Banks keep the Cash Reserve Ratio (CRR) with:", ["themselves", "the RBI", "SEBI", "the Finance Ministry"], 1, "CRR is held with the RBI; SLR is held by the bank itself."),
        Q("The last Five-Year Plan was the:", ["10th", "11th", "12th", "13th"], 2, "The 12th Plan (2012-17)."),
        Q("Which body releases India's GDP estimates?", ["RBI", "National Statistics Office", "NITI Aayog", "Finance Commission"], 1, "The NSO, under the Ministry of Statistics (MoSPI)."),
    ],
    "science": [
        Q("The pH of pure water at 25 °C is:", ["0", "5", "7", "14"], 2, "Pure water is neutral, pH 7."),
        Q("Baking soda is:", ["sodium chloride", "sodium bicarbonate", "sodium carbonate", "calcium carbonate"], 1, "NaHCO3. Washing soda is sodium carbonate."),
        Q("Red blood cells live about:", ["20 days", "60 days", "120 days", "365 days"], 2, "About 120 days; old ones are removed in the spleen and liver."),
        Q("Insulin is secreted by the:", ["liver", "pancreas", "thyroid", "adrenal gland"], 1, "Beta cells in the pancreas's islets of Langerhans."),
        Q("Lack of vitamin C causes:", ["rickets", "scurvy", "night blindness", "beriberi"], 1, "Rickets is vitamin D, night blindness vitamin A, beriberi vitamin B1."),
        Q("The SI unit of electric current is the:", ["volt", "ohm", "ampere", "watt"], 2, "Current in amperes, voltage in volts, resistance in ohms."),
        Q("Sound travels fastest through:", ["air", "water", "steel", "a vacuum"], 2, "Fastest in solids; it cannot travel through a vacuum."),
        Q("The largest gland in the human body is the:", ["pancreas", "liver", "thyroid", "pituitary"], 1, "The liver."),
        Q("Which blood group is the universal donor?", ["AB positive", "AB negative", "O positive", "O negative"], 3, "O negative red cells can be given to any group."),
        Q("BrahMos was developed by India with:", ["France", "Israel", "Russia", "USA"], 2, "A supersonic cruise missile built with Russia."),
        Q("DRDO was formed in:", ["1947", "1958", "1962", "1969"], 1, "In 1958."),
        Q("Lack of vitamin D causes:", ["scurvy", "rickets", "anaemia", "goitre"], 1, "Rickets: soft, weak bones in children."),
        Q("Acids turn blue litmus:", ["red", "green", "yellow", "colourless"], 0, "Acids turn blue litmus red; bases turn red litmus blue."),
        Q("Iron rusts in the presence of:", ["oxygen only", "water only", "oxygen and water", "nitrogen"], 2, "Rusting needs both oxygen and moisture."),
        Q("INS Vikrant, India's first home-built aircraft carrier, was commissioned in:", ["2013", "2019", "2022", "2024"], 2, "In September 2022."),
        Q("The SI unit of power is the:", ["joule", "newton", "watt", "pascal"], 2, "One watt is one joule per second."),
    ],
    "current": [
        Q("The National Investigation Agency was set up in:", ["2001", "2005", "2008", "2012"], 2, "After the Mumbai attacks of November 2008."),
        Q("India's highest peacetime gallantry award is the:", ["Param Vir Chakra", "Ashoka Chakra", "Kirti Chakra", "Vir Chakra"], 1, "The Ashoka Chakra."),
        Q("India's highest wartime gallantry award is the:", ["Param Vir Chakra", "Maha Vir Chakra", "Ashoka Chakra", "Sena Medal"], 0, "The Param Vir Chakra."),
        Q("CRPF was raised in:", ["1939", "1949", "1962", "1965"], 0, "In 1939 as the Crown Representative's Police; renamed CRPF in 1949."),
        Q("BSF was raised in:", ["1947", "1962", "1965", "1971"], 2, "In 1965, after the war with Pakistan."),
        Q("ITBP was raised in:", ["1959", "1962", "1965", "1969"], 1, "In October 1962, during the war with China."),
        Q("CISF was raised in:", ["1965", "1969", "1975", "1984"], 1, "In 1969."),
        Q("The NSG ('Black Cats') was raised in:", ["1971", "1984", "1986", "1999"], 1, "In 1984."),
        Q("The post of Chief of Defence Staff was created in:", ["2016", "2017", "2019", "2021"], 2, "In 2019."),
        Q("The CAPFs come under the:", ["Ministry of Defence", "Ministry of Home Affairs", "Cabinet Secretariat", "Ministry of External Affairs"], 1, "The Union Ministry of Home Affairs."),
        Q("After the Ashoka Chakra, the next peacetime gallantry award is the:", ["Shaurya Chakra", "Kirti Chakra", "Vir Chakra", "Sena Medal"], 1, "Ashoka Chakra, then Kirti Chakra, then Shaurya Chakra."),
        Q("India's main anti-terror law is the:", ["TADA", "POTA", "UAPA", "AFSPA"], 2, "The Unlawful Activities (Prevention) Act. TADA and POTA were repealed."),
        Q("Which force guards the India-Myanmar border?", ["BSF", "ITBP", "SSB", "Assam Rifles"], 3, "The Assam Rifles."),
        Q("SSB was raised in:", ["1959", "1963", "1969", "1986"], 1, "In 1963, as the Special Service Bureau."),
        Q("The lead force for operations against Left Wing Extremism is:", ["CISF", "CRPF", "ITBP", "NSG"], 1, "CRPF, including its CoBRA units."),
        Q("After the Param Vir Chakra, the next wartime gallantry award is the:", ["Vir Chakra", "Maha Vir Chakra", "Kirti Chakra", "Shaurya Chakra"], 1, "Param Vir Chakra, then Maha Vir Chakra, then Vir Chakra."),
    ],
    "reasoning": [
        Q("Find the next number: 2, 6, 12, 20, 30, ?", ["36", "40", "42", "48"], 2, "Differences are 4, 6, 8, 10, so the next is 30 + 12 = 42."),
        Q("If CAT is coded DBU, how is DOG coded?", ["EPH", "CNF", "EPG", "FQI"], 0, "Each letter moves one place forward: D→E, O→P, G→H."),
        Q("A is B's sister. C is B's mother. D is C's father. How is A related to D?", ["Daughter", "Granddaughter", "Niece", "Sister"], 1, "A is C's daughter, and C is D's daughter, so A is D's granddaughter."),
        Q("A man walks 5 km north, turns right and walks 3 km, then turns right and walks 5 km. How far is he from the start?", ["3 km", "5 km", "8 km", "13 km"], 0, "He ends 3 km east of where he started."),
        Q("What is 20% of 50% of 400?", ["20", "40", "80", "100"], 1, "50% of 400 is 200; 20% of 200 is 40."),
        Q("The average of 5 numbers is 20. With a sixth number the average becomes 21. What is the sixth number?", ["21", "24", "26", "30"], 2, "6 × 21 − 5 × 20 = 126 − 100 = 26."),
        Q("Two numbers are in the ratio 3 : 5 and add up to 64. What is the larger number?", ["24", "32", "40", "48"], 2, "64 ÷ 8 = 8 per part; 5 parts = 40."),
        Q("A price rises by 10% and then falls by 10%. The net change is:", ["no change", "1% decrease", "1% increase", "2% decrease"], 1, "1.1 × 0.9 = 0.99, a 1% decrease."),
        Q("Which is the odd one out: 9, 25, 49, 63?", ["9", "25", "49", "63"], 3, "9, 25 and 49 are perfect squares; 63 is not."),
        Q("Find the next letter: A, C, F, J, ?", ["M", "N", "O", "P"], 2, "Gaps of 2, 3, 4, 5: J (10) + 5 = O (15)."),
        Q("54 km/h is how many metres per second?", ["12", "15", "18", "20"], 1, "Multiply by 5/18: 54 × 5 ÷ 18 = 15."),
        Q("If A = Z, B = Y, C = X and so on, how is DOG written?", ["WLT", "WKT", "XLT", "WLS"], 0, "Each letter is replaced by its opposite: D→W, O→L, G→T."),
        Q("Simple interest on ₹5,000 at 8% a year for 3 years is:", ["₹1,000", "₹1,200", "₹1,500", "₹1,800"], 1, "5,000 × 8 × 3 ÷ 100 = 1,200."),
        Q("Find the next number: 3, 9, 27, 81, ?", ["162", "216", "243", "324"], 2, "Each term is multiplied by 3."),
        Q("What is the angle between the hands of a clock at 3:00?", ["60°", "90°", "120°", "180°"], 1, "The hands are three hour-marks apart: 3 × 30° = 90°."),
        Q("15 workers finish a job in 12 days. How long will 20 workers take?", ["8 days", "9 days", "10 days", "16 days"], 1, "15 × 12 = 180 worker-days; 180 ÷ 20 = 9."),
    ],
    "essay": [
        Q("A précis should be about what length of the original?", ["one-half", "one-third", "one-fifth", "the same"], 1, "About one-third, in your own words."),
        Q("Choose the word closest in meaning to CANDID:", ["frank", "secret", "rude", "careful"], 0, "Candid means frank and honest."),
        Q("Choose the word opposite in meaning to TRANSPARENT:", ["clear", "opaque", "bright", "thin"], 1, "Opaque: light cannot pass through."),
        Q("Choose the correct spelling:", ["Accomodation", "Acommodation", "Accommodation", "Acomodation"], 2, "Accommodation: double c, double m."),
        Q("She has been working here ___ 2019.", ["for", "since", "from", "by"], 1, "'Since' with a point in time; 'for' with a period."),
        Q("One word for 'a person who cannot be corrected':", ["incorrigible", "invincible", "indomitable", "infallible"], 0, "Incorrigible."),
        Q("'To bell the cat' means:", ["to warn others", "to take on a dangerous task", "to make a noise", "to catch a culprit"], 1, "To take a risk on behalf of others."),
        Q("Change to active voice: 'The enemy was defeated by the soldiers.'", ["The soldiers defeat the enemy.", "The soldiers defeated the enemy.", "The soldiers had defeated the enemy.", "The enemy defeated the soldiers."], 1, "Past tense passive becomes simple past active."),
        Q("In a précis you should NOT:", ["keep the central idea", "use your own words", "add your own opinions", "give it a title"], 2, "A précis condenses the writer's ideas; it adds nothing new."),
        Q("Choose the correct sentence:", ["Each of the jawans have a rifle.", "Each of the jawans has a rifle.", "Each of the jawan has a rifle.", "Each of jawans have rifle."], 1, "'Each' takes a singular verb."),
        Q("Choose the word closest in meaning to VALOUR:", ["fear", "bravery", "wisdom", "honesty"], 1, "Valour is great courage, especially in battle."),
        Q("Choose the word opposite in meaning to HOSTILE:", ["angry", "friendly", "rough", "silent"], 1, "Hostile means unfriendly."),
        Q("Change to indirect speech: He said, \"I am tired.\"", ["He said that he is tired.", "He said that he was tired.", "He said that I was tired.", "He says that he was tired."], 1, "Past reporting verb: 'am' becomes 'was', 'I' becomes 'he'."),
        Q("One word for 'a person who leaves his own country to settle in another':", ["immigrant", "emigrant", "refugee", "tourist"], 1, "An emigrant leaves; an immigrant arrives."),
        Q("The convoy moved ___ the bridge.", ["among", "across", "between", "beside"], 1, "'Across' means from one side to the other."),
        Q("The plural of 'criterion' is:", ["criterions", "criterias", "criteria", "criterion"], 2, "Criterion (singular), criteria (plural)."),
    ],
}

NAMES = {"history": "History", "polity": "Polity", "geography": "Geography", "economy": "Economy", "science": "General Science",
         "current": "Current Affairs and Security", "reasoning": "Reasoning and Aptitude", "essay": "Essay and Comprehension"}


def main():
    for sid, qs in BANK.items():
        assert len(qs) == 16, sid
        for q in qs:
            assert len(q["o"]) == 4 and 0 <= q["a"] < 4 and len(set(q["o"])) == 4, q
    # Shuffle the options (seeded, so the file is stable) so answers spread over A-D.
    # Options that only make sense in order ("A, B, C, D" style lists of numbers) shuffle fine too.
    rnd = random.Random(1950)
    questions = {}
    for sid, qs in BANK.items():
        for i, q in enumerate(qs):
            order = list(range(4))
            rnd.shuffle(order)
            questions[f"{sid}-{i + 1}"] = {"q": q["q"], "o": [q["o"][k] for k in order], "a": order.index(q["a"]), "e": q["e"], "subject": sid}
    tests = [{"id": f"t-{sid}", "kind": "subject", "subject": sid, "title": f"{NAMES[sid]} test", "mins": 12,
              "questions": [f"{sid}-{i}" for i in range(1, 11)]} for sid in BANK]
    for n, rng in ((1, range(11, 14)), (2, range(14, 17))):
        tests.append({"id": f"t-full-{n}", "kind": "full", "title": f"Full-length mock {n}", "mins": 30,
                      "questions": [f"{sid}-{i}" for sid in BANK for i in rng]})
    data = {"_note": "Genesis Batch test series (sample questions). Generated by scripts/make-testbank.py.",
            "marking": {"correct": 2, "wrong": -0.66}, "questions": questions, "tests": tests}
    Path(__file__).resolve().parent.parent.joinpath("src/data/testbank.json").write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
    print(f"{len(questions)} questions, {len(tests)} tests; answers by letter:", [sum(1 for q in questions.values() if q["a"] == k) for k in range(4)])


if __name__ == "__main__":
    main()
