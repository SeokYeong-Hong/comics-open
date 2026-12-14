// Open-Meteo 날씨 API와 도시 검색 API의 주소를 한곳에서 관리합니다.
const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast"; // 날씨 예보를 제공하는 API 주소입니다.
const CITY_SEARCH_API_URL = "https://geocoding-api.open-meteo.com/v1/search"; // 도시 이름을 좌표로 바꾸는 API 주소입니다.
const REVERSE_GEOCODING_API_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client"; // 좌표를 현재 지역 이름으로 바꾸는 API 주소입니다.
const FORECAST_HOURS = 12; // 시간별 화면에 보여줄 예보 개수입니다.
const FORECAST_DAYS = 7; // 주간 화면에 보여줄 예보 일수입니다.
const DEFAULT_CITY = { name: "서울", region: "대한민국", latitude: 37.5665, longitude: 126.978 }; // 처음 표시할 기본 도시와 좌표입니다.
const pageElements = { // HTML 요소를 쉽게 찾아 쓰도록 한곳에 모읍니다.
  searchForm: document.querySelector("#city-search-form"), // 도시 검색 양식입니다.
  cityInput: document.querySelector("#city-input"), // 사용자가 입력한 도시 이름입니다.
  locationButton: document.querySelector("#location-button"), // 현재 위치 사용 버튼입니다.
  statusMessage: document.querySelector("#status-message"), // 로딩 결과와 오류 안내 영역입니다.
  cityName: document.querySelector("#city-name"), // 현재 도시 이름을 표시하는 영역입니다.
  regionName: document.querySelector("#region-name"), // 현재 국가 또는 지역 이름을 표시하는 영역입니다.
  updatedTime: document.querySelector("#updated-time"), // 데이터 기준 시각을 표시하는 영역입니다.
  currentSymbol: document.querySelector("#current-symbol"), // 현재 날씨 기호를 표시하는 영역입니다.
  currentTemperature: document.querySelector("#current-temperature"), // 현재 기온을 표시하는 영역입니다.
  weatherDescription: document.querySelector("#weather-description"), // 현재 상태를 설명하는 영역입니다.
  feelsLike: document.querySelector("#feels-like"), // 체감 온도를 표시하는 영역입니다.
  humidityValue: document.querySelector("#humidity-value"), // 현재 습도를 표시하는 영역입니다.
  windValue: document.querySelector("#wind-value"), // 현재 풍속을 표시하는 영역입니다.
  rainValue: document.querySelector("#rain-value"), // 현재 강수 확률을 표시하는 영역입니다.
  uvValue: document.querySelector("#uv-value"), // 오늘의 자외선 지수를 표시하는 영역입니다.
  hourlyList: document.querySelector("#hourly-list"), // 시간별 예보를 표시하는 목록입니다.
  weeklyList: document.querySelector("#weekly-list") // 7일 예보를 표시하는 목록입니다.
}; // 화면 요소 모음을 마칩니다.
const weatherCodeDetails = { // 세계기상기구 코드에 맞는 한국어 날씨 설명과 기호입니다.
  0: { description: "맑음", symbol: "☀", className: "sunny" }, // 맑은 하늘 상태입니다.
  1: { description: "대체로 맑음", symbol: "🌤", className: "sunny" }, // 구름이 조금 있는 상태입니다.
  2: { description: "구름 조금", symbol: "⛅", className: "cloudy" }, // 구름과 해가 함께 보이는 상태입니다.
  3: { description: "흐림", symbol: "☁", className: "cloudy" }, // 하늘이 흐린 상태입니다.
  45: { description: "안개", symbol: "〰", className: "foggy" }, // 안개가 낀 상태입니다.
  48: { description: "안개", symbol: "〰", className: "foggy" }, // 서리가 낀 안개 상태입니다.
  51: { description: "약한 이슬비", symbol: "🌦", className: "rainy" }, // 약한 이슬비 상태입니다.
  53: { description: "이슬비", symbol: "🌦", className: "rainy" }, // 보통 이슬비 상태입니다.
  55: { description: "강한 이슬비", symbol: "🌧", className: "rainy" }, // 강한 이슬비 상태입니다.
  56: { description: "어는 이슬비", symbol: "🌧", className: "rainy" }, // 약한 어는 이슬비 상태입니다.
  57: { description: "강한 어는 이슬비", symbol: "🌧", className: "rainy" }, // 강한 어는 이슬비 상태입니다.
  61: { description: "약한 비", symbol: "🌦", className: "rainy" }, // 약한 비 상태입니다.
  63: { description: "비", symbol: "🌧", className: "rainy" }, // 보통 비 상태입니다.
  65: { description: "강한 비", symbol: "🌧", className: "rainy" }, // 강한 비 상태입니다.
  66: { description: "어는 비", symbol: "🌧", className: "rainy" }, // 약한 어는 비 상태입니다.
  67: { description: "강한 어는 비", symbol: "🌧", className: "rainy" }, // 강한 어는 비 상태입니다.
  71: { description: "약한 눈", symbol: "🌨", className: "snowy" }, // 약한 눈 상태입니다.
  73: { description: "눈", symbol: "❄", className: "snowy" }, // 보통 눈 상태입니다.
  75: { description: "강한 눈", symbol: "❄", className: "snowy" }, // 강한 눈 상태입니다.
  77: { description: "싸락눈", symbol: "❄", className: "snowy" }, // 싸락눈 상태입니다.
  80: { description: "약한 소나기", symbol: "🌦", className: "rainy" }, // 약한 소나기 상태입니다.
  81: { description: "소나기", symbol: "🌧", className: "rainy" }, // 보통 소나기 상태입니다.
  82: { description: "강한 소나기", symbol: "🌧", className: "rainy" }, // 강한 소나기 상태입니다.
  85: { description: "약한 눈 소나기", symbol: "🌨", className: "snowy" }, // 약한 눈 소나기 상태입니다.
  86: { description: "강한 눈 소나기", symbol: "❄", className: "snowy" }, // 강한 눈 소나기 상태입니다.
  95: { description: "천둥번개", symbol: "⛈", className: "stormy" }, // 뇌우 상태입니다.
  96: { description: "우박 동반 뇌우", symbol: "⛈", className: "stormy" }, // 약한 우박을 동반한 뇌우입니다.
  99: { description: "강한 우박 뇌우", symbol: "⛈", className: "stormy" } // 강한 우박을 동반한 뇌우입니다.
}; // 날씨 코드 설명표를 마칩니다.
function getWeatherDetails(weatherCode) { // 날씨 코드에 해당하는 설명과 기호를 반환합니다.
  return weatherCodeDetails[weatherCode] ?? { description: "날씨 정보", symbol: "◌", className: "unknown" }; // 모르는 코드도 안전한 기본값으로 처리합니다.
} // 날씨 코드 조회 함수를 마칩니다.
function getFormattedNumber(value, digits = 0) { // 숫자를 보기 좋은 형식의 문자열로 바꿉니다.
  return Number.isFinite(value) ? Number(value).toFixed(digits) : "--"; // 값이 없거나 숫자가 아니면 대시를 표시합니다.
} // 숫자 표시 함수를 마칩니다.
function getLocalTimeLabel(dateTime) { // API가 돌려준 현지 시각에서 시간 부분을 읽습니다.
  return dateTime?.split("T")[1]?.slice(0, 5) ?? "--:--"; // 시:분 형식으로 반환하고 값이 없으면 기본값을 씁니다.
} // 현지 시각 변환 함수를 마칩니다.
function getDayLabel(dateString, index) { // 날짜를 오늘, 내일 또는 요일 이름으로 바꿉니다.
  if (index === 0) return "오늘"; // 첫 번째 예보는 오늘이라고 표시합니다.
  if (index === 1) return "내일"; // 두 번째 예보는 내일이라고 표시합니다.
  return new Intl.DateTimeFormat("ko-KR", { weekday: "short", timeZone: "UTC" }).format(new Date(`${dateString}T12:00:00Z`)); // 나머지는 날짜 경계 문제 없이 요일로 표시합니다.
} // 요일 표시 함수를 마칩니다.
function setStatusMessage(message, isError = false) { // 상태 안내 문장과 오류 색상을 설정합니다.
  pageElements.statusMessage.textContent = message; // 안내 문장을 안전한 텍스트로 넣습니다.
  pageElements.statusMessage.classList.toggle("error-message", isError); // 오류일 때 별도 표시를 적용합니다.
} // 상태 안내 설정 함수를 마칩니다.
function createWeatherElement(tagName, className, text) { // 외부 데이터를 안전하게 화면 요소로 만듭니다.
  const element = document.createElement(tagName); // 원하는 종류의 HTML 요소를 생성합니다.
  element.className = className; // 디자인에 사용할 CSS 이름을 지정합니다.
  element.textContent = text; // 외부 문자열은 HTML이 아닌 글자로 표시합니다.
  return element; // 완성한 요소를 호출한 곳에 돌려줍니다.
} // 화면 요소 생성 함수를 마칩니다.
function createHourlyForecastCard(hourly, index) { // 한 시간의 예보를 카드 요소로 만듭니다.
  const card = createWeatherElement("article", "hour-item", ""); // 시간별 예보 카드를 생성합니다.
  const time = createWeatherElement("span", "hour-time", index === 0 ? "지금" : getLocalTimeLabel(hourly.time[index])); // 첫 카드는 지금, 나머지는 예보 시각으로 표시합니다.
  const weather = getWeatherDetails(hourly.weather_code[index]); // 날씨 코드에서 해당 시간의 날씨 기호를 찾습니다.
  const symbol = createWeatherElement("span", "hour-symbol", weather.symbol); // 날씨 상태를 기호로 표시합니다.
  symbol.setAttribute("aria-label", weather.description); // 스크린 리더에 날씨 설명을 제공합니다.
  const temperature = createWeatherElement("strong", "hour-temperature", `${getFormattedNumber(hourly.temperature_2m[index])}°`); // 해당 시간의 기온을 표시합니다.
  const rain = createWeatherElement("span", "hour-rain", `비 ${getFormattedNumber(hourly.precipitation_probability[index])}%`); // 해당 시간의 강수 확률을 표시합니다.
  card.append(time, symbol, temperature, rain); // 카드 안에 시각, 기호, 기온, 강수 확률을 넣습니다.
  return card; // 완성한 시간별 예보 카드를 반환합니다.
} // 시간별 카드 생성 함수를 마칩니다.
function renderHourlyForecast(hourly, currentTime) { // 앞으로의 시간별 예보를 화면에 그립니다.
  const currentHourIndex = hourly.time.findIndex((time) => time >= currentTime); // 현재 시각 이후 첫 예보의 위치를 찾습니다.
  const startIndex = currentHourIndex >= 0 ? currentHourIndex : 0; // 현재 시각을 못 찾으면 목록 처음부터 표시합니다.
  const forecastCards = Array.from({ length: FORECAST_HOURS }, (_, offset) => createHourlyForecastCard(hourly, startIndex + offset)); // 지정한 개수만큼 시간별 카드를 만듭니다.
  pageElements.hourlyList.replaceChildren(...forecastCards); // 이전 예보를 지우고 새 카드를 표시합니다.
} // 시간별 예보 표시 함수를 마칩니다.
function createDailyForecastRow(daily, index) { // 하루의 예보를 한 줄의 목록 요소로 만듭니다.
  const row = createWeatherElement("div", "day-row", ""); // 주간 예보 행을 생성합니다.
  const dayName = createWeatherElement("span", "day-name", getDayLabel(daily.time[index], index)); // 날짜를 오늘, 내일 또는 요일로 표시합니다.
  const weather = getWeatherDetails(daily.weather_code[index]); // 해당 날짜의 날씨 코드 설명을 가져옵니다.
  const weatherGroup = createWeatherElement("span", "day-weather", ""); // 날씨 기호와 설명을 함께 묶습니다.
  const symbol = createWeatherElement("span", "day-symbol", weather.symbol); // 날씨 상태를 기호로 표시합니다.
  symbol.setAttribute("aria-hidden", "true"); // 날씨 설명이 옆에 있어 기호는 보조 기술에서 숨깁니다.
  const description = createWeatherElement("span", "day-description", weather.description); // 날씨 상태를 글자로 표시합니다.
  weatherGroup.append(symbol, description); // 기호와 설명을 한 묶음으로 만듭니다.
  const rain = createWeatherElement("span", "day-rain", `비 ${getFormattedNumber(daily.precipitation_probability_max[index])}%`); // 하루 중 가장 높은 강수 확률을 표시합니다.
  const temperatures = createWeatherElement("span", "day-temperatures", ""); // 최저·최고 기온을 담을 영역을 생성합니다.
  const low = createWeatherElement("span", "day-low", `${getFormattedNumber(daily.temperature_2m_min[index])}°`); // 해당 날의 최저 기온을 표시합니다.
  const high = createWeatherElement("strong", "day-high", `${getFormattedNumber(daily.temperature_2m_max[index])}°`); // 해당 날의 최고 기온을 강조해 표시합니다.
  temperatures.append(low, high); // 최저 기온과 최고 기온을 한 줄에 배치합니다.
  row.append(dayName, weatherGroup, rain, temperatures); // 하루의 네 가지 정보를 행에 넣습니다.
  return row; // 완성한 주간 예보 행을 반환합니다.
} // 일별 행 생성 함수를 마칩니다.
function renderWeeklyForecast(daily) { // 7일간의 예보 목록을 화면에 그립니다.
  const forecastRows = Array.from({ length: Math.min(FORECAST_DAYS, daily.time.length) }, (_, index) => createDailyForecastRow(daily, index)); // API에 있는 날짜만큼 행을 만듭니다.
  pageElements.weeklyList.replaceChildren(...forecastRows); // 이전 목록을 새 주간 예보로 바꿉니다.
} // 주간 예보 표시 함수를 마칩니다.
function getPrecipitationProbability(hourly, currentTime) { // 현재 시각에 가장 가까운 강수 확률을 찾습니다.
  const currentHourIndex = hourly.time.findIndex((time) => time >= currentTime); // 현재 시각 이후의 예보 위치를 찾습니다.
  const safeIndex = currentHourIndex >= 0 ? currentHourIndex : 0; // 찾지 못하면 첫 시간 값을 사용합니다.
  return hourly.precipitation_probability[safeIndex]; // 해당 시간의 강수 확률을 반환합니다.
} // 강수 확률 조회 함수를 마칩니다.
function renderCurrentWeather(weatherData, city) { // 현재 날씨와 측정 지표를 화면에 표시합니다.
  const current = weatherData.current; // 현재 관측값과 예보값을 짧은 이름으로 사용합니다.
  const details = getWeatherDetails(current.weather_code); // 현재 날씨 코드에 해당하는 설명을 찾습니다.
  pageElements.cityName.textContent = city.name; // 현재 도시 이름을 표시합니다.
  pageElements.regionName.textContent = city.region || "선택한 위치"; // 국가나 지역 정보가 없을 때는 기본 문구를 표시합니다.
  pageElements.updatedTime.textContent = `현지 시각 ${getLocalTimeLabel(current.time)} 기준`; // 데이터 기준 시각을 도시의 현지 시각으로 표시합니다.
  pageElements.currentSymbol.textContent = details.symbol; // 날씨 코드에 맞는 기호를 표시합니다.
  pageElements.currentSymbol.setAttribute("aria-label", details.description); // 날씨 기호의 의미를 보조 기술에 전달합니다.
  pageElements.weatherDescription.textContent = details.description; // 맑음, 비 등 날씨 상태를 표시합니다.
  pageElements.currentTemperature.textContent = getFormattedNumber(current.temperature_2m); // 현재 기온을 표시합니다.
  pageElements.feelsLike.textContent = getFormattedNumber(current.apparent_temperature); // 체감 기온을 표시합니다.
  pageElements.humidityValue.textContent = `${getFormattedNumber(current.relative_humidity_2m)}%`; // 상대 습도를 표시합니다.
  pageElements.windValue.textContent = getFormattedNumber(current.wind_speed_10m); // 풍속을 시속 킬로미터로 표시합니다.
  pageElements.rainValue.textContent = `${getFormattedNumber(getPrecipitationProbability(weatherData.hourly, current.time))}%`; // 현재 시간대의 강수 확률을 표시합니다.
  pageElements.uvValue.textContent = getFormattedNumber(weatherData.daily.uv_index_max[0], 1); // 오늘의 최대 자외선 지수를 소수 첫째 자리까지 표시합니다.
  renderHourlyForecast(weatherData.hourly, current.time); // 시간별 예보 목록을 화면에 그립니다.
  renderWeeklyForecast(weatherData.daily); // 7일 예보 목록을 화면에 그립니다.
} // 현재 날씨 표시 함수를 마칩니다.
async function fetchWeatherData(latitude, longitude) { // 위도와 경도로 날씨 API에 요청합니다.
  const parameters = new URLSearchParams({ // API에 필요한 옵션을 주소에 안전하게 담습니다.
    latitude: String(latitude), // 조회할 위치의 위도를 전달합니다.
    longitude: String(longitude), // 조회할 위치의 경도를 전달합니다.
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m", // 현재 기온, 습도, 체감온도, 상태, 풍속을 요청합니다.
    hourly: "temperature_2m,precipitation_probability,weather_code", // 시간별 기온, 강수 확률, 날씨 상태를 요청합니다.
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max", // 일별 상태와 최고·최저 기온, 강수 확률, 자외선을 요청합니다.
    temperature_unit: "celsius", // 기온 단위를 섭씨로 지정합니다.
    wind_speed_unit: "kmh", // 풍속 단위를 시간당 킬로미터로 지정합니다.
    timezone: "auto", // 선택한 위치의 현지 시각을 사용합니다.
    forecast_days: String(FORECAST_DAYS) // 요청할 일기예보 날짜 수를 지정합니다.
  }); // API 요청 옵션 구성을 마칩니다.
  const response = await fetch(`${WEATHER_API_URL}?${parameters}`); // 날씨 API에 비동기 요청을 보냅니다.
  if (!response.ok) throw new Error("날씨 서버에서 정보를 가져오지 못했습니다."); // 응답이 실패하면 이해하기 쉬운 오류를 발생시킵니다.
  return response.json(); // JSON 응답을 호출한 함수에 돌려줍니다.
} // 날씨 정보 요청 함수를 마칩니다.
async function searchCityByName(cityName) { // 입력한 도시 이름으로 좌표와 지역을 검색합니다.
  const parameters = new URLSearchParams({ name: cityName, count: "1", language: "ko", format: "json" }); // 한국어 도시 결과 한 건을 요청합니다.
  const response = await fetch(`${CITY_SEARCH_API_URL}?${parameters}`); // 지오코딩 API에 도시 검색을 요청합니다.
  if (!response.ok) throw new Error("도시 검색에 실패했습니다. 잠시 후 다시 시도해 주세요."); // 검색 서버 오류를 사용자 메시지로 바꿉니다.
  const result = await response.json(); // 검색 응답을 JSON 데이터로 변환합니다.
  const foundCity = result.results?.[0]; // 가장 관련성이 높은 첫 번째 도시를 선택합니다.
  if (!foundCity) throw new Error("도시를 찾지 못했습니다. 다른 이름으로 검색해 주세요."); // 결과가 없으면 다시 검색할 수 있게 안내합니다.
  return { name: foundCity.name, region: foundCity.country || foundCity.admin1 || "선택한 위치", latitude: foundCity.latitude, longitude: foundCity.longitude }; // 화면 표시와 날씨 요청에 필요한 정보를 반환합니다.
} // 도시 검색 함수를 마칩니다.
async function findRegionByCoordinates(latitude, longitude) { // 현재 좌표에 해당하는 실제 지역 이름을 조회합니다.
  const parameters = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude), localityLanguage: "ko" }); // 한국어 지역명을 요청하기 위한 좌표를 준비합니다.
  try { // 지역명 API 장애가 날씨 조회를 막지 않도록 안전하게 처리합니다.
    const response = await fetch(`${REVERSE_GEOCODING_API_URL}?${parameters}`); // 위도와 경도로 지역명 API를 요청합니다.
    if (!response.ok) throw new Error("현재 지역을 찾지 못했습니다."); // 응답이 실패하면 대체 지역명을 사용합니다.
    const result = await response.json(); // 지역명 응답을 JSON 데이터로 변환합니다.
    return result.city || result.locality || result.principalSubdivision || "현재 지역"; // 도시, 동네, 광역 지역 순으로 적절한 이름을 반환합니다.
  } catch (error) { // 네트워크나 응답 오류가 발생한 경우를 처리합니다.
    console.info("현재 지역 이름을 찾지 못했습니다.", error); // 개발자가 원인을 확인할 수 있도록 기록합니다.
    return "현재 지역"; // 지역명을 확인할 수 없으면 이해하기 쉬운 대체 문구를 사용합니다.
  } // 지역명 조회의 오류 처리를 마칩니다.
} // 현재 지역 조회 함수를 마칩니다.
async function showWeatherForCity(city, successMessage = `${city.name}의 날씨를 업데이트했습니다.`) { // 선택한 도시의 최신 날씨를 불러와 화면을 갱신합니다.
  setStatusMessage(`${city.name}의 날씨 정보를 불러오고 있습니다.`); // 데이터 요청 중임을 사용자에게 알립니다.
  pageElements.cityName.textContent = city.name; // 결과가 오기 전에도 선택한 도시 이름을 표시합니다.
  pageElements.regionName.textContent = city.region || "선택한 위치"; // 결과가 오기 전에도 지역 이름을 표시합니다.
  try { // 네트워크 실패를 감지해 화면 안내로 바꿉니다.
    const weatherData = await fetchWeatherData(city.latitude, city.longitude); // 선택한 좌표의 날씨 예보를 가져옵니다.
    renderCurrentWeather(weatherData, city); // 현재 날씨와 예보 목록을 화면에 그립니다.
    setStatusMessage(successMessage); // 성공 메시지로 현재 위치인지 기본 도시인지 알립니다.
  } catch (error) { // 요청 도중 발생한 오류를 처리합니다.
    console.error("날씨 정보를 불러오지 못했습니다.", error); // 개발자가 원인을 확인할 수 있도록 콘솔에 기록합니다.
    setStatusMessage(error.message || "날씨 정보를 불러오지 못했습니다. 다시 시도해 주세요.", true); // 사용자에게 쉬운 오류 안내를 표시합니다.
  } // 네트워크 요청의 오류 처리를 마칩니다.
} // 선택한 도시 날씨 표시 함수를 마칩니다.
async function handleCitySearch(event) { // 도시 검색 양식 제출을 처리합니다.
  event.preventDefault(); // 검색 후 페이지가 새로고침되지 않게 막습니다.
  const cityName = pageElements.cityInput.value.trim(); // 앞뒤 공백을 제거한 도시 이름을 가져옵니다.
  if (!cityName) { // 검색어가 비어 있는지 확인합니다.
    setStatusMessage("도시 이름을 입력해 주세요.", true); // 필요한 입력을 사용자에게 요청합니다.
    return; // 빈 검색은 더 진행하지 않습니다.
  } // 검색어 확인을 마칩니다.
  setStatusMessage(`${cityName}을(를) 검색하고 있습니다.`); // 도시 검색 중임을 사용자에게 알립니다.
  try { // 도시 검색 실패를 친절한 메시지로 처리합니다.
    const city = await searchCityByName(cityName); // 입력한 이름의 좌표를 조회합니다.
    await showWeatherForCity(city); // 찾은 도시의 날씨를 표시합니다.
  } catch (error) { // 도시 검색 중 발생한 오류를 처리합니다.
    console.error("도시를 검색하지 못했습니다.", error); // 개발자가 오류의 상세 정보를 확인하도록 기록합니다.
    setStatusMessage(error.message || "도시 검색 중 문제가 발생했습니다.", true); // 다시 시도할 수 있도록 오류 원인을 안내합니다.
  } // 도시 검색 오류 처리를 마칩니다.
} // 검색 양식 처리 함수를 마칩니다.
function handleLocationRequest(useDefaultCityOnFailure = false) { // 사용자의 현재 위치로 날씨를 조회합니다.
  if (!navigator.geolocation) { // 브라우저가 위치 기능을 지원하는지 확인합니다.
    if (useDefaultCityOnFailure) { // 앱 시작 시 위치를 쓸 수 없으면 기본 도시를 대신 표시합니다.
      showWeatherForCity(DEFAULT_CITY, "현재 위치 기능을 사용할 수 없어 서울 날씨를 표시합니다."); // 현재 위치를 지원하지 않는 브라우저에서 대체 날씨를 불러옵니다.
    } else { // 사용자가 나중에 위치 버튼을 눌렀을 때는 기존 화면을 유지합니다.
      setStatusMessage("현재 위치 기능을 사용할 수 없습니다. 도시 이름으로 검색해 주세요.", true); // 지원하지 않을 때 대체 방법을 안내합니다.
    } // 위치 기능 미지원 상황의 처리를 마칩니다.
    return; // 위치 요청을 더 진행하지 않습니다.
  } // 위치 기능 확인을 마칩니다.
  setStatusMessage("현재 위치를 확인하고 있습니다. 위치 권한을 허용해 주세요."); // 브라우저 권한 요청 전에 상황을 안내합니다.
  navigator.geolocation.getCurrentPosition(async (position) => { // 사용자가 허용한 위치 정보를 받아옵니다.
    const coordinates = position.coords; // 위도와 경도 정보를 짧은 이름으로 사용합니다.
    const region = await findRegionByCoordinates(coordinates.latitude, coordinates.longitude); // 좌표로 현재 시·도 또는 지역 이름을 확인합니다.
    const city = { name: "현재 위치", region, latitude: coordinates.latitude, longitude: coordinates.longitude }; // 실제 지역 이름과 현재 좌표를 함께 사용합니다.
    await showWeatherForCity(city); // 현재 좌표 기반 날씨를 화면에 표시합니다.
  }, async (error) => { // 사용자가 거부하거나 위치 확인이 실패한 경우를 처리합니다.
    const message = error.code === error.PERMISSION_DENIED ? "위치 권한이 꺼져 있습니다. 도시 이름으로 검색해 주세요." : "현재 위치를 확인하지 못했습니다. 도시 이름으로 검색해 주세요."; // 오류 종류에 맞는 해결 방법을 안내합니다.
    if (useDefaultCityOnFailure) { // 첫 화면에서 위치를 사용할 수 없으면 기본 도시로 대체합니다.
      await showWeatherForCity(DEFAULT_CITY, `${message} 서울 날씨를 대신 표시합니다.`); // 위치 권한 실패 이유와 대체 도시를 함께 표시합니다.
    } else { // 사용자가 버튼을 눌렀을 때는 오류만 알립니다.
      setStatusMessage(message, true); // 위치 확인 실패 메시지를 화면에 표시합니다.
    } // 위치 확인 실패 상황의 처리를 마칩니다.
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }); // 위치 요청 시간을 제한하고 최근 좌표를 재사용합니다.
} // 현재 위치 요청 함수를 마칩니다.
function startWeatherApp() { // 화면 조작 이벤트를 연결하고 기본 날씨를 불러옵니다.
  pageElements.searchForm.addEventListener("submit", handleCitySearch); // 검색 양식 제출 시 도시 검색 함수를 실행합니다.
  pageElements.locationButton.addEventListener("click", () => handleLocationRequest()); // 현재 위치 버튼을 누르면 위치 조회를 시작합니다.
  handleLocationRequest(true); // 첫 화면에서 현재 위치 권한을 요청하고 해당 위치 날씨를 표시합니다.
} // 앱 시작 함수를 마칩니다.
startWeatherApp(); // 페이지가 준비된 뒤 날씨 앱을 실행합니다.
