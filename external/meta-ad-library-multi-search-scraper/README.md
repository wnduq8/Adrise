# Meta Ad Library Scraper

Adrise 내부용 경쟁사 광고 수집 Actor. [Meta Ad Library](https://www.facebook.com/ads/library/)에서 키워드/Page ID 기반으로 광고 소재를 수집합니다.

## 실행 방법

```bash
npm start             # 로컬 실행 (tsx)
npm run build         # TypeScript 빌드
apify run             # Apify 로컬 스토리지로 실행
apify push            # Apify 플랫폼에 배포
```

## Input

| Parameter      | Type    | 설명                                              | 기본값 |
| -------------- | ------- | ------------------------------------------------- | ------ |
| `keywords`     | array   | 검색 키워드 (브랜드명, 최대 5개)                   | 필수   |
| `pageIds`      | array   | Facebook Page ID (키워드별 index 매칭, 선택)       | -      |
| `country`      | string  | 국가 코드 (KR, US, JP 등)                         | KR     |
| `activeStatus` | string  | all / active / inactive                           | all    |
| `mediaType`    | string  | all / image / video / meme / none                 | all    |
| `maxResults`   | integer | 키워드당 최대 수집 수 (1~200)                      | 100    |

### 예시

```json
{
  "keywords": ["클룹소다", "XX음료"],
  "pageIds": ["123456789", ""],
  "country": "KR",
  "activeStatus": "active",
  "maxResults": 50
}
```

### Page ID 찾기

1. [Meta Ad Library](https://www.facebook.com/ads/library/)에서 광고주 검색
2. 광고주 클릭 → URL의 `view_all_page_id=XXXXXXXXX` 복사

## Output

| Field        | Type         | 설명                          |
| ------------ | ------------ | ----------------------------- |
| `libraryID`  | string       | Meta Ad Library 고유 ID       |
| `keyword`    | string       | 검색 키워드                    |
| `pageId`     | string\|null | 매칭된 Page ID                |
| `brand`      | string       | 광고주명                      |
| `brandImg`   | string       | 광고주 프로필 이미지 URL       |
| `body`       | string       | 광고 카피                     |
| `startDate`  | string       | 광고 시작일 (YYYY-MM-DD)      |
| `isActive`   | boolean      | 현재 활성 여부                 |
| `platforms`  | array        | 플랫폼 (Facebook, Instagram 등)|
| `images`     | array        | 이미지 URL 배열               |
| `videos`     | array        | 영상 URL + 포스터 URL 배열     |
| `ctaLink`    | string       | CTA 랜딩 페이지 URL           |
| `scrapeDate` | string       | 수집 시각 (ISO 8601)          |

## 주의사항

- **Residential 프록시 필수** — datacenter IP는 Meta가 GraphQL pagination을 차단함
- Meta Ad Library는 상업 광고의 성과 지표(CTR, CPC, 지출 등)를 제공하지 않음
- Adrise collector에서 REST API로 호출 (`POST /v2/acts/{actorId}/runs`)
