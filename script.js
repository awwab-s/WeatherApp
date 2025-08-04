const cityInput = document.querySelector('.city-input');
const searchButton = document.querySelector('.search-button');

const notFoundSection = document.querySelector('.not-found-container');
const searchCitySection = document.querySelector('.search-city-container');
const weatherInfoSection = document.querySelector('.weather-info-container');

const loadingSection = document.querySelector('.loading-container');

const cityText = document.querySelector('.city-text');
const tempText = document.querySelector('.temp-text');
const weatherText = document.querySelector('.weather-text');
const humidityText = document.querySelector('.humidity-text');
const windSpeedText = document.querySelector('.wind-speed-text');
const dateText = document.querySelector('.date-text');
const weatherSummaryImage = document.querySelector('.weather-summary-image');

const forecastItemsContainer = document.querySelector('.forecast-container');

// const API_KEY = '';

searchButton.addEventListener('click', () => {
  if (cityInput.value.trim() != '') {
    console.log('Search button clicked:', cityInput.value);
    updateWeatherInfo(cityInput.value);
    cityInput.value = '';
    cityInput.blur();
  }
})

cityInput.addEventListener('keypress', (event) => {
  // console.log('Key pressed: ', event.key);
  if (event.key === 'Enter' && cityInput.value.trim() != '') {
    updateWeatherInfo(cityInput.value);
    cityInput.value = '';
    cityInput.blur();
  }
});

async function fetchWeatherData(endPoint, city) {
  // const apiURL = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${API_KEY}&units=metric`;
  // const response = await fetch(apiURL);
  const response = await fetch(`/api/weather?endPoint=${endPoint}&city=${city}`);
  
  return response.json();
}

function getWeatherImage(weatherId) {
  console.log('Fetching weather image for ID:', weatherId);

  if (weatherId <= 232) {
    return 'thunderstorm.svg';
  } else if (weatherId <= 321) {
    return 'drizzle.svg';
  } else if (weatherId <= 531) {
    return 'rain.svg';
  } else if (weatherId <= 622) {
    return 'snow.svg';
  } else if (weatherId <= 781) {
    return 'atmosphere.svg';
  } else if (weatherId <= 800) {
    return 'clear.svg';
  } else {
    return 'clouds.svg';
  }
}

function getCurrentDate() {
  const currentDate = new Date();
  const options = { weekday: 'short', month: 'short', day: '2-digit' };
  const formattedDate = currentDate.toLocaleDateString('en-US', options);
  console.log('Current date:', formattedDate);

  return formattedDate;
}

async function updateWeatherInfo(city) {
  showDisplaySection(loadingSection);

  try {
    const weatherData = await fetchWeatherData('weather', city);

    if (weatherData.cod !== 200) {
      console.error('Error fetching weather data:', weatherData);
      showDisplaySection(notFoundSection);
      return;
    }

    const {
      name: cityName,
      main: { temp, humidity },
      weather: [{ id, main }],
      wind: { speed },
    } = weatherData;

    cityText.textContent = cityName;
    tempText.textContent = `${Math.round(temp)} °C`;
    weatherText.textContent = main;
    humidityText.textContent = `${humidity}%`;
    windSpeedText.textContent = speed + ' m/s';

    weatherSummaryImage.src = `assets/weather/${getWeatherImage(id)}`;
    dateText.textContent = getCurrentDate();

    console.log('Weather data fetched:', weatherData);

    await updateForecastInfo(city);

    showDisplaySection(weatherInfoSection);
  } catch (error) {
    console.error('Error updating weather info:', error);
    showDisplaySection(notFoundSection);
  }
}

async function updateForecastInfo(city) {
  const forecastData = await fetchWeatherData('forecast', city);

  if (forecastData.cod !== '200') {
    console.error('Error fetching forecast data:', forecastData);
    return;
  }

  const timeTaken = '12:00:00';
  const todayDate = new Date().toISOString().split('T')[0];
  
  forecastItemsContainer.innerHTML = '';
  forecastData.list.forEach((item) => {
    if (item.dt_txt.includes(timeTaken) && !item.dt_txt.includes(todayDate)) {
      console.log('Forecast data for', item.dt_txt, ':', item);

      updateForecastItems(item);
    }
  })
}

function updateForecastItems(weatherData) {
  const {
    dt_txt: date,
    weather: [{ id }],
    main: { temp },
  } = weatherData;

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  });

  const forecastItem = `
    <div class="forecast-item">
      <h5 class="forecast-item-date">${formattedDate}</h5>
      <img src="assets/weather/${getWeatherImage(id)}" alt="forecast-item-img" class="forecast-item-img" />
      <h5 class="forecast-item-temp">${Math.round(temp)} °C</h5>
    </div>
  `;

  forecastItemsContainer.insertAdjacentHTML('beforeend', forecastItem);
}


function showDisplaySection(section) {
  const sections = [loadingSection, notFoundSection, searchCitySection, weatherInfoSection];
    sections.forEach(sec => sec.style.display = 'none');
  
  section.style.display = 'flex';
}