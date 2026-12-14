const STATION_API = '/api/bus/stations';
const ARRIVAL_API = '/api/bus/arrivals';
const STATION_KEY_STORAGE = 'gyeonggi-bus-station-service-key';
const ARRIVAL_KEY_STORAGE = 'gyeonggi-bus-arrival-service-key';
const REFRESH_INTERVAL = 30_000;

const apiKeyForm = document.querySelector('#api-key-form');
const stationKeyInput = document.querySelector('#station-service-key');
const arrivalKeyInput = document.querySelector('#arrival-service-key');
const apiStatus = document.querySelector('#api-status');
const stationSearchForm = document.querySelector('#station-search-form');
const stationKeywordInput = document.querySelector('#station-keyword');
const searchButton = document.querySelector('#search-button');
const searchMessage = document.querySelector('#search-message');
const stationResults = document.querySelector('#station-results');
const arrivalSection = document.querySelector('#arrival-section');
const selectedStationName = document.querySelector('#selected-station-name');
const selectedStationMeta = document.querySelector('#selected-station-meta');
const arrivalMessage = document.querySelector('#arrival-message');
const arrivalList = document.querySelector('#arrival-list');
const updatedAt = document.querySelector('#updated-at');
const refreshButton = document.querySelector('#refresh-button');

let stationServiceKey = 'server-managed';
let arrivalServiceKey = 'server-managed';
let selectedStation = null;
let refreshTimer;
let arrivalRequestId = 0;

if (stationServiceKey) {
  stationKeyInput.value = stationServiceKey;
  stationKeywordInput.disabled = false;
  searchButton.disabled = false;
  searchMessage.textContent = '정류소 이름이나 번호를 입력해 주세요.';
}
if (arrivalServiceKey) {
  arrivalKeyInput.value = arrivalServiceKey;
}
if (stationServiceKey && arrivalServiceKey) {
  apiStatus.textContent = '서버 API 설정을 통해 정류소를 검색할 수 있습니다.';
}

function setMessage(element, message, kind) {
  element.textContent = message;
  if (kind) {
    element.dataset.kind = kind;
  } else {
    delete element.dataset.kind;
  }
}

function normalizeServiceKey(value) {
  const key = value.trim();
  if (!/%[0-9a-f]{2}/i.test(key)) {
    return key;
  }
  try {
    return decodeURIComponent(key);
  } catch {
    throw new Error('인증키 형식을 확인해 주세요.');
  }
}

function getApiErrorDetail(responseText) {
  let gatewayHeader;
  try {
    const payload = JSON.parse(responseText);
    gatewayHeader =
      payload?.OpenAPI_ServiceResponse?.cmmMsgHeader ??
      payload?.response?.OpenAPI_ServiceResponse?.cmmMsgHeader;
  } catch {
    const authMessage = responseText.match(/<returnAuthMsg>([\s\S]*?)<\/returnAuthMsg>/i);
    const reasonCode = responseText.match(/<returnReasonCode>([\s\S]*?)<\/returnReasonCode>/i);
    if (authMessage) {
      return [
        authMessage[1].trim(),
        reasonCode ? `오류 코드 ${reasonCode[1].trim()}` : ''
      ].filter(Boolean).join(' · ');
    }
  }

  if (!gatewayHeader) {
    return '';
  }

  const detail = gatewayHeader.returnAuthMsg || gatewayHeader.errMsg || '';
  const reasonCode = gatewayHeader.returnReasonCode;
  const guidance = String(reasonCode) === '30'
    ? '일반 인증키와 API 활용 승인 상태를 확인해 주세요.'
    : '';
  return [
    detail,
    guidance,
    reasonCode ? `오류 코드 ${reasonCode}` : ''
  ].filter(Boolean).join(' · ');
}

