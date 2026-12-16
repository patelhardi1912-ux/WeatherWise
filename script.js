
// ====================================
// WEATHERWISE
// ====================================

// HTML elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const message = document.getElementById("message");
const locationResults = document.getElementById("locationResults");

const cityName = document.getElementById("cityName");
const dateElement = document.getElementById("date");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");

const forecastContainer = document.getElementById("forecastContainer");

// ====================================
// WEATHER ICONS AND DESCRIPTIONS
// ====================================

function getWeatherInfo(code) {
    const weather = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        56: ["Freezing Drizzle", "🌧️"],
        57: ["Freezing Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        66: ["Freezing Rain", "🌧️"],
        67: ["Heavy Freezing Rain", "🌧️"],
        71: ["Light Snow", "❄️"],
        73: ["Moderate Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        77: ["Snow Grains", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Moderate Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        85: ["Snow Showers", "❄️"],
        86: ["Heavy Snow Showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weather[code] || ["Weather Unavailable", "🌤️"];
}

// ====================================
// SEARCH FOR CITY OR VILLAGE
// ====================================

async function searchWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city or village name.";
        return;
    }

    message.textContent = "Searching locations...";
    locationResults.innerHTML = "";

    try {
        const url =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=50&language=en&format=json&countryCode=IN`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Location search failed.");
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            message.textContent = "No locations found. Try another name.";
            return;
        }

        showLocationResults(data.results);

    } catch (error) {
        console.error(error);
        message.textContent = "Unable to search for locations.";
    }
}

// ====================================
// SHOW LOCATION RESULTS
// ====================================

function showLocationResults(locations) {
    locationResults.innerHTML = "";

    message.textContent =
        `Found ${locations.length} matching locations. Select one:`;

    locations.forEach(function(location) {
        const button = document.createElement("button");
        button.className = "location-option";

        const pin = document.createElement("span");
        pin.className = "location-pin";
        pin.textContent = "📍";

        const info = document.createElement("div");
        info.className = "location-info";

        const name = document.createElement("strong");
        name.textContent = location.name;

        const details = document.createElement("small");
        details.textContent = [
            location.admin2,
            location.admin1,
            location.country
        ].filter(Boolean).join(", ");

        info.appendChild(name);
        info.appendChild(details);

        button.appendChild(pin);
        button.appendChild(info);

        button.addEventListener("click", function() {
            getWeather(location);
        });

        locationResults.appendChild(button);
    });
}

// ====================================
// GET WEATHER DATA
// ====================================

async function getWeather(location) {
    message.textContent = "Loading weather...";
    locationResults.innerHTML = "";

    forecastContainer.innerHTML =
        '<p class="forecast-placeholder">Loading 5-day forecast...</p>';

    try {
        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather request failed.");
        }

        const data = await response.json();

        if (!data.current || !data.daily) {
            throw new Error("Weather data is incomplete.");
        }

        displayCurrentWeather(location, data);
        displayForecast(data);

        message.textContent = "Weather updated successfully!";

    } catch (error) {
        console.error("Weather error:", error);

        message.textContent =
            "Unable to load weather. Please try again.";

        forecastContainer.innerHTML =
            '<p class="forecast-placeholder">Unable to load the 5-day forecast.</p>';
    }
}

// ====================================
// DISPLAY CURRENT WEATHER
// ====================================

function displayCurrentWeather(location, data) {
    const current = data.current;
    const info = getWeatherInfo(current.weather_code);

    cityName.textContent = location.name;
    dateElement.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    weatherIcon.textContent = info[1];

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    weatherDescription.textContent = info[0];

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;
}

// ====================================
// DISPLAY FIVE-DAY FORECAST
// ====================================

function displayForecast(data) {
    const daily = data.daily;

    forecastContainer.innerHTML = "";

    if (!daily || !daily.time || daily.time.length === 0) {
        forecastContainer.innerHTML =
            '<p class="forecast-placeholder">Forecast data is unavailable.</p>';
        return;
    }

    for (let i = 0; i < daily.time.length; i++) {
        const info = getWeatherInfo(daily.weather_code[i]);

        const date = new Date(daily.time[i] + "T00:00:00");

        const day = date.toLocaleDateString("en-IN", {
            weekday: "short"
        });

        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        const dayElement = document.createElement("p");
        dayElement.className = "forecast-day";
        dayElement.textContent = day;

        const iconElement = document.createElement("div");
        iconElement.className = "forecast-icon";
        iconElement.textContent = info[1];

        const description = document.createElement("p");
        description.className = "forecast-description";
        description.textContent = info[0];

        const temperatures = document.createElement("div");
        temperatures.className = "forecast-temperatures";

        const maximum = document.createElement("strong");
        maximum.textContent = `${maxTemp}°`;

        const minimum = document.createElement("span");
        minimum.textContent = `${minTemp}°`;

        temperatures.appendChild(maximum);
        temperatures.appendChild(minimum);

        card.appendChild(dayElement);
        card.appendChild(iconElement);
        card.appendChild(description);
        card.appendChild(temperatures);

        forecastContainer.appendChild(card);
    }
}

// ====================================
// USE CURRENT LOCATION
// ====================================

locationBtn.addEventListener("click", function() {

    if (!navigator.geolocation) {
        message.textContent =
            "Your browser does not support location access.";
        return;
    }

    if (!window.isSecureContext) {
        message.textContent =
            "Open this website using HTTPS or VS Code Live Server.";
        return;
    }

    message.textContent = "Finding your current location...";
    locationBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(

        async function(position) {
            const location = {
                name: "Your Current Location",
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };

            await getWeather(location);

            locationBtn.disabled = false;
        },

        function(error) {
            locationBtn.disabled = false;

            if (error.code === 1) {
                message.textContent =
                    "Location permission denied. Please allow location access.";
            } else if (error.code === 2) {
                message.textContent =
                    "Location unavailable. Check your device settings.";
            } else if (error.code === 3) {
                message.textContent =
                    "Location request timed out. Please try again.";
            } else {
                message.textContent =
                    "Unable to detect your current location.";
            }

            console.error("Location error:", error);
        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
});

// ====================================
// BUTTON AND KEYBOARD EVENTS
// ====================================

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});
