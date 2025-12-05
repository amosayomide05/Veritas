function showModal(msg) {
    document.getElementById('modalMessage').innerText = msg;
    document.getElementById('customModal').classList.add('active');
}

function closeModal() {
    document.getElementById('customModal').classList.remove('active');
}

const textarea = document.getElementById('inputText');
const wordCountDisplay = document.getElementById('wordCount');

textarea.addEventListener('input', updateWordCount);

function updateWordCount() {
    const text = textarea.value;
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    wordCountDisplay.innerText = words + ' WORDS';
    return words;
}

async function pasteText() {
    try {
        const text = await navigator.clipboard.readText();
        textarea.value = text;
        updateWordCount();
    } catch (err) {
        showModal('Clipboard access denied');
    }
}

function clearText() {
    textarea.value = '';
    updateWordCount();
    document.getElementById('resultsArea').classList.remove('active');
    document.getElementById('highlightContainer').style.display = 'none';
}

async function analyze() {
    const text = textarea.value;
    const words = updateWordCount();
    
    if (words < 50) {
        showModal('INSUFFICIENT DATA. Minimum 50 words required for accurate pattern recognition.');
        return;
    }
    
    const btn = document.getElementById('analyzeBtn');
    const container = document.getElementById('inputContainer');
    
    btn.disabled = true;
    btn.innerText = 'SCANNING...';
    container.classList.add('scanning');
    
    try {
        const response = await fetch('/detect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error || 'Scan failed');
        }

        const jsonResponse = await response.json();
        renderResults(jsonResponse);
    } catch (e) {
        console.error(e);
        showModal('ERROR: ' + e.message);
    } finally {
        btn.disabled = false;
        btn.innerText = 'INITIATE SCAN';
        container.classList.remove('scanning');
    }
}

function renderResults(data) {
    const resultsArea = document.getElementById('resultsArea');
    const aiScore = document.getElementById('aiScore');
    const humanScore = document.getElementById('humanScore');
    const verdict = document.getElementById('verdict');
    const lang = document.getElementById('lang');
    const scanId = document.getElementById('scanId');
    
    resultsArea.classList.add('active');
    
    const aiProb = data.scan.ai_probability;
    aiScore.innerText = aiProb + '%';
    humanScore.innerText = data.scan.human_probability + '%';
    verdict.innerText = data.scan.classification.toUpperCase();
    lang.innerText = data.scan.detected_language.toUpperCase();
    scanId.innerText = data.id;

    if (aiProb > 50) {
        aiScore.style.color = 'var(--accent)';
        verdict.style.color = 'var(--accent)';
    } else {
        aiScore.style.color = 'var(--success)';
        verdict.style.color = 'var(--success)';
    }
    
    const highlightContainer = document.getElementById('highlightContainer');
    highlightContainer.style.display = 'block';
    
    let processedText = data.content.full_text;
    const highlights = (data.content.flagged_fragments || []).sort((a, b) => b.length - a.length);
    let safeText = escapeHtml(processedText);
    
    highlights.forEach(sentence => {
        if (!sentence) return;
        const safeSentence = escapeHtml(sentence);
        safeText = safeText.split(safeSentence).join('<span class="ai-highlight">' + safeSentence + '</span>');
    });
    
    highlightContainer.innerHTML = '<h3>ANALYSIS MAP</h3><br>' + safeText;
    resultsArea.scrollIntoView({ behavior: 'smooth' });
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