function unwrapResponse(payload) {
  const envelope = payload && payload.response ? payload.response : payload;
  if (!envelope || typeof envelope !== 'object') {
    throw new Error('API 응답 형식을 확인할 수 없습니다.');
  }

  const gatewayHeader = envelope.OpenAPI_ServiceResponse?.cmmMsgHeader;
  if (gatewayHeader) {
    const detail = getApiErrorDetail(JSON.stringify(envelope));
    throw new Error(`공공데이터 API 오류: ${detail || '서비스 응답 오류'}`);
  }

  const header = envelope.msgHeader;
  if (header && header.resultCode !== undefined) {
    const resultCode = String(header.resultCode);
    if (resultCode !== '0' && resultCode !== '00') {
      const resultMessage = String(header.resultMessage || '');
      if (resultMessage.trim() === '결과가 존재하지 않습니다.') {
        return {};
      }
      throw new Error(resultMessage || `API 오류 (${resultCode})`);
    }
  }

  const body = envelope.msgBody ?? envelope.body;
  if (body === undefined || body === null) {
    throw new Error('API 응답에 조회 결과가 없습니다.');
  }
  return body;
}

function extractList(body, listName) {
  if (Array.isArray(body)) {
    return body;
  }
  if (!body || typeof body !== 'object') {
    throw new Error('API 목록 응답 형식이 올바르지 않습니다.');
  }

  const list = body[listName];
  if (list === null || list === undefined) {
    if (Object.keys(body).length === 0) {
      return [];
    }
    throw new Error('API 응답에서 목록 데이터를 찾을 수 없습니다.');
  }
  if (Array.isArray(list)) {
    return list;
  }
  if (typeof list === 'object') {
    return [list];
  }
  throw new Error('API 목록 데이터 형식이 올바르지 않습니다.');
}

async function requestApi(endpoint, parameters, apiKey) {
  const url = new URL(endpoint, window.location.origin);
  const query = new URLSearchParams(parameters);
  url.search = query.toString();

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      const responseText = await response.text();
      let parsed = null;
      try { parsed = JSON.parse(responseText); } catch { /* API may return XML */ }
      const detail = parsed?.message || getApiErrorDetail(responseText);
      throw new Error(
        detail
          ? `공공데이터 API 오류 (${response.status}): ${detail}`
          : `공공데이터 API 응답 오류 (${response.status})`
      );
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error('API 응답을 JSON으로 읽지 못했습니다.');
    }

    return unwrapResponse(payload);
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('API 요청 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.');
    }
    if (error instanceof TypeError) {
      throw new Error(
        'API에 연결하지 못했습니다. 인증키와 네트워크를 확인하고, 로컬 HTTP 서버에서 실행해 주세요.'
      );
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function stationName(station) {
  return String(station.stationName ?? station.stationNm ?? '이름 미상');
}

function createStationButton(station) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'station-option';
  button.setAttribute('aria-label', `${stationName(station)} 정류소 도착 정보 보기`);

  const details = document.createElement('span');
  const name = document.createElement('span');
  name.className = 'station-option-name';
  name.textContent = stationName(station);
  const meta = document.createElement('span');
  meta.className = 'station-option-meta';
  const mobileNo = station.mobileNo ? `정류소 번호 ${station.mobileNo}` : '정류소 번호 정보 없음';
  const region = station.regionName ? ` · ${station.regionName}` : '';
  meta.textContent = `${mobileNo}${region}`;
  details.append(name, meta);

  const arrow = document.createElement('span');
  arrow.className = 'station-option-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '›';
  button.append(details, arrow);
  button.addEventListener('click', () => selectStation(station));
  return button;
}

function formatArrivalTime(value) {
  if (value === undefined || value === null || value === '' || value === 'null') {
    return '정보 없음';
  }
  const minutes = Number(value);
  if (Number.isFinite(minutes)) {
    return minutes <= 0 ? '곧 도착' : `${minutes}분 후`;
  }
  return String(value);
}

function formatStopCount(value) {
  if (value === undefined || value === null || value === '' || value === 'null') {
    return '';
  }
  const count = Number(value);
  if (!Number.isFinite(count)) {
    return '';
  }
  return count <= 0 ? '전 정류소' : `${count}개 정류소 전`;
}

