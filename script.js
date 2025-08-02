// HoroscopeAI - AI-Powered Horoscope Interpreter
// Main JavaScript functionality

class HoroscopeAI {
    constructor() {
        this.selectedSign = null;
        this.selectedAnalysisType = null;
        this.initializeApp();
    }

    initializeApp() {
        this.bindEvents();
        this.createStars();
        this.initializeTheme();
        this.loadZodiacCharacteristics();
    }

    bindEvents() {
        // Burç seçimi
        document.querySelectorAll('.zodiac-card').forEach(card => {
            card.addEventListener('click', (e) => this.selectZodiacSign(e));
        });

        // Analiz türü seçimi
        document.querySelectorAll('.analysis-card').forEach(card => {
            card.addEventListener('click', (e) => this.selectAnalysisType(e));
        });

        // Butonlar
        const calculateRisingBtn = document.getElementById('calculateRisingBtn');
        const analyzeCompatibilityBtn = document.getElementById('analyzeCompatibilityBtn');
        const newAnalysisBtn = document.getElementById('newAnalysisBtn');
        const shareResultBtn = document.getElementById('shareResultBtn');
        const themeToggleBtn = document.getElementById('themeToggleBtn');

        if (calculateRisingBtn) calculateRisingBtn.addEventListener('click', () => this.calculateRising());
        if (analyzeCompatibilityBtn) analyzeCompatibilityBtn.addEventListener('click', () => this.analyzeCompatibility());
        if (newAnalysisBtn) newAnalysisBtn.addEventListener('click', () => this.newAnalysis());
        if (shareResultBtn) shareResultBtn.addEventListener('click', () => this.shareResult());
        if (themeToggleBtn) themeToggleBtn.addEventListener('click', () => this.toggleTheme());

        // Tab sistemi
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e));
        });
    }

    createStars() {
        const starsContainer = document.querySelector('.stars');
        for (let i = 0; i < 100; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.animationDelay = Math.random() * 3 + 's';
            starsContainer.appendChild(star);
        }
    }

    initializeTheme() {
        const savedTheme = localStorage.getItem('horoscope_theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('horoscope_theme', newTheme);
        this.updateThemeIcon(newTheme);
    }

    updateThemeIcon(theme) {
        const icon = document.querySelector('.theme-toggle-btn i');
        if (icon) {
            icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }

    selectZodiacSign(event) {
        // Önceki seçimi temizle
        document.querySelectorAll('.zodiac-card').forEach(card => {
            card.classList.remove('selected');
        });

        // Yeni seçimi işaretle
        const card = event.currentTarget;
        card.classList.add('selected');
        this.selectedSign = card.dataset.sign;

        // Analiz türü seçimini göster
        setTimeout(() => {
            document.getElementById('analysisTypeSection').style.display = 'block';
            document.getElementById('analysisTypeSection').scrollIntoView({ behavior: 'smooth' });
        }, 300);
    }

    selectAnalysisType(event) {
        const card = event.currentTarget;
        this.selectedAnalysisType = card.dataset.type;

        // Özel formları göster
        this.hideAllForms();
        
        if (this.selectedAnalysisType === 'rising') {
            document.getElementById('risingFormSection').style.display = 'block';
            document.getElementById('risingFormSection').scrollIntoView({ behavior: 'smooth' });
        } else if (this.selectedAnalysisType === 'compatibility') {
            document.getElementById('compatibilityFormSection').style.display = 'block';
            document.getElementById('compatibilityFormSection').scrollIntoView({ behavior: 'smooth' });
        } else {
            // Direk analiz yap
            this.performAnalysis();
        }
    }

    hideAllForms() {
        document.getElementById('risingFormSection').style.display = 'none';
        document.getElementById('compatibilityFormSection').style.display = 'none';
    }

    async performAnalysis() {
        if (!this.selectedSign || !this.selectedAnalysisType) {
            this.showError('Lütfen burç ve analiz türü seçin.');
            return;
        }

        this.showLoading(true);
        this.hideResults();

        try {
            const analysis = await this.callGemini();
            this.displayAnalysis(analysis);
        } catch (error) {
            console.error('AI Analysis Error:', error);
            const fallbackAnalysis = this.generateFallbackAnalysis();
            this.displayAnalysis(fallbackAnalysis);
            this.showError('AI servisi geçici olarak kullanılamıyor. Yerel analiz kullanıldı.');
        } finally {
            this.showLoading(false);
        }
    }

    async calculateRising() {
        const birthDate = document.getElementById('birthDate').value;
        const birthTime = document.getElementById('birthTime').value;
        const birthPlace = document.getElementById('birthPlace').value;

        if (!birthDate || !birthTime || !birthPlace) {
            this.showError('Lütfen tüm doğum bilgilerini girin.');
            return;
        }

        this.selectedAnalysisType = 'rising';
        this.showLoading(true);
        this.hideResults();

        try {
            const analysis = await this.callGeminiForRising(birthDate, birthTime, birthPlace);
            this.displayAnalysis(analysis);
        } catch (error) {
            console.error('Rising Calculation Error:', error);
            const fallbackAnalysis = this.generateRisingFallback(birthDate, birthTime);
            this.displayAnalysis(fallbackAnalysis);
            this.showError('AI servisi geçici olarak kullanılamıyor. Yerel hesaplama kullanıldı.');
        } finally {
            this.showLoading(false);
        }
    }

    async analyzeCompatibility() {
        const partnerSign = document.getElementById('partnerSign').value;

        if (!partnerSign) {
            this.showError('Lütfen partner burcunu seçin.');
            return;
        }

        this.selectedAnalysisType = 'compatibility';
        this.showLoading(true);
        this.hideResults();

        try {
            const analysis = await this.callGeminiForCompatibility(partnerSign);
            this.displayAnalysis(analysis);
        } catch (error) {
            console.error('Compatibility Analysis Error:', error);
            const fallbackAnalysis = this.generateCompatibilityFallback(partnerSign);
            this.displayAnalysis(fallbackAnalysis);
            this.showError('AI servisi geçici olarak kullanılamıyor. Yerel analiz kullanıldı.');
        } finally {
            this.showLoading(false);
        }
    }

    async callGemini() {
        const apiKey = this.getApiKey();
        if (!apiKey) {
            throw new Error('API anahtarı bulunamadı');
        }

        const prompt = this.generatePrompt();

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 1000
                }
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        const aiResponse = data.candidates[0].content.parts[0].text;
        
        try {
            const analysis = JSON.parse(aiResponse);
            return analysis;
        } catch (parseError) {
            return this.parseAIResponse(aiResponse);
        }
    }

    async callGeminiForRising(birthDate, birthTime, birthPlace) {
        const apiKey = this.getApiKey();
        const prompt = `Sen deneyimli bir astrologsun. Aşağıdaki doğum bilgilerine göre yükselen burç hesapla ve analiz et.

Doğum Tarihi: ${birthDate}
Doğum Saati: ${birthTime}
Doğum Yeri: ${birthPlace}
Ana Burç: ${this.getZodiacName(this.selectedSign)}

Yükselen burcunu hesapla ve şu JSON formatında yanıt ver:
{
  "general": "Yükselen burcun genel açıklaması ve kişiliğe etkisi",
  "rising_sign": "hesaplanan_yukselen_burc",
  "rising_symbol": "burç_sembolü",
  "features": ["özellik1", "özellik2", "özellik3"],
  "advice": ["tavsiye1", "tavsiye2", "tavsiye3"]
}

Sadece JSON yanıtı ver, başka metin ekleme.`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 800
                }
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        const aiResponse = data.candidates[0].content.parts[0].text;
        
        try {
            return JSON.parse(aiResponse);
        } catch (parseError) {
            return this.parseAIResponse(aiResponse);
        }
    }

    async callGeminiForCompatibility(partnerSign) {
        const apiKey = this.getApiKey();
        const prompt = `Sen deneyimli bir astrologsun. ${this.getZodiacName(this.selectedSign)} ve ${this.getZodiacName(partnerSign)} burçları arasındaki uyumluluğu analiz et.

Şu JSON formatında yanıt ver:
{
  "general": "İki burç arasındaki genel uyumluluk analizi",
  "compatibility_score": 85,
  "features": ["uyumluluk_özelliği1", "uyumluluk_özelliği2", "uyumluluk_özelliği3"],
  "advice": ["ilişki_tavsiyesi1", "ilişki_tavsiyesi2", "ilişki_tavsiyesi3"],
  "strengths": ["güçlü_yön1", "güçlü_yön2"],
  "challenges": ["zorluk1", "zorluk2"]
}

Sadece JSON yanıtı ver, başka metin ekleme.`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 800
                }
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        const aiResponse = data.candidates[0].content.parts[0].text;
        
        try {
            return JSON.parse(aiResponse);
        } catch (parseError) {
            return this.parseAIResponse(aiResponse);
        }
    }

    generatePrompt() {
        const zodiacName = this.getZodiacName(this.selectedSign);
        const today = new Date().toLocaleDateString('tr-TR');
        
        let prompt = `Sen deneyimli bir astrolog ve burç uzmanısın. ${zodiacName} burcu için `;
        
        switch (this.selectedAnalysisType) {
            case 'daily':
                prompt += `${today} tarihli günlük burç yorumu yap.`;
                break;
            case 'weekly':
                prompt += `bu hafta için detaylı haftalık analiz yap.`;
                break;
            case 'personality':
                prompt += `detaylı kişilik analizi yap.`;
                break;
            case 'career':
                prompt += `kariyer ve iş hayatı rehberi hazırla.`;
                break;
            default:
                prompt += `genel burç analizi yap.`;
        }

        prompt += `\n\nŞu JSON formatında yanıt ver:
{
  "general": "Ana analiz metni (3-4 cümle, etkileyici ama gerçekçi)",
  "features": ["özellik1", "özellik2", "özellik3", "özellik4"],
  "advice": ["tavsiye1", "tavsiye2", "tavsiye3"]
}

Sadece JSON yanıtı ver, başka metin ekleme. Türkçe kullan.`;

        return prompt;
    }

    getApiKey() {
        let apiKey = localStorage.getItem('gemini_api_key');
        
        if (!apiKey) {
            apiKey = 'AIzaSyBVw74strP2XugSGV2AMGF6-Y2HRDQVNWs';
            localStorage.setItem('gemini_api_key', apiKey);
        }
        
        return apiKey;
    }

    parseAIResponse(aiResponse) {
        try {
            const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const jsonStr = jsonMatch[0];
                return JSON.parse(jsonStr);
            }
        } catch (e) {
            console.log('JSON extraction failed:', e);
        }
        
        return this.generateFallbackAnalysis();
    }

    generateFallbackAnalysis() {
        const zodiacData = this.getZodiacData(this.selectedSign);
        
        return {
            general: `${this.getZodiacName(this.selectedSign)} burcu için ${this.getAnalysisTypeName()} analizi. ${zodiacData.description}`,
            features: zodiacData.features,
            advice: zodiacData.advice
        };
    }

    generateRisingFallback(birthDate, birthTime) {
        const risingSign = this.calculateSimpleRising(birthDate, birthTime);
        const risingData = this.getZodiacData(risingSign);
        
        return {
            general: `Doğum bilgilerinize göre yükselen burcunuz ${this.getZodiacName(risingSign)}. ${risingData.description}`,
            rising_sign: this.getZodiacName(risingSign),
            rising_symbol: this.getZodiacSymbol(risingSign),
            features: risingData.features,
            advice: risingData.advice
        };
    }

    generateCompatibilityFallback(partnerSign) {
        const compatibility = this.calculateCompatibility(this.selectedSign, partnerSign);
        
        return {
            general: `${this.getZodiacName(this.selectedSign)} ve ${this.getZodiacName(partnerSign)} arasındaki uyumluluk analizi.`,
            compatibility_score: compatibility.score,
            features: compatibility.features,
            advice: compatibility.advice,
            strengths: compatibility.strengths,
            challenges: compatibility.challenges
        };
    }

    calculateSimpleRising(birthDate, birthTime) {
        // Basit yükselen hesaplama (gerçek hesaplama çok karmaşık)
        const date = new Date(birthDate + 'T' + birthTime);
        const hour = date.getHours();
        const month = date.getMonth() + 1;
        
        const risingIndex = (hour + month) % 12;
        const signs = ['koc', 'boga', 'ikizler', 'yengec', 'aslan', 'basak', 'terazi', 'akrep', 'yay', 'oglak', 'kova', 'balik'];
        
        return signs[risingIndex];
    }

    calculateCompatibility(sign1, sign2) {
        const compatibilityMatrix = {
            'koc': { 'aslan': 90, 'yay': 85, 'ikizler': 80, 'kova': 75, 'terazi': 70 },
            'boga': { 'basak': 90, 'oglak': 85, 'yengec': 80, 'balik': 75, 'akrep': 70 },
            'ikizler': { 'terazi': 90, 'kova': 85, 'koc': 80, 'aslan': 75, 'yay': 70 },
            'yengec': { 'akrep': 90, 'balik': 85, 'boga': 80, 'basak': 75, 'oglak': 70 },
            'aslan': { 'yay': 90, 'koc': 85, 'ikizler': 80, 'terazi': 75, 'kova': 70 },
            'basak': { 'oglak': 90, 'boga': 85, 'yengec': 80, 'akrep': 75, 'balik': 70 },
            'terazi': { 'kova': 90, 'ikizler': 85, 'aslan': 80, 'yay': 75, 'koc': 70 },
            'akrep': { 'balik': 90, 'yengec': 85, 'basak': 80, 'oglak': 75, 'boga': 70 },
            'yay': { 'koc': 90, 'aslan': 85, 'terazi': 80, 'kova': 75, 'ikizler': 70 },
            'oglak': { 'boga': 90, 'basak': 85, 'akrep': 80, 'balik': 75, 'yengec': 70 },
            'kova': { 'ikizler': 90, 'terazi': 85, 'yay': 80, 'koc': 75, 'aslan': 70 },
            'balik': { 'yengec': 90, 'akrep': 85, 'oglak': 80, 'boga': 75, 'basak': 70 }
        };

        const score = compatibilityMatrix[sign1]?.[sign2] || compatibilityMatrix[sign2]?.[sign1] || 60;
        
        return {
            score: score,
            features: [`%${score} uyumluluk oranı`, 'Güçlü duygusal bağ', 'Ortak değerler'],
            advice: ['Açık iletişim kurun', 'Farklılıklarınızı kabul edin', 'Birlikte zaman geçirin'],
            strengths: ['Karşılıklı anlayış', 'Destekleyici ilişki'],
            challenges: ['Farklı yaklaşımlar', 'İletişim engelleri']
        };
    }

    displayAnalysis(analysis) {
        // Sonuçları göster
        document.getElementById('resultsSection').style.display = 'block';
        document.getElementById('resultsSection').classList.add('fade-in');
        
        // Başlığı güncelle
        const title = this.getAnalysisTypeName() + ' Tamamlandı';
        document.getElementById('resultsTitle').textContent = title;
        
        // Genel yorumu göster
        document.getElementById('generalInterpretation').textContent = analysis.general;
        
        // Özellikleri göster
        if (analysis.features) {
            const featuresList = document.getElementById('featuresList');
            featuresList.innerHTML = '<ul class="features-list">' + 
                analysis.features.map(feature => `<li>${feature}</li>`).join('') + 
                '</ul>';
        }
        
        // Tavsiyeleri göster
        if (analysis.advice) {
            const adviceList = document.getElementById('adviceList');
            adviceList.innerHTML = '<ul class="advice-list">' + 
                analysis.advice.map(advice => `<li>${advice}</li>`).join('') + 
                '</ul>';
        }
        
        // Özel kartları göster
        this.showSpecialCards(analysis);
        
        // Sonuçlara kaydır
        setTimeout(() => {
            document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
        }, 300);
    }

    showSpecialCards(analysis) {
        // Tüm özel kartları gizle
        document.getElementById('compatibilityCard').style.display = 'none';
        document.getElementById('risingCard').style.display = 'none';
        
        if (this.selectedAnalysisType === 'compatibility' && analysis.compatibility_score) {
            const compatibilityCard = document.getElementById('compatibilityCard');
            compatibilityCard.style.display = 'block';
            
            const resultHtml = `
                <div class="compatibility-result">
                    <div class="compatibility-score">${analysis.compatibility_score}%</div>
                    <p><strong>Güçlü Yönler:</strong> ${analysis.strengths?.join(', ') || 'Uyumlu karakterler'}</p>
                    <p><strong>Zorluklar:</strong> ${analysis.challenges?.join(', ') || 'Farklı yaklaşımlar'}</p>
                </div>
            `;
            
            document.getElementById('compatibilityResult').innerHTML = resultHtml;
        }
        
        if (this.selectedAnalysisType === 'rising' && analysis.rising_sign) {
            const risingCard = document.getElementById('risingCard');
            risingCard.style.display = 'block';
            
            const resultHtml = `
                <div class="rising-result">
                    <div class="rising-sign">
                        <span class="zodiac-symbol">${analysis.rising_symbol || '⭐'}</span>
                        <span>${analysis.rising_sign}</span>
                    </div>
                    <p>Yükselen burcunuz kişiliğinizin dış yansımasını ve ilk izleniminizi belirler.</p>
                </div>
            `;
            
            document.getElementById('risingResult').innerHTML = resultHtml;
        }
    }

    showLoading(show) {
        const loadingSection = document.getElementById('loadingSection');
        if (show) {
            loadingSection.style.display = 'block';
            this.animateLoadingText();
        } else {
            loadingSection.style.display = 'none';
        }
    }

    animateLoadingText() {
        const texts = [
            'AI yıldızları analiz ediyor...',
            'Burç özellikleriniz hesaplanıyor...',
            'Kozmik enerjiler değerlendiriliyor...',
            'Kişisel analiz hazırlanıyor...'
        ];
        
        let index = 0;
        const loadingText = document.getElementById('loadingText');
        
        const interval = setInterval(() => {
            if (document.getElementById('loadingSection').style.display === 'none') {
                clearInterval(interval);
                return;
            }
            
            loadingText.textContent = texts[index];
            index = (index + 1) % texts.length;
        }, 1500);
    }

    hideResults() {
        document.getElementById('resultsSection').style.display = 'none';
    }

    newAnalysis() {
        // Seçimleri temizle
        this.selectedSign = null;
        this.selectedAnalysisType = null;
        
        // Kartları temizle
        document.querySelectorAll('.zodiac-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Bölümleri gizle
        document.getElementById('analysisTypeSection').style.display = 'none';
        this.hideAllForms();
        this.hideResults();
        
        // Üste kaydır
        document.querySelector('.zodiac-selection-section').scrollIntoView({ behavior: 'smooth' });
    }

    shareResult() {
        const title = `HoroscopeAI - ${this.getZodiacName(this.selectedSign)} ${this.getAnalysisTypeName()}`;
        const url = window.location.href;
        
        if (navigator.share) {
            navigator.share({
                title: title,
                text: 'AI destekli burç analizimi gör!',
                url: url
            });
        } else {
            // Fallback: URL'yi kopyala
            navigator.clipboard.writeText(url).then(() => {
                this.showSuccess('Link kopyalandı!');
            });
        }
    }

    switchTab(event) {
        const tabName = event.target.dataset.tab;
        
        // Tüm tab butonlarını pasif yap
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Tüm tab içeriklerini gizle
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.remove('active');
        });
        
        // Seçili tab'ı aktif yap
        event.target.classList.add('active');
        document.getElementById(tabName).classList.add('active');
    }

    loadZodiacCharacteristics() {
        const characteristicsGrid = document.querySelector('#characteristics .characteristics-grid');
        if (!characteristicsGrid) return;
        
        const zodiacSigns = [
            'koc', 'boga', 'ikizler', 'yengec', 'aslan', 'basak',
            'terazi', 'akrep', 'yay', 'oglak', 'kova', 'balik'
        ];
        
        characteristicsGrid.innerHTML = zodiacSigns.map(sign => {
            const data = this.getZodiacData(sign);
            return `
                <div class="element-card">
                    <h3>${this.getZodiacSymbol(sign)} ${this.getZodiacName(sign)}</h3>
                    <p><strong>Element:</strong> ${data.element}</p>
                    <p><strong>Gezegen:</strong> ${data.planet}</p>
                    <span>${data.traits}</span>
                </div>
            `;
        }).join('');
    }

    getZodiacName(sign) {
        const names = {
            'koc': 'Koç',
            'boga': 'Boğa',
            'ikizler': 'İkizler',
            'yengec': 'Yengeç',
            'aslan': 'Aslan',
            'basak': 'Başak',
            'terazi': 'Terazi',
            'akrep': 'Akrep',
            'yay': 'Yay',
            'oglak': 'Oğlak',
            'kova': 'Kova',
            'balik': 'Balık'
        };
        return names[sign] || sign;
    }

    getZodiacSymbol(sign) {
        const symbols = {
            'koc': '♈',
            'boga': '♉',
            'ikizler': '♊',
            'yengec': '♋',
            'aslan': '♌',
            'basak': '♍',
            'terazi': '♎',
            'akrep': '♏',
            'yay': '♐',
            'oglak': '♑',
            'kova': '♒',
            'balik': '♓'
        };
        return symbols[sign] || '⭐';
    }

    getAnalysisTypeName() {
        const types = {
            'daily': 'Günlük Burç Yorumu',
            'weekly': 'Haftalık Analiz',
            'compatibility': 'Uyumluluk Analizi',
            'personality': 'Kişilik Analizi',
            'rising': 'Yükselen Hesaplama',
            'career': 'Kariyer Rehberi'
        };
        return types[this.selectedAnalysisType] || 'Burç Analizi';
    }

    getZodiacData(sign) {
        const data = {
            'koc': {
                element: 'Ateş',
                planet: 'Mars',
                traits: 'Lider, cesur, enerjik',
                description: 'Doğal liderlik özellikleriniz ve cesur yaklaşımınız sizi öne çıkarıyor.',
                features: ['Güçlü liderlik', 'Yüksek enerji', 'Cesur kararlar', 'Hızlı hareket'],
                advice: ['Sabırlı olmaya çalışın', 'Başkalarını dinleyin', 'Planlı hareket edin']
            },
            'boga': {
                element: 'Toprak',
                planet: 'Venüs',
                traits: 'Kararlı, güvenilir, pratik',
                description: 'Kararlılığınız ve güvenilirliğiniz çevrenizdeki insanlar için büyük değer.',
                features: ['Güçlü kararlılık', 'Yüksek güvenilirlik', 'Pratik zeka', 'Maddi başarı'],
                advice: ['Değişime açık olun', 'Esneklik gösterin', 'Yeni deneyimlere açılın']
            },
            'ikizler': {
                element: 'Hava',
                planet: 'Merkür',
                traits: 'Zeki, iletişimci, çok yönlü',
                description: 'İletişim beceriniz ve çok yönlü zekânız sizi sosyal ortamlarda popüler yapıyor.',
                features: ['Güçlü iletişim', 'Hızlı öğrenme', 'Çok yönlülük', 'Sosyal beceri'],
                advice: ['Odaklanmaya çalışın', 'Derinlemesine düşünün', 'Kararlılık gösterin']
            },
            'yengec': {
                element: 'Su',
                planet: 'Ay',
                traits: 'Duygusal, koruyucu, sezgisel',
                description: 'Güçlü sezgileriniz ve koruyucu doğanız sizi değerli bir arkadaş yapıyor.',
                features: ['Güçlü sezgi', 'Koruyucu doğa', 'Duygusal zeka', 'Aile bağlılığı'],
                advice: ['Duygularınızı kontrol edin', 'Dışa açılın', 'Güven verin']
            },
            'aslan': {
                element: 'Ateş',
                planet: 'Güneş',
                traits: 'Gururlu, yaratıcı, cömert',
                description: 'Doğal karizmanız ve yaratıcılığınız sizi merkez noktası yapıyor.',
                features: ['Güçlü karizma', 'Yaratıcı zeka', 'Cömert kalp', 'Liderlik'],
                advice: ['Alçakgönüllü olun', 'Başkalarını dinleyin', 'Ego kontrolü yapın']
            },
            'basak': {
                element: 'Toprak',
                planet: 'Merkür',
                traits: 'Mükemmeliyetçi, analitik, hizmet odaklı',
                description: 'Detaycı yaklaşımınız ve analitik zekânız sizi başarıya götürüyor.',
                features: ['Detay odaklılık', 'Analitik düşünce', 'Mükemmeliyetçilik', 'Hizmet ruhu'],
                advice: ['Mükemmeliyetçiliği bırakın', 'Kendinizi affetmeyi öğrenin', 'Rahatlamaya çalışın']
            },
            'terazi': {
                element: 'Hava',
                planet: 'Venüs',
                traits: 'Dengeli, adil, diplomatik',
                description: 'Adalet duygunuz ve diplomatik yaklaşımınız sizi aranan kişi yapıyor.',
                features: ['Güçlü adalet duygusu', 'Diplomatik beceri', 'Estetik anlayış', 'Denge arayışı'],
                advice: ['Kararlı olun', 'Kendi ihtiyaçlarınızı ihmal etmeyin', 'Net tavır alın']
            },
            'akrep': {
                element: 'Su',
                planet: 'Mars/Plüton',
                traits: 'Yoğun, gizemli, dönüştürücü',
                description: 'Derin sezgileriniz ve dönüştürücü gücünüz sizi etkili kılıyor.',
                features: ['Derin sezgi', 'Güçlü irade', 'Dönüştürücü enerji', 'Gizem'],
                advice: ['Güven verin', 'Açık olun', 'Kontrolü bırakmayı öğrenin']
            },
            'yay': {
                element: 'Ateş',
                planet: 'Jüpiter',
                traits: 'Özgür, iyimser, maceracı',
                description: 'İyimserliğiniz ve macera sevginiz sizi ilham verici yapıyor.',
                features: ['Güçlü iyimserlik', 'Macera ruhu', 'Özgürlük sevgisi', 'Felsefik düşünce'],
                advice: ['Sorumluluk alın', 'Detaylara dikkat edin', 'Sabırlı olun']
            },
            'oglak': {
                element: 'Toprak',
                planet: 'Satürn',
                traits: 'Disiplinli, hırslı, sorumlu',
                description: 'Disiplininiz ve hırsınız sizi uzun vadeli başarıya götürüyor.',
                features: ['Güçlü disiplin', 'Yüksek hırs', 'Sorumluluk bilinci', 'Uzun vadeli düşünce'],
                advice: ['Esnek olun', 'Eğlenmeyi unutmayın', 'Duygularınızı ifade edin']
            },
            'kova': {
                element: 'Hava',
                planet: 'Satürn/Uranüs',
                traits: 'Özgün, insancıl, vizyoner',
                description: 'Özgün düşünceleriniz ve insancıl yaklaşımınız sizi özel kılıyor.',
                features: ['Özgün düşünce', 'İnsancıl yaklaşım', 'Vizyoner bakış', 'Teknoloji sevgisi'],
                advice: ['Duygusal bağ kurun', 'Geleneklere saygı gösterin', 'Yakın ilişkiler kurun']
            },
            'balik': {
                element: 'Su',
                planet: 'Jüpiter/Neptün',
                traits: 'Sezgisel, yaratıcı, empatik',
                description: 'Güçlü sezgileriniz ve empatik doğanız sizi anlayışlı yapıyor.',
                features: ['Güçlü sezgi', 'Yüksek empati', 'Yaratıcı hayal gücü', 'Ruhsal derinlik'],
                advice: ['Gerçekçi olun', 'Sınır koyun', 'Kendinizi koruyun']
            }
        };
        
        return data[sign] || data['koc'];
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.textContent = message;
        
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
            successDiv.remove();
        }, 3000);
    }
}

// Uygulamayı başlat
document.addEventListener('DOMContentLoaded', () => {
    new HoroscopeAI();
});