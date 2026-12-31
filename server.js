const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

app.get('/', (req, res) => {
    res.redirect('/tv.html');
});

// Jautājumu bāze (viegli papildināma!)
const questions = [
    // === 1. PASĀKUMI (Nopietnie) ===
    {
        q: "Ko pasākumu organizēšanā nozīmē termins 'Run of Show'?",
        options: ["Biļešu cenas", "Precīzs pasākuma norises plāns pa minūtēm", "Skatuves apgaismojuma shēma", "Apsardzes darba grafiks"],
        answer: 1
    },
    {
        q: "Kāds ir drošības noteikums, uzstādot skaļruņus uz statīviem pūļa tuvumā?",
        options: ["Statīva kājas jāizvērš maksimāli plati", "Jānovieto tikai uz mīksta paklāja", "Skaļruņi jāliek uz galda", "Jāpagriež prom no skatuves"],
        answer: 0
    },
    {
        q: "Ko nozīmē mākslinieka 'Hospitality raideris'?",
        options: ["Tehniskās skaņas prasības", "Prasības par ēdienu, dzērieniem un atpūtas telpu", "Līguma soda sankcijas", "Biļešu atlaides draugiem"],
        answer: 1
    },
    {
        q: "Kā sauc brīdi, kad pirms pasākuma visi dalībnieki un tehniskā komanda iziet cauri skatuvei?",
        options: ["Afterparty", "Networking", "Soundcheck / ģenerālmēģinājums", "Pitching"],
        answer: 2
    },
    {
        q: "Kura ir viena no svarīgākajām lietām, lai viesi nepulcētos vienā vietā ieejas zonā?",
        options: ["Atvērt durvis tikai 5 minūtes pirms sākuma", "Skaidra navigācija un atsevišķas reģistrācijas līnijas", "Izslēgt gaismu foajē", "Nedot numuriņus garderobē"],
        answer: 1
    },
    // === 1. PASĀKUMI (Joku) ===
    {
        q: "Kura ir pasākuma organizatora vismīļākā frāze, ko dzirdēt no klienta dienu pirms starta?",
        options: ["Viss ir lieliski!", "Mums būs par 200 viesiem vairāk, nekā plānots", "Budžets ir pietiekams", "Paldies par darbu!"],
        answer: 1
    },
    {
        q: "Kas pasākumā vienmēr pazūd pirmais, neatkarīgi no tā, cik daudz tā ir nopirkts?",
        options: ["Salvetes", "Skotčs (līmlente) un pildspalvas", "Skaņu režisors", "Garlaicīgie tosti"],
        answer: 1
    },
    {
        q: "Kā patiesībā sauc 'VIP zonu' korporatīvajā ballītē?",
        options: ["Klusuma oāze", "Vieta, kur priekšniecība skatās, cik daudz padotie dzer", "Brīva ieeja visiem", "Skaļākā vieta zālē"],
        answer: 1
    },
    {
        q: "Cik ilgs ir '5 minūšu kavēšanās' laiks, kad runājošais vadītājs saka: 'Tūlīt sāksim!'?",
        options: ["Tieši 5 minūtes", "15–30 minūtes", "Līdz nākamajai dienai", "Kamēr beigsies šampanietis"],
        answer: 1
    },
    {
        q: "Ko pasākuma dīdžejs domā, kad pie pults pienāk iereibis viesis un saka: 'Uzliec kaut ko normālu!'?",
        options: ["Paldies par ieteikumu", "Tūlīt uzlikšu tavu mīļāko dziesmu", "Es ceru, ka tev nenokritīs glāze uz pults", "Varbūt tu gribi paspēlēt?"],
        answer: 2
    },

    // === 2. DZĒRIENI UN APKALPOŠANA (Nopietnie) ===
    {
        q: "Kādā temperatūrā parasti pasniedz pilnmiesīgu sarkanvīnu (piemēram, Cabernet Sauvignon)?",
        options: ["4–6 °C", "8–10 °C", "16–18 °C", "24–26 °C"],
        answer: 2
    },
    {
        q: "Kura ir klasiskā 'Mojito' kokteiļa galvenā sastāvdaļa?",
        options: ["Džins", "Baltais rums", "Viskijs", "Tekila"],
        answer: 1
    },
    {
        q: "Ko viesmīlības nozarē nozīmē 'FIFO' princips?",
        options: ["Pirmais iekšā, pirmais ārā (vecākos krājumus izlieto pirmos)", "Ātrākais apkalpošanas laiks", "Tikai skaidras naudas maksājumi", "Bārmeņa maiņas grafiks"],
        answer: 0
    },
    {
        q: "Kura glāze ir vispiemērotākā džina un tonika (G&T) pasniegšanai ar daudz ledus un garšaugiem?",
        options: ["Shot glāze", "Flauta (šampanieša)", "Copa (liela balona glāze)", "Tekilas glāze"],
        answer: 2
    },
    {
        q: "Cik mililitru ir viens standarta 'single' šots Eiropas un Latvijas bāros?",
        options: ["15 ml", "25 ml", "40–50 ml", "100 ml"],
        answer: 2
    },
    // === 2. DZĒRIENI UN APKALPOŠANA (Joku) ===
    {
        q: "Ko bārmenis dzird, kad viesis pie bāra saka: 'Uztaisi man kaut ko stipru, bet lai nav garša pēc alkohola!'?",
        options: ["Es esmu vīna eksperts", "Gribu piedzerties ātri un ar saldu sīrupu", "Man patīk ūdens", "Man ļoti garšo tīrs džins"],
        answer: 1
    },
    {
        q: "Kāda ir galvenā atšķirība starp parastu viesmīli un izcilu viesmīli?",
        options: ["Izcils viesmīlis prot nolasīt 'vai viss ir labi?' brīdī, kad viesim ir pilna mute", "Izcils viesmīlis nekad nesmaida", "Izcils viesmīlis nes pa 1 glāzei", "Nav nekādas atšķirības"],
        answer: 0
    },
    {
        q: "Kā sauc ledu, kas parādās viesmīļa sejā, kad piektdienas vakarā 20 cilvēku kompānija saka: 'Mēs katrs maksāsim atsevišķi!'?",
        options: ["Mūžīgais sasalums", "Siltuma vilnis", "Smaids ar asarām", "Ekspress rēķins"],
        answer: 2
    },
    {
        q: "Kad viesis atstāj 10 centu dzeramnaudu no 99,90 eiro rēķina, ko viņš patiesībā grib pateikt?",
        options: ["Paldies, viss bija ideāli!", "Patiesībā es gribēju būt labsirdīgs", "Tas bija ļoti pasīvi agresīvs žests", "Es aizmirsu maku"],
        answer: 2
    },
    {
        q: "Ko nozīmē frāze: 'Šī būs tikai viena maza glāzīte pirms došanās mājās'?",
        options: ["Tiešām 15 minūtes", "Iespējams, ka rīts sāksies ar kebabu un nožēlu", "Dzeram tikai minerālūdeni", "Taksometrs jau gaida"],
        answer: 1
    },

    // === 3. NEKUSTAMIE ĪPAŠUMI (Nopietnie) ===
    {
        q: "Kas ir 'kadastra vērtība' nekustamajam īpašumam Latvijā?",
        options: ["Īpašuma cena sludinājumu portālā", "Valsts noteikta bāzes vērtība nodokļu aprēķinam", "Māklera komisijas maksa", "Bankas pirmā iemaksa"],
        answer: 1
    },
    {
        q: "Kura ir viena no galvenajām pazīmēm, ka dzīvoklī ir veikta nelikumīga pārbūve?",
        options: ["Svaigi krāsotas sienas", "Nojaukta nesošā siena bez projekta un saskaņojuma", "Jauni aizkari", "Lamināts uz grīdas"],
        answer: 1
    },
    {
        q: "Ko nekustamā īpašuma darījumā nozīmē 'darījuma konts' (escrow)?",
        options: ["Konteineris mantām", "Drošs bankas konts, no kura nauda pārdevējam tiek ieskaitīta tikai pēc īpašuma reģistrācijas Zemesgrāmatā", "Māklera alga", "Avansa maksājums skaidrā naudā"],
        answer: 1
    },
    {
        q: "Kas ir 'servitūts' zemes īpašumam?",
        options: ["Bezmaksas siltums", "Likumiska vai līguma tiesība izmantot citu personu nekustamo īpašumu (piem., ceļu)", "Žoga krāsa", "Pilsētas nodeva par atkritumiem"],
        answer: 1
    },
    {
        q: "Kāds dokuments apstiprina īpašuma tiesības Latvijā?",
        options: ["Rēķins par elektrību", "Zemesgrāmatas nodalījums / apliecība", "Mutiska vienošanās ar kaimiņu", "Īres līgums"],
        answer: 1
    },
    // === 3. NEKUSTAMIE ĪPAŠUMI (Joku) ===
    {
        q: "Ko nekustamo īpašumu sludinājumā patiesībā nozīmē frāze: 'Mājīgs dzīvoklis ar lielisku potenciālu'?",
        options: ["Ievācies un dzīvo", "12 m² liels, ar caurumu sienā un nepieciešams kapitālais remonts", "Kaimiņi ir klusi", "Ļoti lēti komunālie"],
        answer: 1
    },
    {
        q: "Ko sludinājumā nozīmē 'Tikai 5 minūtes līdz centram'?",
        options: ["Ejot ar kājām", "Ar helikopteru bez pretvēja svētdienas rītā", "Ar velosipēdu", "Nav sastrēgumu"],
        answer: 1
    },
    {
        q: "Kāda ir galvenā īpašība dzīvoklim, kas aprakstīts kā 'Saulains un gaišs'?",
        options: ["Vasarā tur ir 38 °C un var cept olas uz palodzes", "Logi vērsti pret kaimiņa žogu", "Nav griestu", "Elektrība ir par brīvu"],
        answer: 0
    },
    {
        q: "Ko mākleris patiesībā domā, kad saka: 'Šo dzīvokli šodien jau skatījās 3 ļoti ieinteresēti pircēji'?",
        options: ["Jāsteidzas!", "Man vajag, lai tu paraksti rokasnaudas līgumu tieši tagad", "Viņi jau nopirka", "Cena tiks pazemināta"],
        answer: 1
    },
    {
        q: "Kurā brīdī vienmēr parādās noslēpumainā kaimiņa urbjmašīna?",
        options: ["Nekad", "Tieši sestdienas rītā plkst. 8:01 vai tad, kad iemidzināts bērns", "Tikai darba dienu pusdienlaikā", "Kad dzīvoklī neviena nav"],
        answer: 1
    },

    // === 4. PAVĀRMĀKSLA (Nopietnie) ===
    {
        q: "Ko kulinārijā nozīmē franču termins 'Mise en place'?",
        options: ["Ēst gatavošana uz uguns", "Visu sastāvdaļu un rīku sagatavošana pirms gatavošanas sākuma", "Gaļas marinēšana", "Trauku mazgāšana pēc vakariņām"],
        answer: 1
    },
    {
        q: "Kas ir 'Maijāra reakcija' (Maillard reaction)?",
        options: ["Sviesta izkušana", "Ķīmiska reakcija starp olbaltumvielām un cukuriem, kas ēdienam dod brūnu garoziņu un garšu", "Ūdens vārīšanās", "Olu baltumu saputošana"],
        answer: 1
    },
    {
        q: "Kā pareizi atdzesēt tikko uzvārītu buljonu, lai tas nesaskābtu?",
        options: ["Atstāt uz plīts uz 2 dienām", "Ātri atdzesēt (piem., auksta ūdens vannā) un likt ledusskapī", "Uzreiz aizvērt ciešu vāku karstā katlā", "Pieliet klāt etiķi"],
        answer: 1
    },
    {
        q: "Kura ir viena no tradicionālās 'Béarnaise' mērces galvenajām garšvielām?",
        options: ["Kanēlis", "Estragons", "Karijs", "Rozmarīns"],
        answer: 1
    },
    {
        q: "Kādam nolūkam pirms cepšanas izmanto dārzeņu 'blanšēšanu'?",
        options: ["Lai tie kļūtu melni", "Lai saglabātu spilgtu krāsu, tekstūru un apturētu enzīmu darbību", "Lai pilnībā izšķīdinātu", "Lai padarītu tos sāļākus"],
        answer: 1
    },
    // === 4. PAVĀRMĀKSLA (Joku) ===
    {
        q: "Kāda ir galvenā sastāvdaļa, kad pavārs saka: 'Es mazliet pielaboju šo recepti'?",
        options: ["Viss ir tieši pēc grāmatas", "Man nebija puses sastāvdaļu, tāpēc sametu iekšā, kas bija ledusskapī", "Nopirku zelta sāli", "Izmantoju tikai garšaugus"],
        answer: 1
    },
    {
        q: "Kas vienmēr notiek, kad tu uz brīdi aizgriezies no plīts, kur vārās piens?",
        options: ["NeKAS nenotiek", "Tas mierīgi uzsilst", "Tas nekavējoties pārvēršas vulkānā un ir pa visu plīti", "Pārvēršas par sieru"],
        answer: 2
    },
    {
        q: "Ko patiesībā nozīmē recepšu teikums: 'Sīpolus apcep līdz zeltainam tonim (apmēram 5 minūtes)'?",
        options: ["Tiešām 5 minūtes", "Vispār kādas 25–30 minūtes, līdz apniks", "Tos jācep cepeškrāsnī", "Tie jāēd jēli"],
        answer: 1
    },
    {
        q: "Kāds ir drošākais veids, kā zināt, vai spageti ir gatavi 'al dente'?",
        options: ["Mest pret sienu un skatīties, vai pielīp (vai vienkārši pagaršot)", "Skaitīt līdz 10", "Pārbaudīt ar termometru", "Nogaidīt, kamēr izzūd ūdens"],
        answer: 0
    },
    {
        q: "Kura ir 'slepenā' sastāvdaļa, kāpēc restorāna ēdiens garšo daudz labāk nekā mājās?",
        options: ["Mīlestība", "Nepiedienīgi liels daudzums sviesta un sāls", "Dārgāki šķīvji", "Klusa mūzika virtuvē"],
        answer: 1
    }
];
let players = {}; // { socketId: { id, name, score, sabotages, answered } }
let currentQuestionIndex = -1;
let gameState = 'lobby'; // lobby | question | reveal | endgame
let questionTimer = null;

