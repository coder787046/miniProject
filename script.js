// DOM Elements
const apiUrlInput = document.getElementById('apiUrl');
const fetchBtn = document.getElementById('fetchBtn');
const refreshBtn = document.getElementById('refreshBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const errorMessage = document.getElementById('errorMessage');
const results = document.getElementById('results');
const primaryLocation = document.getElementById('primaryLocation');
const primaryProb = document.getElementById('primaryProb');
const top3Grid = document.getElementById('top3Grid');
const probabilityBars = document.getElementById('probabilityBars');
const timestamp = document.getElementById('timestamp');

// State
let currentApiUrl = '';

// Event Listeners
fetchBtn.addEventListener('click', fetchLocationData);
refreshBtn.addEventListener('click', fetchLocationData);
apiUrlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchLocationData();
    }
});

// Fetch Location Data
async function fetchLocationData() {
    // For now, always use demo data per the user's request.
    // Keep the URL input visible so you can switch to the real endpoint later.
    currentApiUrl = apiUrlInput.value.trim();
    showLoading();

    // Simulate a small loading delay for a smoother UX
    setTimeout(() => {
        try {
            displayResults(DEMO_DATA);
        } catch (err) {
            showError(`Failed to display demo data: ${err.message}`);
        }
    }, 400);

    // If you want to re-enable live fetching later, replace the above block
    // with the original fetch logic below (uncomment and adapt as needed):
    /*
    try {
        const url = apiUrlInput.value.trim();
        if (!url) {
            showError('Please enter a valid API URL');
            return;
        }
        currentApiUrl = url;
        showLoading();
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        displayResults(data);
    } catch (err) {
        showError(`Failed to fetch data: ${err.message}`);
    }
    */
}

// Display Results
function displayResults(data) {
    hideLoading();
    hideError();
    
    // Display primary location
    primaryLocation.textContent = data.location;
    const primaryProbValue = data.probs[data.location];
    primaryProb.textContent = `${(primaryProbValue * 100).toFixed(1)}%`;
    
    // Display top 3 locations
    displayTop3(data.top3);
    
    // Display all probabilities
    displayAllProbabilities(data.probs);
    
    // Update timestamp
    updateTimestamp();
    
    // Show results and refresh button
    results.classList.remove('hidden');
    refreshBtn.classList.remove('hidden');
}

// Display Top 3 Locations
function displayTop3(top3) {
    top3Grid.innerHTML = '';
    
    const ranks = ['1st', '2nd', '3rd'];
    
    top3.forEach((item, index) => {
        const [location, probability] = item;
        
        const card = document.createElement('div');
        card.className = 'location-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <div class="card-rank">${ranks[index]} Place</div>
            <div class="card-location">${location}</div>
            <div class="card-probability">${(probability * 100).toFixed(1)}%</div>
        `;
        
        top3Grid.appendChild(card);
    });
}

// Display All Probabilities
function displayAllProbabilities(probs) {
    probabilityBars.innerHTML = '';
    
    // Sort probabilities in descending order
    const sortedProbs = Object.entries(probs).sort((a, b) => b[1] - a[1]);
    
    sortedProbs.forEach(([location, probability], index) => {
        const item = document.createElement('div');
        item.className = 'probability-item';
        item.style.animationDelay = `${index * 0.05}s`;
        
        const percentage = (probability * 100).toFixed(1);
        
        item.innerHTML = `
            <div class="prob-header">
                <span class="prob-location">${location}</span>
                <span class="prob-value">${percentage}%</span>
            </div>
            <div class="prob-bar">
                <div class="prob-fill" style="width: ${percentage}%"></div>
            </div>
        `;
        
        probabilityBars.appendChild(item);
    });
}

// Update Timestamp
function updateTimestamp() {
    const now = new Date();
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
    };
    timestamp.textContent = `Last updated: ${now.toLocaleDateString('en-US', options)}`;
}

// Show/Hide States
function showLoading() {
    loading.classList.remove('hidden');
    error.classList.add('hidden');
    results.classList.add('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showError(message) {
    hideLoading();
    results.classList.add('hidden');
    error.classList.remove('hidden');
    errorMessage.textContent = message;
}

function hideError() {
    error.classList.add('hidden');
}

// Auto-load demo data if needed (optional)
// You can remove this section if you don't want demo data
function loadDemoData() {
    const demoData = {
        "location": "oatfront",
        "top3": [
            ["oatfront", 0.62],
            ["messdh", 0.13333333333333333],
            ["p1407", 0.13333333333333333]
        ],
        "probs": {
            "messdh": 0.13333333333333333,
            "mini118": 0.03,
            "mini122": 0.04,
            "oatfront": 0.62,
            "oatfront1": 0,
            "p1405": 0.043333333333333335,
            "p1407": 0.13333333333333333
        }
    };
    
    displayResults(demoData);
}

// Uncomment the line below to auto-load demo data on page load
// loadDemoData();
