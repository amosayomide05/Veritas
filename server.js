const http = require('http');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const server = http.createServer(async (req, res) => {
    if (req.method === 'GET') {
        let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
        const extname = path.extname(filePath);
        let contentType = 'text/html';

        switch (extname) {
            case '.js':
                contentType = 'text/javascript';
                break;
            case '.css':
                contentType = 'text/css';
                break;
        }

        fs.readFile(filePath, (err, content) => {
            if (err) {
                if (err.code == 'ENOENT') {
                    res.writeHead(404);
                    res.end('Not Found');
                } else {
                    res.writeHead(500);
                    res.end('Server Error');
                }
            } else {
                res.writeHead(200, { 'Content-Type': contentType });
                res.end(content, 'utf-8');
            }
        });
    } else if (req.method === 'POST' && req.url === '/detect') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', async () => {
            try {
                const { text } = JSON.parse(body);
                
                if (!text) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'No text provided' }));
                    return;
                }

                const wordCount = text.trim().split(/\s+/).filter(w => w.length > 0).length;
                if (wordCount < 50) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Minimum 50 words required' }));
                    return;
                }
                
                const limit = 10000; 
                const chunks = [];
                if (text.length <= limit) {
                    chunks.push(text);
                } else {
                    let remaining = text;
                    while (remaining.length > limit) {
                        let splitIndex = remaining.lastIndexOf('.', limit);
                        if (splitIndex === -1) splitIndex = remaining.lastIndexOf('\n', limit);
                        if (splitIndex === -1) splitIndex = remaining.lastIndexOf(' ', limit);
                        if (splitIndex === -1) splitIndex = limit;
                        chunks.push(remaining.substring(0, splitIndex + 1));
                        remaining = remaining.substring(splitIndex + 1);
                    }
                    if (remaining) chunks.push(remaining);
                }

                const promises = chunks.map(chunk => 
                    axios.post('https://api.zerogpt.com/api/detect/detectText', {
                        input_text: chunk
                    }, {
                        headers: {
                            authority: 'api.zerogpt.com',
                            origin: 'https://www.zerogpt.com',
                            referer: 'https://www.zerogpt.com/',
                            'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
                        }
                    })
                );
                
                const responses = await Promise.all(promises);
                
                const merged = {
                    sentences: [],
                    h: [],
                    hi: [],
                    textWords: 0,
                    aiWords: 0,
                    fakePercentage: 0,
                    isHuman: 0,
                    originalParagraph: '',
                    feedback: '',
                    detected_language: 'en'
                };

                responses.forEach(res => {
                    const d = res.data.data;
                    if (!d) return;
                    merged.sentences.push(...(d.sentences || []));
                    merged.h.push(...(d.h || []));
                    merged.hi.push(...(d.hi || []));
                    merged.textWords += (d.textWords || 0);
                    merged.aiWords += (d.aiWords || 0);
                    merged.originalParagraph += (d.originalParagraph || '');
                });

                if (merged.textWords > 0) {
                    merged.fakePercentage = (merged.aiWords / merged.textWords) * 100;
                    merged.isHuman = 100 - merged.fakePercentage;
                }
                
                merged.fakePercentage = Math.round(merged.fakePercentage * 100) / 100;
                merged.isHuman = Math.round(merged.isHuman * 100) / 100;

                if (merged.fakePercentage < 20) merged.feedback = "Human Written";
                else if (merged.fakePercentage < 50) merged.feedback = "Likely Human";
                else merged.feedback = "AI Generated";

                const uniqueResponse = {
                    id: Math.random().toString(36).substring(2, 15).toUpperCase(),
                    timestamp: new Date().toISOString(),
                    scan: {
                        ai_probability: merged.fakePercentage,
                        human_probability: merged.isHuman,
                        classification: merged.feedback,
                        detected_language: merged.detected_language
                    },
                    content: {
                        full_text: merged.originalParagraph,
                        flagged_fragments: merged.h,
                        stats: {
                            total_words: merged.textWords,
                            ai_words: merged.aiWords
                        }
                    }
                };

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(uniqueResponse));

            } catch (error) {
                console.error(error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Internal Server Error' }));
            }
        });
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Veritas Server running at http://0.0.0.0:${PORT}`);
});
