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
    {
        q: "Kura planēta ir tuvākā Saulei?",
        options: ["Venera", "Merkurs", "Marss", "Zeme"],
        answer: 1
    },
    {
        q: "Kurā gadā Latvija atguva neatkarību?",
        options: ["1989", "1990", "1991", "1993"],
        answer: 2
    },
    {
        q: "Cik hromosomu ir veselam cilvēkam?",
        options: ["42", "44", "46", "48"],
        answer: 2
    },
    {
        q: "Kura ir pasaulē garākā upe?",
        options: ["Nīla", "Amazone", "Jandzi", "Misisipi"],
        answer: 0
    },
    {
        q: "Kāds ir ķīmiskā elementa 'Au' nosaukums?",
        options: ["Sudrabs", "Alumīnijs", "Varš", "Zelts"],
        answer: 3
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