function broadcastState() {
    const playerList = Object.values(players).sort((a, b) => b.score - a.score);
    io.emit('state_update', {
        gameState,
        players: playerList,
        questionIndex: currentQuestionIndex,
        totalQuestions: questions.length,
        currentQuestion: gameState === 'question' || gameState === 'reveal' ? {
            q: questions[currentQuestionIndex].q,
            options: questions[currentQuestionIndex].options,
            answer: gameState === 'reveal' ? questions[currentQuestionIndex].answer : null
        } : null
    });
}

io.on('connection', (socket) => {
    console.log('Jauns savienojums:', socket.id);

    // Kad pieslēdzas TV vai telefons, nosūta aktuālo stāvokli
    socket.on('get_state', () => {
        broadcastState();
    });

    // Spēlētājs pievienojas no telefona
    socket.on('join_game', (name) => {
        players[socket.id] = {
            id: socket.id,
            name: (name || 'Spēlētājs').substring(0, 12),
            score: 0,
            sabotages: 1, // Visi sāk ar 1 bezmaksas sabotāžu!
            answered: false,
            lastAnswerCorrect: false
        };
        broadcastState();
    });

    // Sākt spēli (no TV)
    socket.on('start_game', () => {
        if (Object.keys(players).length === 0) return;
        currentQuestionIndex = -1;
        Object.values(players).forEach(p => {
            p.score = 0;
            p.sabotages = 1;
            p.answered = false;
        });
        nextQuestion();
    });

    // Nākamais jautājums
    function nextQuestion() {
        currentQuestionIndex++;
        if (currentQuestionIndex >= questions.length) {
            gameState = 'endgame';
            broadcastState();
            return;
        }
        gameState = 'question';
        Object.values(players).forEach(p => {
            p.answered = false;
            p.lastAnswerCorrect = false;
        });
        broadcastState();

        // Automātiski atklāj atbildi pēc 15 sekundēm
        clearTimeout(questionTimer);
        questionTimer = setTimeout(() => {
            if (gameState === 'question') {
                gameState = 'reveal';
                broadcastState();
            }
        }, 15000);
    }

    socket.on('next_question', () => {
        if (gameState === 'reveal') nextQuestion();
    });

    // Spēlētājs iesniedz atbildi
    socket.on('submit_answer', (optionIndex) => {
        const player = players[socket.id];
        if (!player || gameState !== 'question' || player.answered) return;

        player.answered = true;
        const correct = optionIndex === questions[currentQuestionIndex].answer;
        player.lastAnswerCorrect = correct;

        if (correct) {
            // Ātruma bonuss: jo mazāk cilvēku jau atbildējuši pareizi, jo vairāk punktu
            const correctCount = Object.values(players).filter(p => p.lastAnswerCorrect).length;
            const points = Math.max(100, 300 - (correctCount - 1) * 50);
            player.score += points;

            // Pirmais pareizi atbildējušais saņem +1 Sabotāžu!
            if (correctCount === 1) {
                player.sabotages += 1;
            }
        }

        // Ja visi jau atbildējuši, uzreiz atklājam pareizo atbildi
        const allAnswered = Object.values(players).every(p => p.answered);
        if (allAnswered) {
            clearTimeout(questionTimer);
            gameState = 'reveal';
        }
        broadcastState();
    });

    // SABOTĀŽAS IZMANTOŠANA
    socket.on('use_sabotage', ({ targetId, type }) => {
        const attacker = players[socket.id];
        const target = players[targetId];
        if (!attacker || !target || attacker.sabotages <= 0 || attacker.id === target.id) return;

        attacker.sabotages -= 1;
        
        // Nosūta efektu tieši mērķa telefonam
        io.to(targetId).emit('sabotaged', {
            by: attacker.name,
            type: type // 'flip' | 'blur' | 'shake'
        });

        // Paziņo TV ekrānam, lai parāda animāciju/brīdinājumu
        io.emit('tv_notification', `⚡ ${attacker.name} sabotēja ${target.name}!`);
        broadcastState();
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
        broadcastState();
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveris strādā! Port: ${PORT}`);
    console.log(`TV ekrāns: http://localhost:${PORT}/tv.html`);
    console.log(`Telefons:  http://localhost:${PORT}/phone.html`);
});