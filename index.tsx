import { GoogleGenAI } from "@google/genai";

const suggestionButton = document.getElementById('suggester-button') as HTMLButtonElement;
const moodInput = document.getElementById('mood-input') as HTMLInputElement;
const suggestionResult = document.getElementById('suggestion-result') as HTMLDivElement;

const VALID_CATEGORIES = [
    'Arcade', 'Action', 'Adventure', 'Shooting', 
    'Girl', 'Puzzle', 'Sport', 'Horror', 'Board'
];

const suggestGame = async () => {
    if (!suggestionButton || !moodInput || !suggestionResult) {
        return;
    }

    const mood = moodInput.value.trim();
    if (!mood) {
        moodInput.classList.add('error');
        setTimeout(() => moodInput.classList.remove('error'), 1000);
        suggestionResult.innerHTML = `<p class="error-text">Please enter a mood first.</p>`;
        return;
    }

    suggestionButton.disabled = true;
    suggestionResult.innerHTML = `<p class="loading-text">Thinking...</p>`;

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        const prompt = `Based on this mood, suggest one game category from the following list: ${VALID_CATEGORIES.join(', ')}. Respond with only the category name. Mood: ${mood}`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const category = response.text.trim();
        const isValidCategory = VALID_CATEGORIES.some(c => c.toLowerCase() === category.toLowerCase());

        if (isValidCategory) {
            const categorySlug = category.toLowerCase();
            suggestionResult.innerHTML = `
                <p>Based on your mood, you should try a 
                <a href="${categorySlug}.html">${category}</a> game!
                </p>
            `;
        } else {
            throw new Error('Invalid category returned.');
        }

    } catch (error) {
        console.error("Error fetching game suggestion:", error);
        suggestionResult.innerHTML = `<p class="error-text">Sorry, I couldn't decide. Please try again.</p>`;
    } finally {
        suggestionButton.disabled = false;
    }
};

if (suggestionButton) {
    suggestionButton.addEventListener('click', suggestGame);
}

if (moodInput) {
    moodInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            suggestGame();
        }
    });
}
