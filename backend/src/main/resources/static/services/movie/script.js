// 영화 예시 데이터는 API 연동 시 실제 상영 데이터로 교체할 수 있습니다.
const sampleMovieList = [ // API 키가 없을 때 화면 체험에 사용할 예시 영화 정보를 모읍니다.
  { id: "spirited-away", title: "센과 치히로의 행방불명", genre: "판타지", rating: "전체", runningTime: 125, score: null, bookingRate: 28.4, status: "now", releaseDate: "2002.06.28", poster: "https://www.ghibli.jp/gallery/chihiro001.jpg", description: "낯선 신들의 세계에 들어선 치히로가 가족을 구하기 위해 용기를 내는 판타지 모험입니다.", times: ["10:20", "12:50", "15:30", "18:10", "20:40"], theaters: ["강남", "코엑스", "수원"] }, // 스튜디오 지브리 공식 장면 사진입니다.
  { id: "howls-moving-castle", title: "하울의 움직이는 성", genre: "판타지", rating: "전체", runningTime: 119, score: null, bookingRate: 22.1, status: "now", releaseDate: "2004.12.23", poster: "https://www.ghibli.jp/gallery/howl001.jpg", description: "마법에 걸린 소피와 마법사 하울이 움직이는 성에서 만나는 이야기입니다.", times: ["09:40", "12:30", "15:20", "18:30", "21:10"], theaters: ["코엑스", "용산", "센텀시티"] }, // 스튜디오 지브리 공식 장면 사진입니다.
  { id: "my-neighbor-totoro", title: "이웃집 토토로", genre: "판타지", rating: "전체", runningTime: 86, score: null, bookingRate: 17.8, status: "now", releaseDate: "1988.09.17", poster: "https://www.ghibli.jp/gallery/totoro001.jpg", description: "시골 마을로 이사 온 자매가 숲의 신비한 이웃 토토로를 만납니다.", times: ["10:00", "13:10", "16:00", "19:20", "22:00"], theaters: ["강남", "용산", "동탄"] }, // 스튜디오 지브리 공식 장면 사진입니다.
  { id: "princess-mononoke", title: "모노노케 히메", genre: "판타지", rating: "12", runningTime: 134, score: null, bookingRate: 13.6, status: "now", releaseDate: "1997.07.12", poster: "https://www.ghibli.jp/gallery/mononoke001.jpg", description: "숲과 인간의 갈등 속에서 아시타카와 산이 공존의 길을 찾습니다.", times: ["11:10", "14:00", "17:15", "20:10"], theaters: ["강남", "코엑스", "송도"] }, // 스튜디오 지브리 공식 장면 사진입니다.
  { id: "kikis-delivery-service", title: "마녀 배달부 키키", genre: "판타지", rating: "전체", runningTime: 102, score: null, bookingRate: 10.2, status: "now", releaseDate: "1989.07.29", poster: "https://www.ghibli.jp/gallery/majo001.jpg", description: "새로운 마을에 도착한 마녀 키키가 빗자루 배달을 시작하며 성장합니다.", times: ["09:20", "11:40", "14:10", "16:30", "18:50"], theaters: ["수원", "동탄", "센텀시티"] }, // 스튜디오 지브리 공식 장면 사진입니다.
  { id: "ponyo", title: "벼랑 위의 포뇨", genre: "판타지", rating: "전체", runningTime: 101, score: null, bookingRate: 7.9, status: "now", releaseDate: "2008.07.19", poster: "https://www.ghibli.jp/gallery/ponyo001.jpg", description: "바다에서 온 포뇨와 소스케의 우정이 마을에 특별한 변화를 가져옵니다.", times: ["10:50", "13:40", "16:20", "19:00"], theaters: ["강남", "용산", "송도"] }, // 스튜디오 지브리 공식 장면 사진입니다.
  { id: "castle-in-the-sky", title: "천공의 성 라퓨타", genre: "모험", rating: "전체", runningTime: 124, score: null, bookingRate: 0, status: "coming", releaseDate: "1986.08.02", poster: "https://www.ghibli.jp/gallery/laputa001.jpg", description: "하늘을 나는 소녀 시타와 파즈가 전설 속 라퓨타를 찾아 떠납니다.", times: ["10:30", "13:30", "16:30", "19:30"] }, // 스튜디오 지브리 공식 장면 사진입니다.
  { id: "nausicaa", title: "바람계곡의 나우시카", genre: "모험", rating: "전체", runningTime: 117, score: null, bookingRate: 0, status: "coming", releaseDate: "1984.03.11", poster: "https://www.ghibli.jp/gallery/nausicaa001.jpg", description: "유독한 숲과 거대한 곤충이 있는 세계에서 나우시카가 생명의 공존을 모색합니다.", times: ["09:50", "12:20", "14:50", "17:20"] } // 스튜디오 지브리 공식 장면 사진입니다.
]; // 지브리 영화 메타데이터 구성을 마칩니다.
let movieList = sampleMovieList; // 현재 화면에서 사용하는 영화 목록입니다.
const KOBIS_DAILY_BOX_OFFICE_URL = "https://www.kobis.or.kr/kobisopenapi/webservice/rest/boxoffice/searchDailyBoxOfficeList.json"; // 실제 일별 박스오피스를 제공하는 KOBIS API 주소입니다.
let isLiveBoxOfficeData = false; // 현재 목록이 실제 API 응답인지 예시 데이터인지 구분합니다.
const theaterList = [ // 지역별 극장 이름과 방문에 필요한 위치 정보를 관리합니다.
  { name: "강남", region: "서울", address: "서울 강남구 강남대로 438", transit: "강남역 11번 출구" }, // 서울 강남 극장 예시입니다.
  { name: "코엑스", region: "서울", address: "서울 강남구 봉은사로 524", transit: "삼성역 5·6번 출구" }, // 서울 코엑스 극장 예시입니다.
  { name: "용산", region: "서울", address: "서울 용산구 한강대로23길 55", transit: "용산역 연결" }, // 서울 용산 극장 예시입니다.
  { name: "수원", region: "경기", address: "경기 수원시 권선구 세화로 134", transit: "수원역 연결" }, // 경기 수원 극장 예시입니다.
  { name: "동탄", region: "경기", address: "경기 화성시 동탄중앙로 220", transit: "동탄 센트럴파크 인근" }, // 경기 동탄 극장 예시입니다.
  { name: "송도", region: "인천", address: "인천 연수구 송도국제대로 123", transit: "테크노파크역 인근" }, // 인천 송도 극장 예시입니다.
  { name: "센텀시티", region: "부산", address: "부산 해운대구 센텀남대로 35", transit: "센텀시티역 연결" } // 부산 센텀시티 극장 예시입니다.
]; // 극장 위치 정보 구성을 마칩니다.
const movieGrid = document.querySelector("#movie-grid"); // 영화 카드를 배치할 목록 영역입니다.
const emptyState = document.querySelector("#empty-state"); // 검색 결과 없음 안내 영역입니다.
const searchInput = document.querySelector("#movie-search"); // 영화 검색 입력란입니다.
const genreFilter = document.querySelector("#genre-filter"); // 장르 선택 메뉴입니다.
const sortSelect = document.querySelector("#sort-select"); // 정렬 기준 메뉴입니다.
const bookingDialog = document.querySelector("#booking-dialog"); // 영화 시간과 좌석을 선택할 예매 창입니다.
const toast = document.querySelector("#toast"); // 동작 결과를 잠시 보여줄 안내 영역입니다.
const regionSelect = document.querySelector("#region-select"); // 빠른 예매에서 고른 지역입니다.
const theaterSelect = document.querySelector("#theater-select"); // 선택 지역의 극장 메뉴입니다.
const quickDateInput = document.querySelector("#quick-date"); // 빠른 예매에서 고른 관람 날짜입니다.
const scheduleList = document.querySelector("#schedule-list"); // 영화별 회차 목록을 배치할 영역입니다.
const scheduleDateTabs = document.querySelector("#schedule-date-tabs"); // 시간표 날짜 선택 버튼을 배치할 영역입니다.
const apiKeyInput = document.querySelector("#kobis-api-key"); // KOBIS API 키 입력란입니다.
const dataSourceStatus = document.querySelector("#data-source-status"); // 실제 데이터 연결 상태를 표시합니다.
const dataSourceMessage = document.querySelector("#data-source-message"); // 영화 정보와 시간표 데이터 출처를 구분해 알립니다.
let activeList = "now"; // 현재 선택한 영화 목록 탭입니다.
let selectedMovie = null; // 예매창에서 선택한 영화입니다.
let selectedTime = ""; // 예매창에서 선택한 상영 시각입니다.
let selectedSeats = new Set(); // 사용자가 선택한 좌석을 저장합니다.
let toastTimer = null; // 이전 안내 메시지 타이머를 관리합니다.
let favoriteIds = new Set(JSON.parse(localStorage.getItem("movieplus-favorites") || "[]")); // 찜한 영화를 브라우저에 기억합니다.
function showToast(message) { // 짧은 안내 메시지를 화면에 보여줍니다.
  toast.textContent = message; // 안내 문구를 안전한 텍스트로 넣습니다.
  toast.classList.add("visible"); // 토스트를 화면에 보이게 만듭니다.
  window.clearTimeout(toastTimer); // 이전 토스트 타이머가 남아 있으면 정리합니다.
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600); // 잠시 후 토스트를 자동으로 숨깁니다.
} // 토스트 표시 함수를 마칩니다.
function createElement(tagName, className, text) { // 영화 콘텐츠에 사용할 HTML 요소를 안전하게 생성합니다.
  const element = document.createElement(tagName); // 원하는 종류의 HTML 요소를 만듭니다.
  if (className) element.className = className; // 디자인을 위한 CSS 이름이 있으면 지정합니다.
  if (text !== undefined) element.textContent = text; // 외부 문자열은 HTML이 아닌 글자로 표시합니다.
  return element; // 만든 요소를 호출한 코드에 돌려줍니다.
} // 요소 생성 함수를 마칩니다.
function getVisibleMovies() { // 현재 탭, 검색어, 장르, 정렬 기준에 맞는 영화를 찾습니다.
  const searchTerm = searchInput.value.trim().toLocaleLowerCase("ko-KR"); // 대소문자와 공백을 정리한 검색어를 읽습니다.
  const selectedGenre = genreFilter.value; // 사용자가 고른 장르를 읽습니다.
  const filteredMovies = movieList.filter((movie) => { // 영화마다 화면에 보여줄 조건인지 확인합니다.
    const matchesTab = activeList === "favorites" ? favoriteIds.has(movie.id) : movie.status === activeList; // 현재 탭에 맞는 영화인지 확인합니다.
    const matchesSearch = movie.title.toLocaleLowerCase("ko-KR").includes(searchTerm); // 영화 제목에 검색어가 있는지 확인합니다.
    const matchesGenre = isLiveBoxOfficeData || selectedGenre === "all" || movie.genre === selectedGenre; // 장르 정보가 없는 실제 API 응답은 장르 필터를 적용하지 않습니다.
    return matchesTab && matchesSearch && matchesGenre; // 모든 검색 조건을 만족하는 영화만 남깁니다.
  }); // 영화 필터링을 마칩니다.
  const sortBy = sortSelect.value; // 현재 선택한 정렬 방식을 확인합니다.
  return filteredMovies.sort((first, second) => { // 선택한 기준에 따라 영화 순서를 정합니다.
    if (sortBy === "rating") return (second.score ?? 0) - (first.score ?? 0); // 평점이 있는 영화부터 높은 순으로 보여줍니다.
    if (sortBy === "title") return first.title.localeCompare(second.title, "ko"); // 제목 가나다순으로 정렬합니다.
    return second.bookingRate - first.bookingRate; // 기본값은 예매율이 높은 순입니다.
  }); // 정렬한 영화 목록을 반환합니다.
} // 영화 목록 계산 함수를 마칩니다.
function createMovieCard(movie, index) { // 영화 한 편의 포스터와 정보를 카드로 만듭니다.
  const card = createElement("article", "movie-card"); // 영화 카드 바깥 요소를 만듭니다.
  const posterWrap = createElement("div", "poster-wrap"); // 포스터와 배지를 묶는 영역입니다.
  const poster = movie.poster ? createElement("img", "poster-image") : createElement("div", "poster-image poster-placeholder"); // 실제 포스터가 없으면 제목 포스터를 만듭니다.
  if (movie.poster) { // 데이터에 포스터 이미지가 있는지 확인합니다.
    poster.src = movie.poster; // 영화 데이터의 포스터 주소를 연결합니다.
    poster.alt = `${movie.title} 공식 장면 이미지`; // 공식 장면 사진임을 보조 기술에 설명합니다.
    poster.loading = "lazy"; // 화면에 가까워질 때 이미지를 불러옵니다.
    poster.onerror = () => { // 공식 이미지 로드가 실패한 경우를 안전하게 표시합니다.
      poster.onerror = null; // 실패 처리 중 반복 이벤트가 발생하지 않게 합니다.
      const fallbackPoster = createElement("div", "poster-placeholder poster-image"); // 출처가 다른 이미지 대신 제목 표지를 만듭니다.
      fallbackPoster.append(createElement("span", "poster-placeholder-label", "STUDIO GHIBLI")); // 이미지 대체 화면에 작품 출처를 표시합니다.
      fallbackPoster.append(createElement("strong", "poster-placeholder-title", movie.title)); // 이미지 대체 화면에 작품 제목을 표시합니다.
      poster.replaceWith(fallbackPoster); // 깨진 이미지를 제목 표지로 바꿉니다.
    }; // 공식 이미지 오류 처리를 마칩니다.
  } else { // KOBIS 응답처럼 포스터가 없는 경우를 처리합니다.
    poster.append(createElement("span", "poster-placeholder-label", "KOBIS BOX OFFICE")); // 포스터 데이터 출처를 표시합니다.
    poster.append(createElement("strong", "poster-placeholder-title", movie.title)); // 실제 영화 제목을 텍스트 포스터로 보여줍니다.
  } // 포스터 이미지 또는 대체 화면 구성을 마칩니다.
  const shade = createElement("div", "poster-shade"); // 포스터 아래쪽에 반투명 그늘을 추가합니다.
  const rank = createElement("span", "poster-rank", String(index + 1)); // 현재 정렬 순위를 표시합니다.
  const favoriteButton = createElement("button", `favorite-button${favoriteIds.has(movie.id) ? " is-favorite" : ""}`, favoriteIds.has(movie.id) ? "♥" : "♡"); // 찜 여부에 따라 하트 버튼을 만듭니다.
  favoriteButton.type = "button"; // 버튼이 폼 제출을 하지 않도록 설정합니다.
  favoriteButton.setAttribute("aria-label", `${movie.title} ${favoriteIds.has(movie.id) ? "찜 취소" : "찜하기"}`); // 보조 기술에 버튼 동작을 설명합니다.
  favoriteButton.addEventListener("click", () => toggleFavorite(movie.id)); // 하트를 누르면 찜 상태를 바꿉니다.
  const posterMeta = createElement("div", "poster-meta"); // 포스터 등급과 예매율을 담습니다.
  const ratingLabel = movie.rating === "전체" ? "전체" : movie.rating ? `${movie.rating}세` : "등급 미제공"; // 관람 등급이 없을 때도 정확히 안내합니다.
  const ratingClass = movie.rating ? "movie-rating" : "movie-rating unavailable"; // 등급 정보가 없는 경우 별도 스타일을 적용합니다.
  const rateLabel = isLiveBoxOfficeData ? `${movie.rateLabel || "매출 점유율"} ${Number(movie.bookingRate).toFixed(1)}%` : movie.status === "coming" ? "다른 지브리 작품" : "STUDIO GHIBLI"; // 실제 점유율과 지브리 작품 배지를 구분합니다.
  posterMeta.append(createElement("span", ratingClass, ratingLabel)); // 관람 등급이나 미제공 상태를 표시합니다.
  posterMeta.append(createElement("span", "movie-booking-rate", rateLabel)); // 예매율 또는 실제 박스오피스 점유율을 표시합니다.
  posterWrap.append(poster, shade, rank, favoriteButton, posterMeta); // 포스터 구성 요소를 한 영역에 넣습니다.
  const title = createElement("h3", "movie-title", movie.title); // 영화 제목을 카드에 표시합니다.
  const subtitle = createElement("div", "movie-subtitle"); // 장르와 평점을 나란히 표시합니다.
  subtitle.append(createElement("span", "movie-genre", `${movie.genre || "장르 미제공"} · ${movie.runningTime ? `${movie.runningTime}분` : "러닝타임 미제공"}`)); // API에서 없는 장르와 러닝타임은 정확히 표시합니다.
  subtitle.append(createElement("span", "movie-score", Number.isFinite(movie.score) ? `★ ${movie.score.toFixed(1)}` : isLiveBoxOfficeData ? "평점 미제공" : "GHIBLI")); // 임의 평점 대신 예시 작품 모음임을 표시합니다.
  const actions = createElement("div", "movie-card-actions"); // 상세와 예매 버튼을 한 줄에 둡니다.
  const detailButton = createElement("button", "detail-button", "상세 정보"); // 영화 설명을 여는 버튼입니다.
  detailButton.type = "button"; // 버튼 기본 제출 동작을 막습니다.
  detailButton.addEventListener("click", () => showMovieDetails(movie)); // 버튼을 누르면 영화 정보를 안내합니다.
  const canBookMovie = !isLiveBoxOfficeData && movie.status === "now"; // 실제 상영 정보가 있는 데모 모드에서만 좌석 선택을 허용합니다.
  const reserveLabel = canBookMovie ? "예매 체험" : isLiveBoxOfficeData ? "시간표 미제공" : "작품 모음"; // 실제 예매가 아닌 체험 동작임을 버튼에서 알립니다.
  const reserveButton = createElement("button", "reserve-button", reserveLabel); // 좌석 선택 또는 상태 안내 버튼입니다.
  reserveButton.type = "button"; // 버튼 기본 제출 동작을 막습니다.
  reserveButton.disabled = !canBookMovie; // 시간표 API가 없는 영화에는 좌석 예매를 제공하지 않습니다.
  if (canBookMovie) reserveButton.addEventListener("click", () => openBookingDialog(movie)); // 데모 데이터일 때만 예매 체험창을 엽니다.
  actions.append(detailButton, reserveButton); // 두 버튼을 카드 안에 넣습니다.
  card.append(posterWrap, title, subtitle, actions); // 완성한 영화 정보를 카드에 배치합니다.
  return card; // 영화 카드 요소를 반환합니다.
} // 영화 카드 생성 함수를 마칩니다.
function renderMovies() { // 현재 조건에 맞는 영화 카드들을 화면에 다시 그립니다.
  const visibleMovies = getVisibleMovies(); // 검색과 필터를 적용한 영화 목록을 가져옵니다.
  movieGrid.replaceChildren(...visibleMovies.map((movie, index) => createMovieCard(movie, index))); // 이전 카드를 새 영화 목록으로 바꿉니다.
  emptyState.hidden = visibleMovies.length > 0; // 결과가 없을 때만 빈 목록 안내를 표시합니다.
  movieGrid.hidden = visibleMovies.length === 0; // 결과가 없으면 영화 카드 영역을 숨깁니다.
  const nowTab = document.querySelector("#now-tab"); // 현재 데이터 탭을 찾습니다.
  nowTab.firstChild.textContent = isLiveBoxOfficeData ? "전일 박스오피스 " : "지브리 대표작 "; // API와 지브리 예시 데이터를 탭에서 구분합니다.
  nowTab.querySelector("span").textContent = String(movieList.filter((movie) => movie.status === "now").length); // 현재 탭의 영화 수를 표시합니다.
  document.querySelector("#coming-tab").hidden = isLiveBoxOfficeData; // KOBIS에서 제공하지 않는 개봉 예정 탭은 실제 데이터 모드에서 숨깁니다.
  document.querySelector("#movies .section-kicker").textContent = isLiveBoxOfficeData ? "KOBIS DAILY BOX OFFICE" : "STUDIO GHIBLI COLLECTION"; // 영화 영역의 데이터 종류를 표시합니다.
  genreFilter.disabled = isLiveBoxOfficeData; // KOBIS가 장르를 제공하지 않으면 장르 필터를 비활성화합니다.
  sortSelect.querySelector('option[value="rating"]').disabled = isLiveBoxOfficeData; // 평점이 제공되지 않을 때 평점 정렬을 막습니다.
  sortSelect.querySelector('option[value="booking"]').textContent = isLiveBoxOfficeData ? "매출 점유율순" : "추천 순"; // 가상 예매율 대신 지브리 추천 순서라고 표시합니다.
  document.querySelector("#load-kobis-button").disabled = isLiveBoxOfficeData; // 이미 실제 목록이면 중복으로 요청하지 않게 합니다.
  document.querySelector("#clear-api-key-button").disabled = !isLiveBoxOfficeData && !localStorage.getItem("kobis-api-key"); // 지울 API 키가 있을 때만 키 삭제 버튼을 켭니다.
  regionSelect.disabled = isLiveBoxOfficeData; // 실제 시간표 API가 없을 때 데모 지점 선택을 막습니다.
  theaterSelect.disabled = isLiveBoxOfficeData; // 실제 시간표 API가 없을 때 데모 극장 선택을 막습니다.
  quickDateInput.disabled = isLiveBoxOfficeData; // 실제 회차 데이터가 없을 때 시간표 날짜 선택을 막습니다.
  document.querySelector("#quick-book-button").disabled = isLiveBoxOfficeData; // 연결되지 않은 실제 상영시간표 버튼을 비활성화합니다.
  dataSourceMessage.textContent = isLiveBoxOfficeData ? "KOBIS 실제 일별 박스오피스 목록입니다. 포스터·극장별 시간·잔여 좌석은 API에서 제공되지 않습니다." : "지브리 작품 예시 목록입니다. 썸네일은 스튜디오 지브리 공식 장면 사진이며 상영 시간표와 예매는 실제 정보가 아닙니다."; // 영화 데이터의 출처와 한계를 화면에 표시합니다.
} // 영화 목록 그리기 함수를 마칩니다.
function toggleFavorite(movieId) { // 영화의 찜 상태를 추가하거나 취소합니다.
  if (favoriteIds.has(movieId)) favoriteIds.delete(movieId); // 이미 찜한 영화면 목록에서 제거합니다.
  else favoriteIds.add(movieId); // 찜하지 않은 영화면 목록에 추가합니다.
  localStorage.setItem("movieplus-favorites", JSON.stringify([...favoriteIds])); // 브라우저를 닫아도 찜 목록이 남도록 저장합니다.
  renderMovies(); // 새 찜 상태에 맞춰 영화 목록을 다시 그립니다.
  showToast(favoriteIds.has(movieId) ? "찜한 영화에 추가했어요." : "찜한 영화에서 삭제했어요."); // 변경 결과를 알려줍니다.
} // 찜 상태 변경 함수를 마칩니다.
function setActiveList(listName) { // 현재 상영, 상영 예정, 찜 목록 탭을 전환합니다.
  activeList = listName; // 새로 선택한 탭 상태를 기억합니다.
  document.querySelectorAll(".movie-tab").forEach((tab) => { // 모든 탭의 선택 상태를 업데이트합니다.
    const isActive = tab.dataset.list === listName; // 탭이 현재 선택된 목록인지 확인합니다.
    tab.classList.toggle("active", isActive); // 선택된 탭에 강조 스타일을 적용합니다.
    tab.setAttribute("aria-selected", String(isActive)); // 보조 기술에 선택 상태를 알려줍니다.
  }); // 탭 선택 상태 갱신을 마칩니다.
  renderMovies(); // 새 탭에 해당하는 영화 목록을 표시합니다.
} // 탭 전환 함수를 마칩니다.
function formatDateOption(date) { // 날짜 선택 메뉴에 표시할 한글 날짜를 만듭니다.
  const weekday = new Intl.DateTimeFormat("ko-KR", { weekday: "short" }).format(date); // 요일을 한글 짧은 이름으로 바꿉니다.
  const month = date.getMonth() + 1; // 월은 0부터 시작하므로 실제 월로 바꿉니다.
  const day = date.getDate(); // 날짜의 일을 가져옵니다.
  return `${month}월 ${day}일 (${weekday})`; // 읽기 쉬운 날짜 문장을 반환합니다.
} // 날짜 표시 함수를 마칩니다.
function populateBookingDates() { // 오늘부터 일주일 날짜를 예매 메뉴에 채웁니다.
  const dateSelect = document.querySelector("#booking-date"); // 예매 날짜 선택 메뉴를 찾습니다.
  const today = new Date(); // 오늘 날짜를 가져옵니다.
  dateSelect.replaceChildren(); // 이전 날짜 목록을 비웁니다.
  for (let offset = 0; offset < 7; offset += 1) { // 오늘을 포함해 7일을 반복합니다.
    const date = new Date(today); // 오늘 날짜를 복사해 원본이 바뀌지 않게 합니다.
    date.setDate(today.getDate() + offset); // 반복하는 일수만큼 날짜를 이동합니다.
    const option = createElement("option", "", formatDateOption(date)); // 날짜 이름을 옵션으로 만듭니다.
    option.value = getLocalDateString(date); // 시간대 오차 없이 날짜 값을 YYYY-MM-DD 형식으로 저장합니다.
    dateSelect.append(option); // 날짜 메뉴에 새 옵션을 넣습니다.
  } // 날짜 옵션 만들기를 마칩니다.
} // 예매 날짜 메뉴 구성 함수를 마칩니다.
function renderShowtimes() { // 선택한 영화와 날짜의 상영 회차 버튼을 그립니다.
  const showtimeList = document.querySelector("#showtime-list"); // 상영 회차 버튼을 배치할 영역입니다.
  selectedTime = ""; // 회차가 바뀌면 이전 선택을 초기화합니다.
  selectedSeats.clear(); // 회차가 바뀌면 선택 좌석을 초기화합니다.
  showtimeList.replaceChildren(); // 이전 시간 버튼을 제거합니다.
  const dateValue = document.querySelector("#booking-date").value; // 예매 창에서 선택한 날짜를 가져옵니다.
  const showings = getScheduleTimes(selectedMovie, dateValue, document.querySelector("#booking-theater").value); // 선택한 날짜와 예매 극장의 회차 정보를 가져옵니다.
  showings.forEach((showing) => { // 영화 데이터에 있는 회차를 버튼으로 만듭니다.
    const button = createElement("button", "showtime-button", ""); // 상영 회차 버튼을 만듭니다.
    button.type = "button"; // 버튼이 폼을 제출하지 않게 합니다.
    button.dataset.time = showing.time; // 시간표에서 회차를 미리 선택할 수 있도록 시각을 저장합니다.
    button.append(createElement("span", "", showing.time)); // 상영 시작 시각을 표시합니다.
    button.append(createElement("small", "", `${showing.hall} · 잔여 ${showing.seats}석`)); // 상영관과 남은 좌석 수를 표시합니다.
    button.addEventListener("click", () => { // 회차 버튼을 선택했을 때 실행합니다.
      selectedTime = showing.time; // 선택한 회차를 기억합니다.
      selectedSeats.clear(); // 새 회차에서는 좌석 선택을 다시 시작합니다.
      showtimeList.querySelectorAll(".showtime-button").forEach((item) => item.classList.remove("active")); // 이전 선택 표시를 지웁니다.
      button.classList.add("active"); // 선택한 회차 버튼을 강조합니다.
      renderSeatMap(); // 선택한 회차의 좌석 선택 상태를 새로 표시합니다.
      updateBookingTotal(); // 좌석 수와 예매 금액을 갱신합니다.
    }); // 회차 선택 동작을 연결합니다.
    showtimeList.append(button); // 회차 버튼을 시간표 영역에 넣습니다.
  }); // 영화의 모든 회차를 표시합니다.
  if (showings.length === 0) showtimeList.append(createElement("p", "schedule-empty", "오늘 상영이 종료되었거나 등록된 회차가 없습니다.")); // 선택 날짜에 회차가 없으면 안내합니다.
} // 시간표 표시 함수를 마칩니다.
function renderSeatMap() { // 상영 회차의 좌석 배치도를 만들고 선택 상태를 그립니다.
  const seatMap = document.querySelector("#seat-map"); // 좌석을 배치할 격자 영역입니다.
  seatMap.replaceChildren(); // 이전 좌석 표시를 비웁니다.
  const rowNames = ["A", "B", "C", "D", "E", "F"]; // 좌석 행 이름을 정의합니다.
  rowNames.forEach((rowName, rowIndex) => { // 각 행마다 좌석을 생성합니다.
    seatMap.append(createElement("span", "seat-row-label", rowName)); // 행의 알파벳을 맨 앞에 표시합니다.
    for (let seatNumber = 1; seatNumber <= 10; seatNumber += 1) { // 한 행에 열 좌석을 배치합니다.
      const seatName = `${rowName}${seatNumber}`; // 행과 번호를 합쳐 좌석 이름을 만듭니다.
      const isOccupied = (rowIndex * 3 + seatNumber * 7) % 13 === 0; // 예시 좌석 몇 개를 이미 선택된 상태로 표시합니다.
      const isSelected = selectedSeats.has(seatName); // 해당 좌석이 현재 사용자가 고른 좌석인지 확인합니다.
      const seatButton = createElement("button", `seat-button${isSelected ? " selected" : ""}${isOccupied ? " occupied" : ""}`, String(seatNumber)); // 좌석 상태에 맞는 버튼을 만듭니다.
      seatButton.type = "button"; // 좌석 버튼이 폼을 제출하지 않도록 합니다.
      seatButton.disabled = isOccupied || !selectedTime; // 이미 선택된 좌석이나 회차 미선택 상태에서는 조작을 막습니다.
      seatButton.setAttribute("aria-label", `${seatName} 좌석${isOccupied ? " 선택 불가" : isSelected ? " 선택됨" : " 선택 가능"}`); // 좌석 상태를 보조 기술에 알립니다.
      seatButton.addEventListener("click", () => toggleSeat(seatName)); // 좌석을 누르면 선택 상태를 바꿉니다.
      seatMap.append(seatButton); // 좌석을 행에 추가합니다.
    } // 한 행의 좌석을 모두 만듭니다.
  }); // 모든 좌석 행의 생성을 마칩니다.
} // 좌석 배치도 생성 함수를 마칩니다.
function toggleSeat(seatName) { // 선택 가능한 좌석을 추가하거나 선택 취소합니다.
  if (selectedSeats.has(seatName)) selectedSeats.delete(seatName); // 이미 선택한 좌석을 누르면 선택 해제합니다.
  else if (selectedSeats.size >= 4) { showToast("좌석은 한 번에 최대 4개까지 선택할 수 있어요."); return; } // 선택 한도를 넘기면 안내하고 멈춥니다.
  else selectedSeats.add(seatName); // 선택하지 않은 좌석은 선택 목록에 추가합니다.
  renderSeatMap(); // 바뀐 좌석 상태를 다시 표시합니다.
  updateBookingTotal(); // 선택 좌석과 금액을 다시 계산합니다.
} // 좌석 선택 변경 함수를 마칩니다.
function updateBookingTotal() { // 좌석 선택 상황과 예상 금액을 표시합니다.
  const seatLabel = document.querySelector("#selected-seat-label"); // 선택 좌석 이름을 보여줄 영역입니다.
  const totalPrice = document.querySelector("#total-price"); // 전체 예매 예상 금액을 보여줄 영역입니다.
  const confirmButton = document.querySelector("#confirm-booking"); // 예매 확인 버튼입니다.
  const seats = [...selectedSeats].sort(); // 선택 좌석 이름을 순서대로 정리합니다.
  const price = seats.length * 14000; // 데모 성인 요금으로 좌석별 금액을 계산합니다.
  seatLabel.textContent = seats.length ? seats.join(", ") : "좌석을 선택해 주세요"; // 좌석이 있으면 번호를, 없으면 안내를 표시합니다.
  totalPrice.textContent = `${price.toLocaleString("ko-KR")}원`; // 원화 금액을 천 단위 구분으로 표시합니다.
  confirmButton.disabled = seats.length === 0; // 좌석이 하나 이상 선택된 경우에만 다음 단계로 진행합니다.
} // 예매 금액 갱신 함수를 마칩니다.
function openBookingDialog(movie, selectedShowing = {}) { // 선택 영화와 회차 정보로 좌석 예매창을 엽니다.
  selectedMovie = movie; // 현재 예매할 영화를 기억합니다.
  selectedTime = ""; // 새 영화의 회차 선택을 초기화합니다.
  selectedSeats.clear(); // 새 영화의 좌석 선택을 초기화합니다.
  const summary = document.querySelector("#booking-movie-summary"); // 영화 정보를 표시할 영역입니다.
  const poster = createElement("img", "summary-poster"); // 작은 영화 포스터를 만듭니다.
  poster.src = movie.poster; // 영화 포스터 이미지를 연결합니다.
  poster.alt = ""; // 제목이 별도 표시되므로 중복되는 대체 문구는 비웁니다.
  const text = createElement("div", "summary-copy"); // 제목과 상세 정보를 담을 영역입니다.
  text.append(createElement("p", "summary-title", movie.title)); // 영화 제목을 표시합니다.
  text.append(createElement("p", "summary-detail", `${movie.genre} · ${movie.runningTime}분 · ${movie.rating} 관람가`)); // 장르, 시간, 관람 등급을 표시합니다.
  summary.replaceChildren(poster, text); // 선택된 영화 정보로 요약 영역을 바꿉니다.
  populateBookingDates(); // 관람 날짜 선택 메뉴를 채웁니다.
  populateBookingTheaters(); // 모든 예매 가능 극장을 선택 메뉴에 채웁니다.
  document.querySelector("#booking-date").value = selectedShowing.date || quickDateInput.value; // 시간표에서 선택한 날짜를 예매창에도 적용합니다.
  document.querySelector("#booking-theater").value = selectedShowing.theater || theaterSelect.value; // 시간표에서 선택한 극장을 예매창에도 적용합니다.
  renderShowtimes(); // 영화별 상영 회차를 표시합니다.
  if (selectedShowing.time) document.querySelector(`.showtime-button[data-time="${selectedShowing.time}"]`)?.click(); // 시간표에서 누른 회차를 미리 선택합니다.
  renderSeatMap(); // 좌석 지도를 초기 상태로 표시합니다.
  updateBookingTotal(); // 초기 선택 금액을 표시합니다.
  bookingDialog.showModal(); // 예매 대화상자를 화면에 띄웁니다.
} // 예매창 열기 함수를 마칩니다.
function showMovieDetails(movie) { // 선택한 영화의 포스터, 소개, 주요 정보를 상세 창에 표시합니다.
  const detailDialog = document.querySelector("#detail-dialog"); // 영화 상세 대화상자를 찾습니다.
  const detailTitle = document.querySelector("#detail-dialog-title"); // 상세 창 제목 영역을 찾습니다.
  const detailContent = document.querySelector("#detail-content"); // 영화 정보를 넣을 영역을 찾습니다.
  const poster = movie.poster ? createElement("img", "detail-poster-image") : createElement("div", "detail-poster-placeholder"); // 포스터가 없는 API 영화에는 제목 표지를 만듭니다.
  if (movie.poster) { // 데이터에 포스터 이미지가 있는지 확인합니다.
    poster.src = movie.poster; // 영화 포스터 이미지를 연결합니다.
    poster.alt = `${movie.title} 공식 장면 이미지`; // 공식 장면 사진을 대체 설명에 표시합니다.
  } else { // 포스터가 없는 경우 제목과 출처를 표시합니다.
    poster.append(createElement("span", "poster-placeholder-label", isLiveBoxOfficeData ? "KOBIS BOX OFFICE" : "STUDIO GHIBLI")); // 데이터 출처를 표지에 표시합니다.
    poster.append(createElement("strong", "poster-placeholder-title", movie.title)); // 영화 제목을 표지에 표시합니다.
  } // 포스터 표시 구성을 마칩니다.
  const posterFrame = createElement("div", "detail-poster-frame"); // 포스터의 너비와 비율을 고정합니다.
  posterFrame.append(poster); // 포스터를 고정 크기 프레임에 넣습니다.
  const information = createElement("div", "detail-information"); // 텍스트 정보를 묶을 영역을 만듭니다.
  const genreLabel = movie.genre || "정보 미제공"; // 장르 정보가 없는 경우의 표시 문구입니다.
  information.append(createElement("p", "detail-genre", genreLabel)); // 장르를 영화 제목 위에 표시합니다.
  detailTitle.textContent = movie.title; // 선택한 영화 제목으로 창 제목을 바꿉니다.
  const facts = createElement("dl", "detail-facts"); // 장르 외 주요 정보를 목록으로 표시합니다.
  const factItems = [ // 영화의 확인 가능한 세부 정보를 모읍니다.
    ["러닝타임", movie.runningTime ? `${movie.runningTime}분` : "정보 미제공"], // 영화 상영 길이입니다.
    ["관람 등급", movie.rating ? movie.rating === "전체" ? "전체 관람가" : `${movie.rating}세 이상` : "정보 미제공"], // 관람 등급 또는 미제공 상태입니다.
    ["개봉일", movie.releaseDate || "정보 미제공"] // 영화 개봉일 또는 미제공 상태입니다.
  ]; // 주요 영화 정보 구성을 마칩니다.
  factItems.forEach(([label, value]) => { // 각 항목을 설명 목록으로 만듭니다.
    facts.append(createElement("dt", "", label)); // 정보 이름을 표시합니다.
    facts.append(createElement("dd", "", value)); // 해당 정보 값을 표시합니다.
  }); // 영화 정보 목록 구성을 마칩니다.
  const descriptionTitle = createElement("h3", "detail-description-title", isLiveBoxOfficeData ? "박스오피스 정보" : "작품 소개"); // 데이터 출처에 맞는 소개 제목을 표시합니다.
  const description = createElement("p", "detail-description", movie.description || "이 영화의 상세 소개는 제공되지 않습니다."); // 줄거리 또는 API 요약 정보를 표시합니다.
  const source = createElement("p", "detail-source", isLiveBoxOfficeData ? "출처: KOBIS 일별 박스오피스" : "출처: 스튜디오 지브리 공식 작품 장면 사진"); // 정보 출처를 사용자에게 알립니다.
  information.append(facts, descriptionTitle, description, source); // 영화 정보를 순서대로 배치합니다.
  detailContent.replaceChildren(posterFrame, information); // 이전 영화 정보를 새 영화 상세로 교체합니다.
  detailDialog.showModal(); // 영화 상세 창을 화면에 엽니다.
} // 영화 상세 정보 함수를 마칩니다.
function confirmBooking() { // 선택 정보를 정리해 예매 데모를 마무리합니다.
  if (!selectedMovie || !selectedTime || selectedSeats.size === 0) return; // 영화, 회차, 좌석이 모두 선택됐는지 확인합니다.
  const dateLabel = document.querySelector("#booking-date").selectedOptions[0].textContent; // 선택한 날짜를 화면 문구로 가져옵니다.
  const theater = document.querySelector("#booking-theater").value; // 선택한 극장 이름을 가져옵니다.
  const seats = [...selectedSeats].sort().join(", "); // 선택한 좌석을 읽기 쉬운 문자열로 바꿉니다.
  bookingDialog.close(); // 예매창을 닫습니다.
  showToast(`${selectedMovie.title} · ${dateLabel} · ${theater} ${selectedTime} · ${seats} 좌석 예매 체험 완료`); // 데모 예매 요약을 표시합니다.
} // 예매 확인 함수를 마칩니다.
function getLocalDateString(date) { // 날짜를 현지 시간대 기준 YYYY-MM-DD 문자열로 바꿉니다.
  const year = date.getFullYear(); // 날짜의 연도를 가져옵니다.
  const month = String(date.getMonth() + 1).padStart(2, "0"); // 월을 두 자리 숫자로 만듭니다.
  const day = String(date.getDate()).padStart(2, "0"); // 일을 두 자리 숫자로 만듭니다.
  return `${year}-${month}-${day}`; // 날짜 입력에 사용할 문자열을 반환합니다.
} // 날짜 문자열 함수를 마칩니다.
function setQuickDateMinimum() { // 빠른 예매 날짜를 오늘부터 7일 사이로 제한합니다.
  const dateInput = quickDateInput; // 빠른 예매 날짜 입력을 사용합니다.
  const today = new Date(); // 오늘 날짜를 가져옵니다.
  const localDate = getLocalDateString(today); // 현지 날짜를 문자열로 만듭니다.
  const lastDate = new Date(today); // 선택 가능한 마지막 날짜를 계산하기 위해 오늘을 복사합니다.
  lastDate.setDate(today.getDate() + 6); // 오늘부터 6일 뒤까지 선택할 수 있도록 합니다.
  dateInput.min = localDate; // 과거 날짜는 고를 수 없게 설정합니다.
  dateInput.max = getLocalDateString(lastDate); // 7일 이후 날짜는 선택할 수 없게 설정합니다.
  dateInput.value = localDate; // 오늘 날짜를 기본 선택값으로 둡니다.
} // 날짜 입력 초기화 함수를 마칩니다.
function populateTheaterOptions() { // 지역에 해당하는 극장만 빠른 예매 메뉴에 표시합니다.
  const availableTheaters = theaterList.filter((theater) => theater.region === regionSelect.value); // 선택한 지역의 극장을 찾습니다.
  theaterSelect.replaceChildren(...availableTheaters.map((theater) => { // 이전 극장 목록을 새 지역에 맞게 바꿉니다.
    const option = createElement("option", "", `${theater.name} · ${theater.region}`); // 지점명과 지역을 옵션에 표시합니다.
    option.value = theater.name; // 지점명을 선택값으로 사용합니다.
    return option; // 완성한 극장 옵션을 목록에 전달합니다.
  })); // 지역별 극장 메뉴를 갱신합니다.
  populateBookingTheaters(); // 예매 창의 극장 선택도 최신 목록으로 맞춥니다.
} // 지역별 극장 메뉴 함수를 마칩니다.
function populateBookingTheaters() { // 예매 창에서 선택할 수 있는 극장 목록을 만듭니다.
  const bookingTheater = document.querySelector("#booking-theater"); // 예매 창의 극장 메뉴를 찾습니다.
  bookingTheater.replaceChildren(...theaterList.map((theater) => { // 모든 극장을 예매 메뉴에 넣습니다.
    const option = createElement("option", "", `${theater.name} · ${theater.region}`); // 지점명과 지역을 함께 표시합니다.
    option.value = theater.name; // 극장 이름을 선택값으로 사용합니다.
    return option; // 완성한 극장 옵션을 목록에 전달합니다.
  })); // 예매용 극장 메뉴 구성을 마칩니다.
} // 예매 극장 메뉴 함수를 마칩니다.
function getScheduleTimes(movie, dateValue, theaterName = theaterSelect.value) { // 영화, 날짜, 극장에 해당하는 회차·상영관·잔여석 예시를 반환합니다.
  const theaterIndex = Math.max(0, theaterList.findIndex((theater) => theater.name === theaterName)); // 선택 극장에 따라 상영관 번호를 다르게 만듭니다.
  const allShowings = movie.times.map((time, index) => ({ time, hall: `${(theaterIndex + index) % 8 + 1}관`, seats: Math.max(3, 32 - index * 5 - theaterIndex * 2) })); // 각 회차의 예시 상영관과 잔여석을 만듭니다.
  if (dateValue !== getLocalDateString(new Date())) return allShowings; // 오늘이 아닌 날짜는 모든 예시 회차를 보여줍니다.
  const now = new Date(); // 현재 시각을 가져옵니다.
  const currentMinutes = now.getHours() * 60 + now.getMinutes(); // 현재 시각을 분 단위 숫자로 바꿉니다.
  return allShowings.filter((showing) => { // 오늘 이미 시작한 회차는 시간표에서 제외합니다.
    const [hour, minute] = showing.time.split(":").map(Number); // 회차의 시와 분을 숫자로 분리합니다.
    return hour * 60 + minute > currentMinutes + 10; // 지금부터 10분 이후 시작하는 회차만 남깁니다.
  }); // 오늘 남은 회차 목록을 반환합니다.
} // 날짜별 상영 회차 계산 함수를 마칩니다.
function renderScheduleDates() { // 오늘부터 7일 날짜를 시간표 탭으로 표시합니다.
  const today = new Date(); // 기준이 되는 오늘 날짜를 가져옵니다.
  scheduleDateTabs.replaceChildren(); // 이전 날짜 버튼을 비웁니다.
  for (let offset = 0; offset < 7; offset += 1) { // 오늘부터 일주일 동안 날짜 버튼을 만듭니다.
    const date = new Date(today); // 원본 날짜가 바뀌지 않도록 새 날짜를 만듭니다.
    date.setDate(today.getDate() + offset); // 날짜를 하루씩 이동합니다.
    const dateValue = getLocalDateString(date); // 입력과 비교할 날짜 문자열을 만듭니다.
    const button = createElement("button", `schedule-date-button${quickDateInput.value === dateValue ? " active" : ""}`); // 선택 날짜를 강조하는 버튼을 만듭니다.
    button.type = "button"; // 버튼이 양식을 제출하지 않게 합니다.
    button.setAttribute("role", "tab"); // 날짜 선택을 탭으로 알려줍니다.
    button.setAttribute("aria-selected", String(quickDateInput.value === dateValue)); // 보조 기술에 선택 날짜를 전달합니다.
    button.append(createElement("strong", "", `${date.getMonth() + 1}.${String(date.getDate()).padStart(2, "0")}`)); // 월과 일을 숫자로 표시합니다.
    button.append(createElement("span", "", offset === 0 ? "오늘" : new Intl.DateTimeFormat("ko-KR", { weekday: "short" }).format(date))); // 오늘 또는 요일을 표시합니다.
    button.addEventListener("click", () => { // 날짜 버튼을 눌렀을 때 시간표를 갱신합니다.
      quickDateInput.value = dateValue; // 빠른 예매 날짜를 선택 날짜와 동기화합니다.
      renderShowtimeSchedule(); // 해당 날짜의 시간표를 다시 표시합니다.
    }); // 날짜 선택 동작을 연결합니다.
    scheduleDateTabs.append(button); // 날짜 탭을 시간표 위에 추가합니다.
  } // 7일 날짜 탭 구성을 마칩니다.
} // 시간표 날짜 탭 함수를 마칩니다.
function createScheduleMovieRow(movie, movieIndex) { // 영화 한 편의 지점별 시간표 행을 만듭니다.
  const row = createElement("article", "schedule-row"); // 영화 시간표 행을 생성합니다.
  const movieInfo = createElement("div", "schedule-movie"); // 영화 포스터와 정보를 담습니다.
  const poster = createElement("img", "schedule-poster"); // 시간표용 작은 포스터를 만듭니다.
  poster.src = movie.poster; // 영화 포스터 이미지를 연결합니다.
  poster.alt = `${movie.title} 공식 장면 이미지`; // 공식 장면 사진을 대체 설명에 표시합니다.
  poster.loading = "lazy"; // 화면에 가까워질 때 포스터를 불러옵니다.
  const details = createElement("div", "schedule-movie-details"); // 영화 제목과 세부 정보를 담습니다.
  details.append(createElement("h3", "", movie.title)); // 영화 제목을 표시합니다.
  details.append(createElement("p", "", `${movie.rating === "전체" ? "전체 관람가" : `${movie.rating}세 이상`} · ${movie.runningTime}분`)); // 관람 등급과 러닝타임을 표시합니다.
  movieInfo.append(poster, details); // 작은 포스터와 영화 정보를 묶습니다.
  const times = createElement("div", "schedule-times"); // 상영 회차 버튼을 담습니다.
  const showings = getScheduleTimes(movie, quickDateInput.value, theaterSelect.value); // 선택 극장과 날짜에 맞는 회차를 가져옵니다.
  showings.forEach((showing, showingIndex) => { // 각 회차를 누를 수 있는 버튼으로 만듭니다.
    const button = createElement("button", "schedule-time-button"); // 시간 선택 버튼을 생성합니다.
    button.type = "button"; // 버튼의 기본 폼 동작을 막습니다.
    button.setAttribute("aria-label", `${movie.title} ${showing.time} ${showing.hall} 잔여 ${showing.seats}석 예매`); // 버튼의 영화와 회차 정보를 읽어 줍니다.
    button.append(createElement("strong", "", showing.time)); // 상영 시작 시각을 크게 표시합니다.
    button.append(createElement("span", "", `${showing.hall} · 잔여 ${showing.seats}석`)); // 상영관과 잔여 좌석을 표시합니다.
    button.addEventListener("click", () => openBookingDialog(movie, { theater: theaterSelect.value, date: quickDateInput.value, time: showing.time })); // 선택 회차를 예매 창에 전달합니다.
    times.append(button); // 시간 선택 버튼을 영화 행에 추가합니다.
  }); // 영화별 회차 버튼 구성을 마칩니다.
  if (showings.length === 0) times.append(createElement("p", "schedule-empty", "오늘 상영이 종료되었습니다.")); // 오늘 남은 회차가 없으면 종료 안내를 표시합니다.
  row.append(movieInfo, times); // 영화 정보와 회차를 한 줄에 배치합니다.
  row.style.setProperty("--schedule-order", String(movieIndex)); // 영화 행별로 확장 가능한 순서 변수를 지정합니다.
  return row; // 완성한 영화 시간표 행을 반환합니다.
} // 영화 시간표 행 생성 함수를 마칩니다.
function renderShowtimeSchedule() { // 선택 지역, 극장, 날짜에 맞는 전체 시간표를 표시합니다.
  const selectedTheater = theaterList.find((theater) => theater.name === theaterSelect.value); // 현재 선택된 극장 정보를 찾습니다.
  renderScheduleDates(); // 날짜 탭의 선택 상태를 최신화합니다.
  if (isLiveBoxOfficeData) { // 실제 박스오피스 모드에서는 가짜 지점 시간표를 보여주지 않습니다.
    document.querySelector("#schedule-location").textContent = "KOBIS는 영화별 극장 위치와 실시간 회차를 제공하지 않습니다."; // API가 제공하는 범위를 명확히 표시합니다.
    document.querySelector("#schedule-summary").textContent = "KOBIS 일별 박스오피스에는 지점별 상영시간표와 잔여 좌석이 포함되지 않습니다."; // 시간표 데이터가 없음을 설명합니다.
    scheduleList.replaceChildren(createElement("p", "schedule-empty", "실제 상영시간과 좌석은 각 영화관의 공식 시간표에서 확인해 주세요.")); // 추정 시간 대신 실제 확인 방법을 안내합니다.
    return; // 가상 시간표를 만들지 않고 종료합니다.
  } // 실제 박스오피스 시간표 안내를 마칩니다.
  if (!selectedTheater) { scheduleList.replaceChildren(createElement("p", "schedule-empty", "극장을 선택해 주세요.")); return; } // 극장을 선택하지 않은 경우 안내합니다.
  document.querySelector("#schedule-location").textContent = `${selectedTheater.name} · ${selectedTheater.region} · ${selectedTheater.address} · ${selectedTheater.transit}`; // 극장 이름, 주소, 대중교통 정보를 표시합니다.
  const moviesAtTheater = movieList.filter((movie) => movie.status === "now" && movie.theaters.includes(selectedTheater.name)); // 해당 지점에서 상영하는 영화만 고릅니다.
  const dateLabel = formatDateOption(new Date(`${quickDateInput.value}T12:00:00`)); // 날짜를 읽기 쉬운 형식으로 바꿉니다.
  document.querySelector("#schedule-summary").textContent = `${dateLabel} · ${selectedTheater.name}에서 상영하는 영화 ${moviesAtTheater.length}편`; // 시간표 조건과 영화 수를 안내합니다.
  const rows = moviesAtTheater.map((movie, index) => createScheduleMovieRow(movie, index)); // 영화별 시간표 행을 생성합니다.
  scheduleList.replaceChildren(...rows); // 선택 지점의 시간표만 화면에 표시합니다.
} // 전체 시간표 표시 함수를 마칩니다.
function handleQuickBooking() { // 빠른 예매의 선택을 영화 시간표로 연결합니다.
  if (isLiveBoxOfficeData) { showToast("KOBIS는 실제 극장별 상영시간표를 제공하지 않습니다."); return; } // 실제 회차가 없는 API 모드에서는 데모 시간표로 이동하지 않습니다.
  if (!theaterSelect.value) { showToast("먼저 관람할 극장을 선택해 주세요."); theaterSelect.focus(); return; } // 극장을 선택하지 않았으면 필요한 입력을 안내합니다.
  if (!quickDateInput.value) { showToast("관람 날짜를 선택해 주세요."); return; } // 날짜를 선택하지 않았으면 필요한 입력을 안내합니다.
  renderShowtimeSchedule(); // 고른 지역, 지점, 날짜로 시간표를 갱신합니다.
  document.querySelector("#showtimes").scrollIntoView({ behavior: "smooth" }); // 상영 시간표로 이동합니다.
  const theater = theaterSelect.value; // 안내에 사용할 선택 지점을 읽습니다.
  const selectedDate = quickDateInput.value; // 안내에 사용할 관람 날짜를 읽습니다.
  showToast(`${theater} · ${selectedDate} 상영 시간표를 확인하세요.`); // 선택한 예매 조건을 알립니다.
} // 빠른 예매 동작 함수를 마칩니다.
function getKobisReferenceDate() { // KOBIS에서 조회할 가장 최근 완료 일자를 계산합니다.
  const referenceDate = new Date(); // 오늘 날짜를 가져옵니다.
  referenceDate.setDate(referenceDate.getDate() - 1); // 일별 데이터가 집계된 전날을 조회합니다.
  return getLocalDateString(referenceDate).replaceAll("-", ""); // API가 요구하는 YYYYMMDD 형식으로 반환합니다.
} // 기준 날짜 계산 함수를 마칩니다.
async function loadKobisMovies(apiKey) { // KOBIS에서 실제 일별 박스오피스 상위 영화를 가져옵니다.
  const normalizedApiKey = apiKey.trim(); // 입력한 키의 앞뒤 공백을 제거합니다.
  if (!normalizedApiKey) { dataSourceStatus.textContent = "KOBIS API 키를 입력해 주세요."; dataSourceStatus.classList.add("error"); return; } // 빈 키는 API 요청 전에 안내합니다.
  const loadButton = document.querySelector("#load-kobis-button"); // 중복 요청을 막을 버튼을 찾습니다.
  loadButton.disabled = true; // 요청 중 버튼을 비활성화합니다.
  dataSourceStatus.classList.remove("error"); // 이전 요청의 오류 표시를 초기화합니다.
  dataSourceStatus.textContent = "KOBIS 전날 박스오피스 데이터를 불러오고 있습니다."; // 데이터 요청 중임을 알립니다.
  try { // API 오류를 화면 안내로 바꾸기 위해 요청을 보호합니다.
    const targetDate = getKobisReferenceDate(); // 조회할 전날을 YYYYMMDD로 계산합니다.
    const parameters = new URLSearchParams({ key: normalizedApiKey, targetDt: targetDate, itemPerPage: "10" }); // API 키와 조회 날짜, 영화 개수를 설정합니다.
    const response = await fetch(`${KOBIS_DAILY_BOX_OFFICE_URL}?${parameters}`); // KOBIS 일별 박스오피스 API에 요청합니다.
    const result = await response.json(); // JSON 응답을 읽습니다.
    if (result.faultInfo?.errorCode === "320010") throw new Error("API 키가 올바르지 않습니다. 발급받은 키를 확인해 주세요."); // KOBIS의 잘못된 키 응답을 친절히 바꿉니다.
    if (result.faultInfo) throw new Error(result.faultInfo.message || "KOBIS 요청을 처리하지 못했습니다."); // API에서 돌려준 다른 오류를 안내합니다.
    if (!response.ok) throw new Error(`KOBIS 서버 오류 (HTTP ${response.status})`); // HTTP 요청 실패를 확인합니다.
    const dailyMovies = result.boxOfficeResult?.dailyBoxOfficeList || []; // 일별 박스오피스 목록을 가져옵니다.
    if (dailyMovies.length === 0) throw new Error("해당 날짜의 박스오피스 데이터가 없습니다."); // 비어 있는 결과를 구분합니다.
    movieList = dailyMovies.map((movie) => ({ // 실제 응답을 현재 영화 카드 구조에 맞게 변환합니다.
      id: `kobis-${movie.movieCd}`, // 영화 코드로 목록 안에서 고유한 ID를 만듭니다.
      title: movie.movieNm, // KOBIS가 제공하는 실제 영화 제목입니다.
      genre: "", // KOBIS 일별 박스오피스 API는 장르를 제공하지 않습니다.
      rating: "", // KOBIS 일별 박스오피스 API는 관람 등급을 제공하지 않습니다.
      runningTime: null, // KOBIS 일별 박스오피스 API는 러닝타임을 제공하지 않습니다.
      score: null, // KOBIS 일별 박스오피스 API는 평점을 제공하지 않습니다.
      bookingRate: Number.parseFloat(movie.salesShare) || 0, // 실제 예매율 대신 API의 매출 점유율을 사용합니다.
      rateLabel: "매출 점유율", // 예매율과 다른 데이터임을 카드에 정확히 표시합니다.
      status: "now", // 일별 박스오피스에 집계된 영화를 현재 목록으로 표시합니다.
      releaseDate: movie.openDt || "", // 영화 개봉일을 표시할 수 있도록 원본 값을 보관합니다.
      poster: "", // 해당 API에서 포스터 이미지를 제공하지 않습니다.
      description: `전일 관객 ${Number(movie.audiCnt || 0).toLocaleString("ko-KR")}명 · 누적 ${Number(movie.audiAcc || 0).toLocaleString("ko-KR")}명 · ${Number(movie.showCnt || 0).toLocaleString("ko-KR")}회 상영`, // 실제 관객 수와 상영 횟수를 상세 정보로 사용합니다.
      times: [], // KOBIS 박스오피스 API는 극장별 회차를 제공하지 않습니다.
      theaters: [] // KOBIS 박스오피스 API는 상영 지점 정보를 제공하지 않습니다.
    })); // 실제 영화 목록 변환을 마칩니다.
    isLiveBoxOfficeData = true; // 이후 화면이 실제 API 데이터임을 알립니다.
    localStorage.setItem("kobis-api-key", normalizedApiKey); // 다음 방문에도 이 브라우저에서 키를 재사용합니다.
    searchInput.value = ""; // 이전 검색어로 실제 영화가 숨지 않도록 초기화합니다.
    genreFilter.value = "all"; // API가 제공하지 않는 장르 조건을 초기화합니다.
    sortSelect.value = "booking"; // 매출 점유율순 정렬로 돌아갑니다.
    setActiveList("now"); // 실제 박스오피스 목록 탭을 선택합니다.
    const dateLabel = `${targetDate.slice(4, 6)}월 ${targetDate.slice(6, 8)}일`; // 조회한 전날을 한국식으로 표시합니다.
    dataSourceStatus.textContent = `${dateLabel} 기준 KOBIS 일별 박스오피스 ${dailyMovies.length}편을 불러왔습니다.`; // 성공한 데이터 기준일과 영화 수를 안내합니다.
    renderMovies(); // 실제 영화로 카드 목록을 갱신합니다.
    renderShowtimeSchedule(); // 실시간 극장 시간표가 없다는 안내를 표시합니다.
    showToast("KOBIS 실제 박스오피스 목록을 불러왔습니다."); // 데이터 전환 완료를 알립니다.
  } catch (error) { // 네트워크, 키, 데이터 오류를 사용자에게 알립니다.
    console.error("KOBIS 영화 데이터를 불러오지 못했습니다.", error); // 개발자가 오류를 확인할 수 있도록 기록합니다.
    dataSourceStatus.textContent = error.message || "KOBIS 데이터를 불러오지 못했습니다. 키와 인터넷 연결을 확인해 주세요."; // 화면에 해결 가능한 오류 안내를 표시합니다.
    dataSourceStatus.classList.add("error"); // 오류 메시지를 다른 상태와 구분합니다.
  } finally { // 성공 또는 실패 후 버튼 상태를 정리합니다.
    loadButton.disabled = isLiveBoxOfficeData; // 성공 후에는 중복 요청을 막고 오류 후에는 재시도할 수 있게 합니다.
  } // API 요청 상태 정리를 마칩니다.
} // KOBIS 영화 조회 함수를 마칩니다.
function restoreSampleMovies() { // 저장 키를 삭제하고 화면 구성용 예시 영화로 돌아갑니다.
  localStorage.removeItem("kobis-api-key"); // 브라우저에 저장한 KOBIS 키를 삭제합니다.
  apiKeyInput.value = ""; // 키 입력란을 비웁니다.
  movieList = sampleMovieList; // 원래의 예시 영화 목록으로 복원합니다.
  isLiveBoxOfficeData = false; // 예시 데이터 모드로 전환합니다.
  searchInput.value = ""; // 검색어를 초기화합니다.
  genreFilter.value = "all"; // 장르 선택을 초기화합니다.
  sortSelect.value = "booking"; // 예매율 정렬을 초기화합니다.
  dataSourceStatus.textContent = "현재는 지브리 작품 예시입니다. KOBIS 키를 연결하면 실제 일별 박스오피스로 바뀝니다."; // 지브리 예시와 실제 API 데이터를 구분합니다.
  dataSourceStatus.classList.remove("error"); // 이전 오류 표시를 지웁니다.
  setActiveList("now"); // 현재 상영작 예시 탭으로 전환합니다.
  populateTheaterOptions(); // 예시 극장 선택을 다시 사용할 수 있게 합니다.
  renderMovies(); // 예시 영화 카드로 화면을 복원합니다.
  renderShowtimeSchedule(); // 데모 시간표를 다시 표시합니다.
  showToast("화면 구성용 예시 영화로 돌아왔습니다."); // 데이터 모드 변경을 알립니다.
} // 예시 데이터 복원 함수를 마칩니다.
function resetMovieFilters() { // 검색 조건을 전체 영화로 되돌립니다.
  searchInput.value = ""; // 영화 검색어를 비웁니다.
  genreFilter.value = "all"; // 장르를 전체로 바꿉니다.
  sortSelect.value = "booking"; // 예매율 순 정렬로 돌아갑니다.
  setActiveList("now"); // 현재 상영작 탭을 선택합니다.
} // 영화 필터 초기화 함수를 마칩니다.
function connectPageEvents() { // 페이지 버튼과 입력 요소에 동작을 연결합니다.
  document.querySelector("#kobis-form").addEventListener("submit", async (event) => { event.preventDefault(); await loadKobisMovies(apiKeyInput.value); }); // API 키 입력 후 실제 박스오피스 요청을 시작합니다.
  document.querySelector("#clear-api-key-button").addEventListener("click", restoreSampleMovies); // 저장 키를 지우고 예시 데이터로 돌아갑니다.
  document.querySelectorAll(".movie-tab").forEach((tab) => tab.addEventListener("click", () => setActiveList(tab.dataset.list))); // 각 탭을 누르면 해당 영화 목록을 표시합니다.
  searchInput.addEventListener("input", renderMovies); // 검색어를 입력할 때마다 목록을 필터링합니다.
  genreFilter.addEventListener("change", renderMovies); // 장르를 바꾸면 목록을 새로 표시합니다.
  sortSelect.addEventListener("change", renderMovies); // 정렬 기준을 바꾸면 순서를 갱신합니다.
  document.querySelector("#clear-filter-button").addEventListener("click", resetMovieFilters); // 빈 결과 화면에서 필터 초기화 버튼을 연결합니다.
  document.querySelector("#view-all-button").addEventListener("click", resetMovieFilters); // 전체 영화 버튼을 누르면 기본 목록을 표시합니다.
  document.querySelector("#hero-book-button").addEventListener("click", () => document.querySelector("#movies").scrollIntoView({ behavior: "smooth" })); // 대표 영역 버튼에서 영화 목록으로 이동합니다.
  document.querySelector("#quick-book-button").addEventListener("click", handleQuickBooking); // 빠른 예매 버튼에 검증과 목록 이동을 연결합니다.
  regionSelect.addEventListener("change", () => { populateTheaterOptions(); renderShowtimeSchedule(); }); // 지역을 바꾸면 극장과 시간표를 함께 갱신합니다.
  theaterSelect.addEventListener("change", renderShowtimeSchedule); // 극장을 바꾸면 주소와 상영작 목록을 갱신합니다.
  quickDateInput.addEventListener("change", renderShowtimeSchedule); // 날짜를 바꾸면 선택 지점의 회차를 갱신합니다.
  document.querySelector("#search-toggle").addEventListener("click", () => { searchInput.focus(); document.querySelector("#movies").scrollIntoView({ behavior: "smooth" }); }); // 검색 기호를 누르면 검색란으로 이동합니다.
  document.querySelector("#login-button").addEventListener("click", () => showToast("회원 로그인은 데모 화면에서 제공하지 않습니다.")); // 로그인 데모 안내를 표시합니다.
  document.querySelector("#event-button").addEventListener("click", () => showToast("멤버십 이벤트는 화면 구성용 예시입니다.")); // 이벤트 데모 안내를 표시합니다.
  document.querySelector("#dialog-close").addEventListener("click", () => bookingDialog.close()); // 예매창 닫기 버튼을 연결합니다.
  document.querySelector("#detail-dialog-close").addEventListener("click", () => document.querySelector("#detail-dialog").close()); // 상세 창 닫기 버튼을 연결합니다.
  document.querySelector("#detail-dialog").addEventListener("click", (event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }); // 상세 창 바깥을 누르면 창을 닫습니다.
  document.querySelector("#confirm-booking").addEventListener("click", confirmBooking); // 예매 정보 확인 버튼을 연결합니다.
  document.querySelector("#booking-date").addEventListener("change", () => { selectedSeats.clear(); renderShowtimes(); renderSeatMap(); updateBookingTotal(); }); // 날짜가 바뀌면 회차와 좌석 선택을 초기화합니다.
  document.querySelector("#booking-theater").addEventListener("change", () => { selectedSeats.clear(); renderShowtimes(); renderSeatMap(); updateBookingTotal(); }); // 극장이 바뀌면 회차와 좌석 선택을 초기화합니다.
  bookingDialog.addEventListener("click", (event) => { if (event.target === bookingDialog) bookingDialog.close(); }); // 대화상자 바깥을 누르면 창을 닫습니다.
} // 페이지 동작 연결 함수를 마칩니다.
function startMovieApp() { // 영화 앱의 초기 화면과 동작을 설정합니다.
  setQuickDateMinimum(); // 빠른 예매 날짜를 오늘로 설정합니다.
  populateTheaterOptions(); // 첫 화면에서 서울 지역 극장을 표시합니다.
  connectPageEvents(); // 페이지의 버튼과 입력 이벤트를 연결합니다.
  renderMovies(); // 처음 방문할 때 현재 상영작 예시를 표시합니다.
  renderShowtimeSchedule(); // 첫 화면에 선택된 극장의 오늘 시간표를 표시합니다.
  const savedApiKey = localStorage.getItem("kobis-api-key"); // 앞서 저장한 KOBIS 키가 있는지 확인합니다.
  if (savedApiKey) { apiKeyInput.value = savedApiKey; loadKobisMovies(savedApiKey); } // 저장 키가 있으면 실제 박스오피스 데이터를 자동 갱신합니다.
} // 앱 시작 함수를 마칩니다.
startMovieApp(); // 페이지가 준비된 뒤 영화 예매 데모를 시작합니다.
