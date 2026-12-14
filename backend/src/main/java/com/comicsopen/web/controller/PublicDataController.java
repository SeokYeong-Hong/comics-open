package com.comicsopen.web.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicDataController {
    private static final String TOUR_BASE = "https://apis.data.go.kr/B551011/KorService2/";
    private static final String STATION_URL = "https://apis.data.go.kr/6410000/busstationservice/v2/getBusStationListv2";
    private static final String ARRIVAL_URL = "https://apis.data.go.kr/6410000/busarrivalservice/v2/getBusArrivalListv2";
    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(8)).followRedirects(HttpClient.Redirect.NORMAL).build();
    private final ObjectMapper json = new ObjectMapper();
    private final String tourKey;
    private final String stationKey;
    private final String arrivalKey;

    public PublicDataController(
            @Value("${TOUR_API_KEY:}") String tourKey,
            @Value("${BUS_STATION_API_KEY:}") String stationKey,
            @Value("${BUS_ARRIVAL_API_KEY:}") String arrivalKey) {
        this.tourKey = tourKey;
        this.stationKey = stationKey;
        this.arrivalKey = arrivalKey;
    }

    @GetMapping("/tour")
    public ResponseEntity<?> tour(
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String areaCode,
            @RequestParam(required = false) String sigunguCode,
            @RequestParam(required = false) String contentTypeId,
            @RequestParam(required = false) String arrange) {
        if (tourKey.isBlank()) return missingKey("TOUR_API_KEY");
        if (pageNo < 1 || pageNo > 200 || !validCode(areaCode) || !validCode(sigunguCode) || !validCode(contentTypeId)) {
            return ResponseEntity.badRequest().body(Map.of("message", "검색 조건을 확인해 주세요."));
        }
        boolean search = keyword != null && !keyword.isBlank();
        if (search && keyword.length() > 60) {
            return ResponseEntity.badRequest().body(Map.of("message", "검색어가 너무 깁니다."));
        }
        String endpoint = search ? "searchKeyword2" : "areaBasedList2";
        Map<String,String> q = tourParams();
        q.put("numOfRows", "9");
        q.put("pageNo", String.valueOf(pageNo));
        if (search) q.put("keyword", keyword.trim());
        if (areaCode != null && !areaCode.isBlank()) q.put("areaCode", areaCode);
        if (sigunguCode != null && !sigunguCode.isBlank()) q.put("sigunguCode", sigunguCode);
        if (contentTypeId != null && !contentTypeId.isBlank()) q.put("contentTypeId", contentTypeId);
        if ("C".equals(arrange) || "A".equals(arrange)) q.put("arrange", arrange);
        return proxyJson(TOUR_BASE + endpoint, q);
    }

    @GetMapping("/areas")
    public ResponseEntity<?> areas(@RequestParam String areaCode) {
        if (tourKey.isBlank()) return missingKey("TOUR_API_KEY");
        if (!validCode(areaCode) || areaCode.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "지역 코드를 확인해 주세요."));
        }
        Map<String,String> q = tourParams();
        q.put("numOfRows", "100");
        q.put("pageNo", "1");
        q.put("areaCode", areaCode);
        try {
            String raw = call(TOUR_BASE + "areaCode2", q);
            JsonNode root = json.readTree(raw);
            String code = root.path("response").path("header").path("resultCode").asText("");
            if (!"0000".equals(code)) {
                return ResponseEntity.status(502).body(Map.of("message", "관광공사 지역정보 API에서 오류가 발생했습니다."));
            }
            JsonNode items = root.path("response").path("body").path("items").path("item");
            List<Map<String,String>> results = new ArrayList<>();
            if (items.isArray()) {
                for (JsonNode item : items) appendArea(results,item);
            } else if (items.isObject()) {
                appendArea(results,items);
            }
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            return upstreamError();
        }
    }

    @GetMapping("/bus/stations")
    public ResponseEntity<?> stations(@RequestParam String keyword) {
        if (stationKey.isBlank()) return missingKey("BUS_STATION_API_KEY");
        if (keyword.isBlank() || keyword.length() > 60) {
            return ResponseEntity.badRequest().body(Map.of("message", "정류소 검색어를 확인해 주세요."));
        }
        Map<String,String> q = new LinkedHashMap<>();
        q.put("serviceKey", stationKey);
        q.put("keyword", keyword.trim());
        q.put("format", "json");
        return proxyJson(STATION_URL, q);
    }

    @GetMapping("/bus/arrivals")
    public ResponseEntity<?> arrivals(@RequestParam String stationId) {
        if (arrivalKey.isBlank()) return missingKey("BUS_ARRIVAL_API_KEY");
        if (!stationId.matches("\\d{1,15}")) {
            return ResponseEntity.badRequest().body(Map.of("message", "정류소 ID가 올바르지 않습니다."));
        }
        Map<String,String> q = new LinkedHashMap<>();
        q.put("serviceKey", arrivalKey);
        q.put("stationId", stationId);
        q.put("format", "json");
        return proxyJson(ARRIVAL_URL, q);
    }

    private Map<String,String> tourParams() {
        Map<String,String> q = new LinkedHashMap<>();
        q.put("serviceKey", tourKey);
        q.put("MobileOS", "ETC");
        q.put("MobileApp", "ComicsOpen");
        q.put("_type", "json");
        return q;
    }

    private void appendArea(List<Map<String,String>> results, JsonNode item) {
        String name = item.path("name").asText("");
        String code = item.path("code").asText("");
        if (!name.isBlank() && !code.isBlank()) results.add(Map.of("name", name, "code", code));
    }

    private boolean validCode(String code) {
        return code == null || code.isBlank() || code.matches("\\d{1,8}");
    }

    private ResponseEntity<Map<String,String>> missingKey(String key) {
        return ResponseEntity.status(503).body(Map.of("message", "서버에 " + key + " 환경 변수가 설정되지 않았습니다."));
    }

    private ResponseEntity<Map<String,String>> upstreamError() {
        return ResponseEntity.status(502).body(Map.of("message", "외부 공공데이터 API 호출에 실패했습니다. 인증키 승인 및 서버 연결 상태를 확인하세요."));
    }

    private ResponseEntity<?> proxyJson(String endpoint, Map<String,String> q) {
        try {
            String raw = call(endpoint, q);
            JsonNode parsed = json.readTree(raw);
            if (!parsed.isObject()) return upstreamError();
            return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(parsed);
        } catch (Exception e) {
            return upstreamError();
        }
    }

    private String call(String endpoint, Map<String,String> q) throws Exception {
        StringBuilder url = new StringBuilder(endpoint).append('?');
        for (Map.Entry<String,String> entry : q.entrySet()) {
            if (url.charAt(url.length() - 1) != '?') url.append('&');
            url.append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
               .append('=')
               .append(URLEncoder.encode(entry.getValue(), StandardCharsets.UTF_8));
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(url.toString()))
                .timeout(Duration.ofSeconds(18)).header("Accept", "application/json")
                .GET().build();
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        if (response.statusCode() != 200 || response.body().isBlank()) {
            throw new IllegalStateException("외부 API HTTP 상태가 정상이 아닙니다.");
        }
        return response.body();
    }
}