function isLowFloorBus(value) {
  return ['1', 'Y', 'true'].includes(String(value).toLowerCase());
}

function createArrivalRow(label, time, stopCount) {
  const row = document.createElement('div');
  row.className = 'arrival-time-row';

  const position = document.createElement('span');
  position.className = 'arrival-position';
  position.textContent = stopCount || label;

  const value = document.createElement('span');
  value.className = 'arrival-time';
  value.textContent = formatArrivalTime(time);
  if (value.textContent === '정보 없음') {
    value.classList.add('is-empty');
  }

  row.append(position, value);
  return row;
}

function createArrivalCard(arrival) {
  const card = document.createElement('article');
  card.className = 'arrival-card';

  const routeDetails = document.createElement('div');
  const routeName = document.createElement('h3');
  routeName.className = 'route-name';
  routeName.textContent = String(arrival.routeName ?? arrival.routeNo ?? '노선 정보 없음');
  routeDetails.append(routeName);

  const descriptionText = [
    arrival.routeTypeName ?? arrival.routeType,
    arrival.startStationName && arrival.endStationName
      ? `${arrival.startStationName} 방면`
      : ''
  ].filter(Boolean).join(' · ');
  if (descriptionText) {
    const description = document.createElement('p');
    description.className = 'route-description';
    description.textContent = descriptionText;
    routeDetails.append(description);
  }

  const badges = document.createElement('div');
  badges.className = 'route-badges';
  if (isLowFloorBus(arrival.lowPlate1)) {
    const lowFloor = document.createElement('span');
    lowFloor.className = 'route-badge';
    lowFloor.textContent = '저상버스';
    badges.append(lowFloor);
  }
  if (arrival.remainSeatCnt1 !== undefined && arrival.remainSeatCnt1 !== null) {
    const seats = document.createElement('span');
    seats.className = 'route-badge';
    seats.textContent = `잔여 좌석 ${arrival.remainSeatCnt1}`;
    badges.append(seats);
  }
  if (badges.childElementCount > 0) {
    routeDetails.append(badges);
  }

  const times = document.createElement('div');
  times.className = 'arrival-times';
  times.append(
    createArrivalRow('첫 번째 버스', arrival.predictTime1, formatStopCount(arrival.locationNo1))
  );
  if (
    arrival.predictTime2 !== undefined ||
    arrival.locationNo2 !== undefined
  ) {
    times.append(
      createArrivalRow('다음 버스', arrival.predictTime2, formatStopCount(arrival.locationNo2))
    );
  }

  card.append(routeDetails, times);
  return card;
}

async function searchStations(keyword) {
  stationResults.replaceChildren();
  setMessage(searchMessage, '정류소를 검색하고 있습니다...');
  searchButton.disabled = true;

  try {
    const body = await requestApi(STATION_API, { keyword }, stationServiceKey);
    const stations = extractList(body, 'busStationList');
    if (stations.length === 0) {
      setMessage(searchMessage, '검색된 정류소가 없습니다. 다른 이름이나 번호로 검색해 보세요.');
      return;
    }

    const fragment = document.createDocumentFragment();
    stations.forEach((station) => fragment.append(createStationButton(station)));
    stationResults.append(fragment);
    setMessage(searchMessage, `${stations.length}개의 정류소를 찾았습니다. 정류소를 선택해 주세요.`);
  } catch (error) {
    setMessage(
      searchMessage,
      `정류소 조회 API: ${error instanceof Error ? error.message : '검색에 실패했습니다.'}`,
      'error'
    );
  } finally {
    searchButton.disabled = !stationServiceKey;
  }
}

