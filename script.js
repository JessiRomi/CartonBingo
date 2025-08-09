// Definición de los de números para cada columna del bingo
const RANGES = {
    B: { min: 1, max: 15 },
    I: { min: 16, max: 30 },
    N: { min: 31, max: 45 },
    G: { min: 46, max: 60 },
    O: { min: 61, max: 75 }
};

// Referencias a elementos del DOM
const bingoCardEl = document.getElementById('bingo-card');
const newCardButton = document.getElementById('new-card-button');
const checkBingoButton = document.getElementById('check-bingo-button');

// Estado actual del cartón: guarda los números y las casillas marcadas
let currentCardState = null;

//Genera los numeros del cartón
function generateColumnNumbers(range) {
    const numbers = [];
    while (numbers.length < 5) {
        const randomNumber = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
        if (!numbers.includes(randomNumber)) {
            numbers.push(randomNumber);
        }
    }
    return numbers;
}

//Genera la estructura del bingo 
function generateBingoCardData() {
    const cardData = {
        numbers: [],
        marked: []
    };
    const columns = ['B', 'I', 'N', 'G', 'O'];
    
    let allNumbers = [];
    columns.forEach(col => {
        allNumbers = allNumbers.concat(generateColumnNumbers(RANGES[col]));
    });

    // El espacio central es GRATIS
    allNumbers[12] = 'FREE';
    
    cardData.numbers = allNumbers;
    cardData.marked = new Array(25).fill(false);
    
    return cardData;
}

//Renderiza y crea el cartón 
function renderBingoCard(cardState) {
     // Limpia el contenedor antes de volverlo a pintar 
    bingoCardEl.innerHTML = '';
    cardState.numbers.forEach((cellValue, index) => {
        const cell = document.createElement('div');
        cell.classList.add('bingo-cell');
        
        if (cellValue === 'FREE') {
        // Casilla central: estilo de estrella y sin función de click.
            cell.classList.add('free-space');
            cell.textContent = "";
        } else {

        // Celdas numericas, muestran el valor y permite marcarlas con click.  
            cell.textContent = cellValue;
            cell.addEventListener('click', () => markNumber(index));
        }

        if (cardState.marked[index]) {
            cell.classList.add('marked');
        }

        bingoCardEl.appendChild(cell);
    });
}


function markNumber(index) {
    currentCardState.marked[index] = !currentCardState.marked[index];
    saveCardState(currentCardState);
    renderBingoCard(currentCardState); // Volver a renderizar para que los cambios se muestren
}


function checkForBingo() {
    const marked = currentCardState.marked;

    // Verificar filas
    for (let i = 0; i < 5; i++) {
        if (marked.slice(i * 5, i * 5 + 5).every(val => val === true)) {
            return true;
        }
    }

    // Verificar columnas
    for (let i = 0; i < 5; i++) {
        if (marked[i] && marked[i + 5] && marked[i + 10] && marked[i + 15] && marked[i + 20]) {
            return true;
        }
    }

    // Verificar diagonales
    if (marked[0] && marked[6] && marked[12] && marked[18] && marked[24]) {
        return true;
    }
    if (marked[4] && marked[8] && marked[12] && marked[16] && marked[20]) {
        return true;
    }

    return false;
}


function saveCardState(state) {
    localStorage.setItem('bingoCardState', JSON.stringify(state));
}

//Guarda el estado actual del cartón en localStorage.
function loadCardState() {
    const savedState = localStorage.getItem('bingoCardState');
    return savedState ? JSON.parse(savedState) : null;
}


function setupNewCard() {
    currentCardState = generateBingoCardData();
    saveCardState(currentCardState);
    renderBingoCard(currentCardState);
}

// Carga un cartón guardado o crea uno nuevo
window.addEventListener('load', () => {
    const savedState = loadCardState();
    if (savedState) {
        currentCardState = savedState;
        renderBingoCard(currentCardState);
    } else {
        setupNewCard();
    }
});

// Eventos para los botones
newCardButton.addEventListener('click', setupNewCard);
checkBingoButton.addEventListener('click', () => {
    if (checkForBingo()) {
        alert('¡BINGO! ¡Felicitaciones!');
    } else {
        alert('Falta completar el BINGO. ¡Sigue participando!');
    }
});