async function loadArrivals(isAutomaticRefresh) {
  if (!arrivalServiceKey) {
    setMessage(arrivalMessage, '버스도착정보 API 인증키를 적용해 주세요.', 'error');
    return;
  }
  if (!selectedStation || !selectedStation.stationId) {
    setMessage(arrivalMessage, '정류소 ID를 확인할 수 없습니다.', 'error');
    return;
  }

  const requestId = ++arrivalRequestId;
  if (!isAutomaticRefresh) {
    setMessage(arrivalMessage, '도착 정보를 불러오고 있습니다...');
    refreshButton.disabled = true;
  }

  try {
    const body = await requestApi(ARRIVAL_API, {
      stationId: String(selectedStation.stationId)
    }, arrivalServiceKey);
    const arrivals = extractList(body, 'busArrivalList');
    if (requestId !== arrivalRequestId) {
      return;
    }

    arrivalList.replaceChildren();
    if (arrivals.length === 0) {
      setMessage(arrivalMessage, '현재 도착 정보가 없습니다.');
    } else {
      const fragment = document.createDocumentFragment();
      arrivals.forEach((arrival) => fragment.append(createArrivalCard(arrival)));
      arrivalList.append(fragment);
      setMessage(arrivalMessage, '');
    }
    updatedAt.textContent = `마지막 업데이트 ${new Intl.DateTimeFormat('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(new Date())}`;
  } catch (error) {
    if (requestId === arrivalRequestId) {
      setMessage(
        arrivalMessage,
        `버스도착정보 API: ${error instanceof Error ? error.message : '조회에 실패했습니다.'}`,
        'error'
      );
    }
  } finally {
    if (requestId === arrivalRequestId) {
      refreshButton.disabled = false;
    }
  }
}

function selectStation(station) {
  selectedStation = station;
  selectedStationName.textContent = stationName(station);
  const mobileNo = station.mobileNo ? `정류소 번호 ${station.mobileNo}` : '정류소 번호 정보 없음';
  const region = station.regionName ? ` · ${station.regionName}` : '';
  selectedStationMeta.textContent = `${mobileNo}${region}`;
  arrivalSection.hidden = false;

  if (refreshTimer) {
    window.clearInterval(refreshTimer);
  }
  loadArrivals(false);
  refreshTimer = window.setInterval(() => loadArrivals(true), REFRESH_INTERVAL);
}

apiKeyForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!apiKeyForm.reportValidity()) {
    return;
  }

  let nextStationServiceKey;
  let nextArrivalServiceKey;
  try {
    nextStationServiceKey = normalizeServiceKey(stationKeyInput.value);
    nextArrivalServiceKey = normalizeServiceKey(arrivalKeyInput.value);
  } catch (error) {
    setMessage(
      apiStatus,
      error instanceof Error ? error.message : '인증키 형식을 확인해 주세요.',
      'error'
    );
    return;
  }
  if (!nextStationServiceKey || !nextArrivalServiceKey) {
    setMessage(apiStatus, '각 API의 일반 인증키를 모두 입력해 주세요.', 'error');
    return;
  }

  stationServiceKey = nextStationServiceKey;
  arrivalServiceKey = nextArrivalServiceKey;
  stationKeyInput.value = stationServiceKey;
  arrivalKeyInput.value = arrivalServiceKey;
  sessionStorage.setItem(STATION_KEY_STORAGE, stationServiceKey);
  sessionStorage.setItem(ARRIVAL_KEY_STORAGE, arrivalServiceKey);
  stationKeywordInput.disabled = false;
  searchButton.disabled = false;
  setMessage(apiStatus, '두 인증키를 현재 브라우저 탭에 적용했습니다. 정류소를 검색해 주세요.');
  setMessage(searchMessage, '정류소 이름이나 번호를 입력해 주세요.');
  stationKeywordInput.focus();
});

stationSearchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!stationSearchForm.reportValidity()) {
    return;
  }
  if (!stationServiceKey) {
    setMessage(apiStatus, '정류소 조회 API 인증키를 먼저 입력해 주세요.', 'error');
    return;
  }
  searchStations(stationKeywordInput.value.trim());
});

refreshButton.addEventListener('click', () => loadArrivals(false));
