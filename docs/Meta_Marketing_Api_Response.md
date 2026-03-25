## 1. 토큰 확인

https://graph.facebook.com/v25.0/me?access_token={TOKEN}

```json
{
  "name": "adset LAL",
  "id": "897419626624782"
}
```

## 2. 전체 계정 조회 (account-discover)

https://graph.facebook.com/v25.0/me/adaccounts?fields=account_id,name,currency,timezone_name,account_status,amount_spent,spend_cap

```json
{
  "data": [
    {
      "account_id": "906987379684182",
      "name": "[통합] 마케팅팀 광고계정",
      "currency": "KRW",
      "timezone_name": "Asia/Seoul",
      "account_status": 1,
      "amount_spent": "5632694686",
      "spend_cap": "0",
      "id": "act_906987379684182"
    },
    {
      "account_id": "1462607070849777",
      "name": "[음료] 클룹 애사비 광고계정",
      "currency": "KRW",
      "timezone_name": "Asia/Seoul",
      "account_status": 1,
      "amount_spent": "5157343740",
      "spend_cap": "0",
      "id": "act_1462607070849777"
    },
    {
      "account_id": "2275636965925310",
      "name": "[통합] 랩노쉬 광고 계정",
      "currency": "KRW",
      "timezone_name": "Asia/Seoul",
      "account_status": 1,
      "amount_spent": "2185573603",
      "spend_cap": "0",
      "id": "act_2275636965925310"
    },
    {
      "account_id": "1723779808065856",
      "name": "[통합] 신제품(에잇템) 광고계정",
      "currency": "KRW",
      "timezone_name": "Asia/Seoul",
      "account_status": 1,
      "amount_spent": "3142276063",
      "spend_cap": "0",
      "id": "act_1723779808065856"
    }
  ],
  "paging": {
    "cursors": {
      "before": "MjM4NDM3ODQwNzQ5MDAxOTkZD",
      "after": "MjM4NTUwMDEyMTkwMDAyNzEZD"
    }
  }
}
```

## 3. 계정 상세 (account-sync)

https://graph.facebook.com/v25.0/act_1462607070849777?fields=account_id,name,currency,timezone_name,account_status,amount_spent,spend_cap

```json
{
  "account_id": "1462607070849777",
  "name": "[음료] 클룹 애사비 광고계정",
  "currency": "KRW",
  "timezone_name": "Asia/Seoul",
  "account_status": 1,
  "amount_spent": "5157343942",
  "spend_cap": "0",
  "id": "act_1462607070849777"
}
```

## 4. 캠페인 조회 (ad-objects-sync)

https://graph.facebook.com/v25.0/act_1462607070849777/campaigns?fields=id,account_id,name,status,effective_status,configured_status,objective,buying_type,bid_strategy,daily_budget,lifetime_budget,budget_remaining,spend_cap,special_ad_categories,start_time,stop_time,created_time,updated_time&filtering=[{"field":"effective_status","operator":"IN","value":["ACTIVE","PAUSED"]}]&limit=500&access_token={TOKEN}

```json
{
  "data": [
    {
      "id": "120244025452570034",
      "account_id": "1462607070849777",
      "name": "FB_망사비소다_미끼_구매_전환값최대화",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "configured_status": "ACTIVE",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "500000",
      "budget_remaining": "500000",
      "special_ad_categories": [],
      "start_time": "2026-03-24T20:16:02+0900",
      "created_time": "2026-03-24T20:16:00+0900",
      "updated_time": "2026-03-24T20:35:05+0900"
    },
    {
      "id": "120244025096410034",
      "account_id": "1462607070849777",
      "name": "FB_망사비소다_미끼_구매_전환수최대화_TCPA",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "configured_status": "ACTIVE",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "COST_CAP",
      "daily_budget": "250000",
      "budget_remaining": "250000",
      "special_ad_categories": [],
      "start_time": "2026-03-24T20:10:50+0900",
      "created_time": "2026-03-24T20:10:49+0900",
      "updated_time": "2026-03-24T20:34:45+0900"
    },
    {
      "id": "120244022579130034",
      "account_id": "1462607070849777",
      "name": "FB_망사비소다_구매_전환수최대화_TCPA",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "configured_status": "ACTIVE",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "COST_CAP",
      "daily_budget": "250000",
      "budget_remaining": "250000",
      "special_ad_categories": [],
      "start_time": "2026-03-24T19:40:44+0900",
      "created_time": "2026-03-24T19:40:12+0900",
      "updated_time": "2026-03-24T20:34:46+0900"
    },
    {
      "id": "120244019212020034",
      "account_id": "1462607070849777",
      "name": "FB_망사비소다_미끼_구매_전환값최대화_TROAS",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "500000",
      "budget_remaining": "500000",
      "special_ad_categories": [],
      "start_time": "2026-03-24T19:24:03+0900",
      "created_time": "2026-03-24T19:24:00+0900",
      "updated_time": "2026-03-24T20:19:57+0900"
    },
    {
      "id": "120244019177140034",
      "account_id": "1462607070849777",
      "name": "FB_망사비소다_구매_전환값최대화_TROAS",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITH_MIN_ROAS",
      "daily_budget": "500000",
      "budget_remaining": "500000",
      "special_ad_categories": [],
      "start_time": "2026-03-24T18:30:59+0900",
      "created_time": "2026-03-24T18:30:58+0900",
      "updated_time": "2026-03-24T20:20:02+0900"
    },
    {
      "id": "120244018711530034",
      "account_id": "1462607070849777",
      "name": "FB_망사비소다_구매_전환값최대화",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "configured_status": "ACTIVE",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "500000",
      "budget_remaining": "492003",
      "special_ad_categories": [],
      "start_time": "2026-03-24T18:29:44+0900",
      "created_time": "2026-03-24T18:29:43+0900",
      "updated_time": "2026-03-24T18:29:43+0900"
    },
    {
      "id": "120241907554900034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_구매_전환값최대화_골라담기",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "983000",
      "budget_remaining": "983000",
      "special_ad_categories": [],
      "start_time": "2026-01-29T13:28:42+0900",
      "created_time": "2026-01-29T13:28:40+0900",
      "updated_time": "2026-03-19T22:23:46+0900"
    },
    {
      "id": "120241607302010034",
      "account_id": "1462607070849777",
      "name": "FB_화이바_판매_02 (결제시작)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "520000",
      "budget_remaining": "520000",
      "special_ad_categories": [],
      "start_time": "2026-01-21T10:16:17+0900",
      "created_time": "2026-01-21T10:16:15+0900",
      "updated_time": "2026-01-26T15:30:23+0900"
    },
    {
      "id": "120241607302000034",
      "account_id": "1462607070849777",
      "name": "FB_화이바_판매_04 (전환값최대화/결제시작)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "605000",
      "budget_remaining": "605000",
      "special_ad_categories": [],
      "start_time": "2026-01-21T10:16:16+0900",
      "created_time": "2026-01-21T10:16:15+0900",
      "updated_time": "2026-01-25T13:43:57+0900"
    },
    {
      "id": "120241575529700034",
      "account_id": "1462607070849777",
      "name": "FB_화이바_구매_전환값최대화",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "448000",
      "budget_remaining": "448000",
      "special_ad_categories": [],
      "start_time": "2026-01-20T18:51:06+0900",
      "created_time": "2026-01-20T18:51:05+0900",
      "updated_time": "2026-03-02T12:19:38+0900"
    },
    {
      "id": "120241575359450034",
      "account_id": "1462607070849777",
      "name": "FB_화이바_구매_전환수최대화",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "configured_status": "ACTIVE",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "296000",
      "budget_remaining": "207317",
      "special_ad_categories": [],
      "start_time": "2026-01-20T18:51:06+0900",
      "created_time": "2026-01-20T18:51:05+0900",
      "updated_time": "2026-03-23T18:17:59+0900"
    },
    {
      "id": "120241033107080034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_96골라담기_판매_01 (전환값최대화)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "207000",
      "budget_remaining": "207000",
      "special_ad_categories": [],
      "start_time": "2026-01-05T21:22:20+0900",
      "created_time": "2026-01-05T21:22:19+0900",
      "updated_time": "2026-01-23T12:21:14+0900"
    },
    {
      "id": "120240589058060034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_판매_수동_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2025-12-22T10:00:43+0900",
      "created_time": "2025-12-22T10:00:42+0900",
      "updated_time": "2025-12-23T17:30:49+0900"
    },
    {
      "id": "120240292619460034",
      "account_id": "1462607070849777",
      "name": "FB_프로모션_허브_판매_02 (전환값최대화)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "400000",
      "budget_remaining": "400000",
      "special_ad_categories": [],
      "start_time": "2025-12-15T14:56:53+0900",
      "created_time": "2025-12-15T14:56:52+0900",
      "updated_time": "2025-12-19T12:25:14+0900"
    },
    {
      "id": "120240158198690034",
      "account_id": "1462607070849777",
      "name": "FB_매사비소다_판매_수동_02",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "350000",
      "budget_remaining": "350000",
      "special_ad_categories": [],
      "start_time": "2025-12-12T12:25:11+0900",
      "created_time": "2025-12-12T12:25:10+0900",
      "updated_time": "2025-12-23T17:27:20+0900"
    },
    {
      "id": "120240154489490034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_판매_03",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "385000",
      "budget_remaining": "385000",
      "special_ad_categories": [],
      "start_time": "2025-12-12T11:06:30+0900",
      "created_time": "2025-12-12T11:05:19+0900",
      "updated_time": "2026-02-16T12:51:44+0900"
    },
    {
      "id": "120240108607460034",
      "account_id": "1462607070849777",
      "name": "FB_프로모션_판매_결제시작_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1000000",
      "budget_remaining": "1000000",
      "special_ad_categories": [],
      "start_time": "2025-12-11T14:43:46+0900",
      "created_time": "2025-12-11T14:43:45+0900",
      "updated_time": "2025-12-12T19:06:28+0900"
    },
    {
      "id": "120240107739290034",
      "account_id": "1462607070849777",
      "name": "FB_프로모션_허브_수동_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "budget_remaining": "840000",
      "special_ad_categories": [],
      "start_time": "2025-12-11T13:57:56+0900",
      "created_time": "2025-12-11T13:57:55+0900",
      "updated_time": "2025-12-22T10:31:40+0900"
    },
    {
      "id": "120239736396960034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_결제시작_TROAS_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITH_MIN_ROAS",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2025-12-04T10:12:56+0900",
      "created_time": "2025-12-04T10:12:55+0900",
      "updated_time": "2025-12-08T10:35:37+0900"
    },
    {
      "id": "120239736396910034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_결제시작_TCPA_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "COST_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2025-12-04T10:12:56+0900",
      "created_time": "2025-12-04T10:12:55+0900",
      "updated_time": "2025-12-08T10:35:41+0900"
    },
    {
      "id": "120239348739620034",
      "account_id": "1462607070849777",
      "name": "FB_귤사비소다_결제시작_전환수최대화",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1168000",
      "budget_remaining": "1168000",
      "special_ad_categories": [],
      "start_time": "2025-11-26T16:47:28+0900",
      "created_time": "2025-11-26T16:47:27+0900",
      "updated_time": "2026-03-13T15:54:34+0900"
    },
    {
      "id": "120239348683560034",
      "account_id": "1462607070849777",
      "name": "FB_귤사비소다_수동_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-11-26T16:47:28+0900",
      "created_time": "2025-11-26T16:47:27+0900",
      "updated_time": "2025-12-20T12:10:45+0900"
    },
    {
      "id": "120239347850650034",
      "account_id": "1462607070849777",
      "name": "FB_귤사비소다_판매_02 (전환값최대화)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "270000",
      "budget_remaining": "270000",
      "special_ad_categories": [],
      "start_time": "2025-11-26T16:47:28+0900",
      "created_time": "2025-11-26T16:47:27+0900",
      "updated_time": "2026-02-12T11:50:02+0900"
    },
    {
      "id": "120239347761110034",
      "account_id": "1462607070849777",
      "name": "FB_귤사비소다_구매_전환수최대화",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "338000",
      "budget_remaining": "338000",
      "special_ad_categories": [],
      "start_time": "2025-11-26T16:47:28+0900",
      "created_time": "2025-11-26T16:47:27+0900",
      "updated_time": "2026-02-24T19:08:41+0900"
    },
    {
      "id": "120238398757360034",
      "account_id": "1462607070849777",
      "name": "FB_프로모션_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1000000",
      "budget_remaining": "1000000",
      "special_ad_categories": [],
      "start_time": "2025-11-07T15:04:16+0900",
      "created_time": "2025-11-07T15:04:15+0900",
      "updated_time": "2025-12-12T19:06:30+0900"
    },
    {
      "id": "120238300051100034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_판매_02",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "320000",
      "budget_remaining": "320000",
      "special_ad_categories": [],
      "start_time": "2025-11-05T18:21:23+0900",
      "created_time": "2025-11-05T18:18:15+0900",
      "updated_time": "2025-11-20T10:27:56+0900"
    },
    {
      "id": "120238233089180034",
      "account_id": "1462607070849777",
      "name": "FB_프로모션_허브_판매_결제시작_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2025-11-04T14:05:04+0900",
      "created_time": "2025-11-04T14:05:03+0900",
      "updated_time": "2025-12-20T12:12:44+0900"
    },
    {
      "id": "120238232979270034",
      "account_id": "1462607070849777",
      "name": "FB_프로모션_허브_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1060000",
      "budget_remaining": "1060000",
      "special_ad_categories": [],
      "start_time": "2025-11-04T13:58:10+0900",
      "created_time": "2025-11-04T13:58:09+0900",
      "updated_time": "2025-12-22T10:31:37+0900"
    },
    {
      "id": "120237988127030034",
      "account_id": "1462607070849777",
      "name": "FB_신비복숭아_판매_02",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "380000",
      "budget_remaining": "380000",
      "special_ad_categories": [],
      "start_time": "2025-10-30T15:18:31+0900",
      "created_time": "2025-10-30T15:14:49+0900",
      "updated_time": "2025-11-25T12:21:27+0900"
    },
    {
      "id": "120237810795460034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_구매_전환수최대화_TCPA",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "configured_status": "ACTIVE",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "COST_CAP",
      "daily_budget": "956000",
      "budget_remaining": "895890",
      "special_ad_categories": [],
      "start_time": "2025-10-27T16:15:49+0900",
      "created_time": "2025-10-27T16:15:48+0900",
      "updated_time": "2026-03-21T18:18:50+0900"
    },
    {
      "id": "120237810449230034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_구매_전환수최대화_TROAS",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "configured_status": "ACTIVE",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITH_MIN_ROAS",
      "daily_budget": "990000",
      "budget_remaining": "863123",
      "special_ad_categories": [],
      "start_time": "2025-10-27T16:14:30+0900",
      "created_time": "2025-10-27T16:14:29+0900",
      "updated_time": "2026-03-21T18:18:55+0900"
    },
    {
      "id": "120237574855810034",
      "account_id": "1462607070849777",
      "name": "FB_매사비소다_판매_수동_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-10-23T11:21:03+0900",
      "created_time": "2025-10-23T11:21:03+0900",
      "updated_time": "2025-12-12T16:26:05+0900"
    },
    {
      "id": "120237485518480034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_판매_02 (오가닉)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2025-10-21T20:45:56+0900",
      "created_time": "2025-10-21T20:45:55+0900",
      "updated_time": "2025-10-23T11:31:18+0900"
    },
    {
      "id": "120237412621930034",
      "account_id": "1462607070849777",
      "name": "FB_매사비소다_판매_02 (전환값최대화)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2025-10-20T21:36:21+0900",
      "created_time": "2025-10-20T21:36:19+0900",
      "updated_time": "2026-01-09T19:20:24+0900"
    },
    {
      "id": "120237410651490034",
      "account_id": "1462607070849777",
      "name": "FB_매사비소다_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "862000",
      "budget_remaining": "862000",
      "special_ad_categories": [],
      "start_time": "2025-10-20T21:35:14+0900",
      "created_time": "2025-10-20T20:56:26+0900",
      "updated_time": "2026-02-18T12:11:00+0900"
    },
    {
      "id": "120236101344690034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_증대기여_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "350000",
      "budget_remaining": "350000",
      "special_ad_categories": [],
      "start_time": "2025-09-26T12:32:31+0900",
      "created_time": "2025-09-26T12:32:30+0900",
      "updated_time": "2025-12-12T10:54:32+0900"
    },
    {
      "id": "120235702194790034",
      "account_id": "1462607070849777",
      "name": "FB_프로모허브_판매_01_추석대전",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "540000",
      "budget_remaining": "540000",
      "special_ad_categories": [],
      "start_time": "2025-09-22T10:00:00+0900",
      "created_time": "2025-09-18T16:49:03+0900",
      "updated_time": "2025-10-13T11:50:42+0900"
    },
    {
      "id": "120235700882010034",
      "account_id": "1462607070849777",
      "name": "FB_알사비소다_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1100000",
      "budget_remaining": "1100000",
      "special_ad_categories": [],
      "start_time": "2025-09-22T10:00:00+0900",
      "created_time": "2025-09-18T16:13:29+0900",
      "updated_time": "2025-10-13T11:50:53+0900"
    },
    {
      "id": "120234976713710034",
      "account_id": "1462607070849777",
      "name": "FB_신비복숭아_판매_클릭1일_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2025-09-04T01:27:55+0900",
      "created_time": "2025-09-04T01:27:54+0900",
      "updated_time": "2025-09-09T23:31:35+0900"
    },
    {
      "id": "120234679264170034",
      "account_id": "1462607070849777",
      "name": "FB_신비복숭아_판매_수동_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "530000",
      "budget_remaining": "530000",
      "special_ad_categories": [],
      "start_time": "2025-08-28T14:23:00+0900",
      "created_time": "2025-08-28T14:22:59+0900",
      "updated_time": "2025-11-03T17:44:53+0900"
    },
    {
      "id": "120234678661690034",
      "account_id": "1462607070849777",
      "name": "FB_신비복숭아_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "320000",
      "budget_remaining": "320000",
      "special_ad_categories": [],
      "start_time": "2025-08-28T12:10:41+0900",
      "created_time": "2025-08-28T12:10:40+0900",
      "updated_time": "2025-10-30T11:28:35+0900"
    },
    {
      "id": "120233627908660034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_구매_전환수최대화_골라담기",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "configured_status": "ACTIVE",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1526000",
      "budget_remaining": "1009339",
      "special_ad_categories": [],
      "start_time": "2025-08-11T13:49:31+0900",
      "created_time": "2025-08-11T13:49:30+0900",
      "updated_time": "2026-03-21T18:18:44+0900"
    },
    {
      "id": "120232887461330034",
      "account_id": "1462607070849777",
      "name": "FB_프로모허브_판매_01_폭염제",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1280000",
      "budget_remaining": "1280000",
      "special_ad_categories": [],
      "start_time": "2025-07-30T09:00:00+0900",
      "created_time": "2025-07-29T12:05:59+0900",
      "updated_time": "2025-08-11T10:23:29+0900"
    },
    {
      "id": "120232543449810034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_미끼_구매_전환값최대화",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "configured_status": "ACTIVE",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1632000",
      "budget_remaining": "1025355",
      "special_ad_categories": [],
      "start_time": "2025-07-25T14:39:44+0900",
      "created_time": "2025-07-25T14:39:44+0900",
      "updated_time": "2026-03-24T20:58:11+0900"
    },
    {
      "id": "120230376672610034",
      "account_id": "1462607070849777",
      "name": "FB_공통_판매_01(할인광)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1400000",
      "budget_remaining": "1400000",
      "special_ad_categories": [],
      "start_time": "2025-06-18T22:56:18+0900",
      "created_time": "2025-06-18T22:56:16+0900",
      "updated_time": "2025-07-02T16:14:07+0900"
    },
    {
      "id": "120230300643140034",
      "account_id": "1462607070849777",
      "name": "FB_화이트발사믹_수동_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1080000",
      "budget_remaining": "1080000",
      "special_ad_categories": [],
      "start_time": "2025-06-18T00:34:28+0900",
      "created_time": "2025-06-18T00:34:27+0900",
      "updated_time": "2025-09-25T09:15:38+0900"
    },
    {
      "id": "120230298179330034",
      "account_id": "1462607070849777",
      "name": "FB_화이트발사믹_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "380000",
      "budget_remaining": "380000",
      "special_ad_categories": [],
      "start_time": "2025-06-18T16:00:00+0900",
      "created_time": "2025-06-18T00:16:17+0900",
      "updated_time": "2025-09-25T09:15:40+0900"
    },
    {
      "id": "120230281862680034",
      "account_id": "1462607070849777",
      "name": "FB_공통_판매_02 (할인광)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "500000",
      "budget_remaining": "500000",
      "special_ad_categories": [],
      "start_time": "2025-06-18T16:00:00+0900",
      "created_time": "2025-06-17T19:52:27+0900",
      "updated_time": "2025-06-20T17:27:43+0900"
    },
    {
      "id": "120227923226050034",
      "account_id": "1462607070849777",
      "name": "TEST 총예산 캠페인  캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-05-20T00:00:00+0900",
      "stop_time": "2025-06-16T23:59:00+0900",
      "created_time": "2025-05-13T20:41:12+0900",
      "updated_time": "2025-08-06T22:38:50+0900"
    },
    {
      "id": "120227923161290034",
      "account_id": "1462607070849777",
      "name": "BAU 일일예산 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-05-20T00:00:00+0900",
      "created_time": "2025-05-13T20:39:57+0900",
      "updated_time": "2025-06-17T08:13:25+0900"
    },
    {
      "id": "120227855987610034",
      "account_id": "1462607070849777",
      "name": "[공통] ABO 리타겟 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-05-12T11:55:08+0900",
      "created_time": "2025-05-12T11:55:07+0900",
      "updated_time": "2025-05-19T08:20:38+0900"
    },
    {
      "id": "120227733701570034",
      "account_id": "1462607070849777",
      "name": "[애사비소다] LMF_테스트 캠페인_250509",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-05-09T15:09:03+0900",
      "created_time": "2025-05-09T15:09:02+0900",
      "updated_time": "2025-06-18T18:50:10+0900"
    },
    {
      "id": "120224902283720034",
      "account_id": "1462607070849777",
      "name": "BAU_B_기여모델_클릭7D 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-04-17T00:00:00+0900",
      "created_time": "2025-04-11T15:58:59+0900",
      "updated_time": "2025-05-19T15:43:07+0900"
    },
    {
      "id": "120224901805120034",
      "account_id": "1462607070849777",
      "name": "TEST_A_기여모델_클릭7D&조회1D 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-04-17T00:00:00+0900",
      "created_time": "2025-04-11T15:56:13+0900",
      "updated_time": "2025-05-19T15:43:10+0900"
    },
    {
      "id": "120219400222560034",
      "account_id": "1462607070849777",
      "name": "[레몬 애사비소다] CBO 구매 캠페인_250220",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-02-19T20:42:31+0900",
      "created_time": "2025-02-19T20:42:31+0900",
      "updated_time": "2025-06-18T18:50:15+0900"
    },
    {
      "id": "120219399982870034",
      "account_id": "1462607070849777",
      "name": "[레몬 애사비소다] ASC 구매 캠페인_250220",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-02-20T09:00:00+0900",
      "created_time": "2025-02-19T20:39:19+0900",
      "updated_time": "2025-06-18T18:50:14+0900"
    },
    {
      "id": "120217783181320034",
      "account_id": "1462607070849777",
      "name": "[애사비딥] CBO 구매 캠페인_250117",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-01-17T17:45:29+0900",
      "created_time": "2025-01-17T17:45:28+0900",
      "updated_time": "2025-05-26T10:16:32+0900"
    },
    {
      "id": "120217782904960034",
      "account_id": "1462607070849777",
      "name": "[애사비딥] ASC 구매 캠페인_250117",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-01-17T17:34:17+0900",
      "created_time": "2025-01-17T17:34:16+0900",
      "updated_time": "2025-03-26T18:16:07+0900"
    },
    {
      "id": "120217768779130034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-01-17T09:48:24+0900",
      "created_time": "2025-01-17T09:48:23+0900",
      "updated_time": "2025-10-23T10:59:10+0900"
    },
    {
      "id": "120217740677850034",
      "account_id": "1462607070849777",
      "name": "[카탈로그] ASC 카탈로그 캠페인_250116",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2025-01-16T10:59:08+0900",
      "created_time": "2025-01-16T10:59:07+0900",
      "updated_time": "2025-01-29T13:53:24+0900"
    },
    {
      "id": "120216886769110034",
      "account_id": "1462607070849777",
      "name": "[애사비소다] ASC_TEST_구매 캠페인_241212",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-12-12T21:51:08+0900",
      "created_time": "2024-12-12T21:51:07+0900",
      "updated_time": "2025-03-05T15:45:58+0900"
    },
    {
      "id": "120216856889790034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비딥] ASC 구매 캠페인_241211",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-12-11T17:21:35+0900",
      "created_time": "2024-12-11T17:21:34+0900",
      "updated_time": "2025-01-17T17:30:55+0900"
    },
    {
      "id": "120216472101720034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_TEST_구매 캠페인_241203_전환값극대화",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-12-02T15:00:00+0900",
      "created_time": "2024-11-26T15:56:59+0900",
      "updated_time": "2025-01-13T08:27:59+0900"
    },
    {
      "id": "120216472037820034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_TEST_구매 캠페인_241203_전환수극대화",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-12-02T15:00:00+0900",
      "created_time": "2024-11-26T15:56:05+0900",
      "updated_time": "2025-02-03T11:55:43+0900"
    },
    {
      "id": "120216438791030034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_트래픽 캠페인_241125",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-11-25T14:01:47+0900",
      "created_time": "2024-11-25T14:01:46+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120216200819880034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_구매 캠페인_241115",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-11-15T23:44:24+0900",
      "created_time": "2024-11-15T23:44:23+0900",
      "updated_time": "2024-12-11T17:07:10+0900"
    },
    {
      "id": "120215767159890034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_소재 테스트 캠페인_241031 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-10-31T10:32:50+0900",
      "created_time": "2024-10-31T10:32:49+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120215731655620034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_구매 캠페인_241029",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-10-29T23:59:03+0900",
      "created_time": "2024-10-29T23:59:02+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120215577997180034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_구매 캠페인_241024",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-10-24T10:32:09+0900",
      "created_time": "2024-10-24T10:32:08+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120215554467080034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비딥] ASC 구매 캠페인_241023",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-10-23T17:58:25+0900",
      "created_time": "2024-10-23T17:58:25+0900",
      "updated_time": "2024-12-11T17:47:50+0900"
    },
    {
      "id": "120215488736070034",
      "account_id": "1462607070849777",
      "name": "[푸룬화이바] ASC_결제시작 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-10-22T10:30:00+0900",
      "created_time": "2024-10-21T19:56:04+0900",
      "updated_time": "2024-10-30T16:57:43+0900"
    },
    {
      "id": "120215488638400034",
      "account_id": "1462607070849777",
      "name": "[푸룬화이바] CBO_구매 캠페인_241022",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "100000",
      "budget_remaining": "100000",
      "special_ad_categories": [],
      "start_time": "2024-10-22T10:30:00+0900",
      "created_time": "2024-10-21T19:52:54+0900",
      "updated_time": "2024-10-28T17:22:34+0900"
    },
    {
      "id": "120215488545200034",
      "account_id": "1462607070849777",
      "name": "[푸룬화이바] ASC_구매 캠페인_241022",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-10-22T10:30:00+0900",
      "created_time": "2024-10-21T19:44:57+0900",
      "updated_time": "2024-10-28T17:22:35+0900"
    },
    {
      "id": "120215427862690034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_구매 캠페인_241019",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-10-19T09:31:14+0900",
      "created_time": "2024-10-19T09:31:14+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120215427153170034",
      "account_id": "1462607070849777",
      "name": "FB_애사비소다_수동_판매_01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2024-10-19T09:14:04+0900",
      "created_time": "2024-10-19T09:14:04+0900",
      "updated_time": "2025-12-01T10:31:51+0900"
    },
    {
      "id": "120215088463750034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비딥] ASC 구매 캠페인_241007",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-10-07T13:51:24+0900",
      "created_time": "2024-10-07T13:51:24+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120215071452130034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_구매 캠페인_241006",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-10-06T11:26:12+0900",
      "created_time": "2024-10-06T11:26:11+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120214818125560034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비딥] ASC 결제시작 캠페인 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-09-25T08:56:15+0900",
      "created_time": "2024-09-25T08:56:14+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120214311501670034",
      "account_id": "1462607070849777",
      "name": "[애사비딥] CBO 구매 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "1400000",
      "budget_remaining": "1400000",
      "special_ad_categories": [],
      "start_time": "2024-09-05T11:59:27+0900",
      "created_time": "2024-09-05T11:59:26+0900",
      "updated_time": "2025-01-17T17:43:50+0900"
    },
    {
      "id": "120214308975430034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비딥] ASC 구매 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-09-05T09:52:59+0900",
      "created_time": "2024-09-05T09:52:58+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120213949314310034",
      "account_id": "1462607070849777",
      "name": "[애사비소다] ASC_결제시작 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-08-22T11:24:24+0900",
      "created_time": "2024-08-22T11:24:23+0900",
      "updated_time": "2025-03-05T16:33:55+0900"
    },
    {
      "id": "120213679382760034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] ASC_구매 캠페인_240812",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-08-12T13:38:56+0900",
      "created_time": "2024-08-12T13:38:55+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120213630262320034",
      "account_id": "1462607070849777",
      "name": "(off)[애사비소다] CBO 구매 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "2300000",
      "budget_remaining": "2300000",
      "special_ad_categories": [],
      "start_time": "2024-08-10T00:58:45+0900",
      "created_time": "2024-08-10T00:58:45+0900",
      "updated_time": "2024-12-05T18:43:22+0900"
    },
    {
      "id": "120213428138580034",
      "account_id": "1462607070849777",
      "name": "[리타겟] ABO 수동 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "70000",
      "budget_remaining": "70000",
      "special_ad_categories": [],
      "start_time": "2024-08-01T21:30:46+0900",
      "created_time": "2024-08-01T21:30:45+0900",
      "updated_time": "2024-08-10T00:59:01+0900"
    },
    {
      "id": "120213420021660034",
      "account_id": "1462607070849777",
      "name": "[신규] HDEX & 델픽 통합 캠페인 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-08-01T16:04:23+0900",
      "created_time": "2024-08-01T16:04:23+0900",
      "updated_time": "2024-08-07T18:27:43+0900"
    },
    {
      "id": "120213264861310034",
      "account_id": "1462607070849777",
      "name": "[신규] ASC_애사비소다&제로소다 통합 캠페인 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-07-25T13:53:25+0900",
      "created_time": "2024-07-25T13:53:25+0900",
      "updated_time": "2024-08-16T10:46:58+0900"
    },
    {
      "id": "120212584478850034",
      "account_id": "1462607070849777",
      "name": "[신규] ASC_애사비소다_Test_신규 캠페인_cell_B",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-06-27T23:59:00+0900",
      "created_time": "2024-06-19T15:22:38+0900",
      "updated_time": "2024-07-25T14:58:50+0900"
    },
    {
      "id": "120212584436860034",
      "account_id": "1462607070849777",
      "name": "[신규] ASC_애사비소다_Test_기존 캠페인_cell_A",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-06-27T23:59:00+0900",
      "created_time": "2024-06-19T15:21:28+0900",
      "updated_time": "2024-07-22T00:01:25+0900"
    },
    {
      "id": "120212476016050034",
      "account_id": "1462607070849777",
      "name": "[신규] ASC_HDEX 퍼포먼스 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-06-13T12:13:47+0900",
      "created_time": "2024-06-13T12:13:46+0900",
      "updated_time": "2024-06-25T17:11:51+0900"
    },
    {
      "id": "120212457765250034",
      "account_id": "1462607070849777",
      "name": "[신규] ASC_HDEX 퍼포먼스(off)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-06-12T18:02:44+0900",
      "created_time": "2024-06-12T18:02:43+0900",
      "updated_time": "2024-06-13T12:13:50+0900"
    },
    {
      "id": "120212369542520034",
      "account_id": "1462607070849777",
      "name": "[온드] 트래픽 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_TRAFFIC",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-06-07T13:58:48+0900",
      "stop_time": "2024-06-14T13:56:00+0900",
      "created_time": "2024-06-07T13:58:48+0900",
      "updated_time": "2024-06-13T11:57:51+0900"
    },
    {
      "id": "120212232425310034",
      "account_id": "1462607070849777",
      "name": "[신규] CBO_제로토닉",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "100000",
      "budget_remaining": "100000",
      "special_ad_categories": [],
      "start_time": "2024-05-31T22:59:30+0900",
      "created_time": "2024-05-31T22:59:30+0900",
      "updated_time": "2024-06-18T17:15:10+0900"
    },
    {
      "id": "120212196715260034",
      "account_id": "1462607070849777",
      "name": "[ 콘텐츠마케팅 ] 소재 세팅 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-05-30T14:51:21+0900",
      "created_time": "2024-05-30T14:48:44+0900",
      "updated_time": "2024-05-30T14:51:27+0900"
    },
    {
      "id": "120212119640070034",
      "account_id": "1462607070849777",
      "name": "[리타겟] ABO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "50000",
      "budget_remaining": "50000",
      "special_ad_categories": [],
      "start_time": "2024-05-27T15:33:33+0900",
      "created_time": "2024-05-27T15:33:33+0900",
      "updated_time": "2024-07-11T23:19:43+0900"
    },
    {
      "id": "120212023475160034",
      "account_id": "1462607070849777",
      "name": "[신규] ASC_제로소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-05-23T18:45:20+0900",
      "created_time": "2024-05-23T18:45:19+0900",
      "updated_time": "2024-08-30T14:34:23+0900"
    },
    {
      "id": "120211615933400034",
      "account_id": "1462607070849777",
      "name": "[리타겟] ABO (off)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-05-14T21:30:00+0900",
      "created_time": "2024-05-14T21:29:59+0900",
      "updated_time": "2024-05-27T15:34:38+0900"
    },
    {
      "id": "120211597725430034",
      "account_id": "1462607070849777",
      "name": "[신규] ASC_애사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-05-14T14:07:38+0900",
      "created_time": "2024-05-14T14:07:38+0900",
      "updated_time": "2024-06-28T10:54:13+0900"
    },
    {
      "id": "120211357952450034",
      "account_id": "1462607070849777",
      "name": "[스스캠페인] 제로소다 프로모션_0509 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-05-09T10:20:00+0900",
      "stop_time": "2024-05-12T10:00:00+0900",
      "created_time": "2024-05-09T10:18:07+0900",
      "updated_time": "2024-05-13T09:32:10+0900"
    },
    {
      "id": "120211076947320034",
      "account_id": "1462607070849777",
      "name": "제로소다 리조트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_AWARENESS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-05-02T18:00:00+0900",
      "stop_time": "2024-05-09T00:00:00+0900",
      "created_time": "2024-05-02T17:25:53+0900",
      "updated_time": "2024-05-09T09:24:57+0900"
    },
    {
      "id": "120206941563270034",
      "account_id": "1462607070849777",
      "name": "[BM/참여캠페인] 인스타그램 게시물 광고",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_ENGAGEMENT",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2024-02-07T16:20:54+0900",
      "stop_time": "2024-05-03T00:00:00+0900",
      "created_time": "2024-02-07T16:20:54+0900",
      "updated_time": "2024-04-26T18:45:19+0900"
    },
    {
      "id": "120200838307080034",
      "account_id": "1462607070849777",
      "name": "01.클룹_첫구매유도_오픈프로모션",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-10-16T16:25:03+0900",
      "created_time": "2023-10-16T16:25:02+0900",
      "updated_time": "2023-10-23T08:14:52+0900"
    },
    {
      "id": "120200556429820034",
      "account_id": "1462607070849777",
      "name": "[브랜드본부] 인게이지먼트 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_ENGAGEMENT",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-10-10T17:29:27+0900",
      "stop_time": "2023-11-15T23:59:27+0900",
      "created_time": "2023-10-10T17:25:48+0900",
      "updated_time": "2024-05-09T19:02:55+0900"
    },
    {
      "id": "23859756903430033",
      "account_id": "1462607070849777",
      "name": "[클룹] 리타겟팅 _ 이탈자 타겟",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-09-21T10:01:24+0900",
      "created_time": "2023-09-21T10:01:24+0900",
      "updated_time": "2023-12-14T11:50:09+0900"
    },
    {
      "id": "23859755454380033",
      "account_id": "1462607070849777",
      "name": "[ASC] 클룹_신규모객 (구매자/방문자 제외) 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-09-21T09:52:14+0900",
      "created_time": "2023-09-21T09:52:13+0900",
      "updated_time": "2023-10-23T08:15:13+0900"
    },
    {
      "id": "23859263294750033",
      "account_id": "1462607070849777",
      "name": "[클룹] 신규 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-09-12T20:30:45+0900",
      "stop_time": "2024-05-02T00:00:00+0900",
      "created_time": "2023-09-12T20:11:03+0900",
      "updated_time": "2024-04-30T20:31:13+0900"
    },
    {
      "id": "23855458541230033",
      "account_id": "1462607070849777",
      "name": "[클룹] 도달 캠페인 ABO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_AWARENESS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-06-09T17:46:46+0900",
      "stop_time": "2023-09-08T18:00:45+0900",
      "created_time": "2023-06-09T17:46:46+0900",
      "updated_time": "2023-09-12T18:00:01+0900"
    },
    {
      "id": "23855423421250033",
      "account_id": "1462607070849777",
      "name": "[클룹] TPO 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-06-07T17:01:22+0900",
      "stop_time": "2023-06-18T08:56:14+0900",
      "created_time": "2023-06-07T17:01:22+0900",
      "updated_time": "2023-06-16T13:53:27+0900"
    },
    {
      "id": "23855309438750033",
      "account_id": "1462607070849777",
      "name": "[클룹] 트래픽 캠페인 CBO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_TRAFFIC",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "10000",
      "budget_remaining": "10000",
      "special_ad_categories": [],
      "start_time": "2023-06-02T14:13:39+0900",
      "created_time": "2023-06-02T14:13:38+0900",
      "updated_time": "2023-09-20T11:17:27+0900"
    },
    {
      "id": "23854461516370033",
      "account_id": "1462607070849777",
      "name": "[클룹] 결제시작 캠페인 CBO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "150000",
      "budget_remaining": "150000",
      "special_ad_categories": [],
      "start_time": "2023-04-24T17:35:15+0900",
      "created_time": "2023-04-24T17:35:15+0900",
      "updated_time": "2023-06-01T12:08:15+0900"
    },
    {
      "id": "23854401376410033",
      "account_id": "1462607070849777",
      "name": "[클룹] 시크릿 프로모션 캠페인 CBO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITH_BID_CAP",
      "daily_budget": "500000",
      "budget_remaining": "500000",
      "special_ad_categories": [],
      "start_time": "2023-04-20T16:29:10+0900",
      "created_time": "2023-04-20T16:29:09+0900",
      "updated_time": "2023-05-21T09:05:10+0900"
    },
    {
      "id": "23854308194580033",
      "account_id": "1462607070849777",
      "name": "[클룹] ASC 소재 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-04-15T00:44:16+0900",
      "created_time": "2023-04-15T00:44:15+0900",
      "updated_time": "2023-09-20T11:17:26+0900"
    },
    {
      "id": "23854108846340033",
      "account_id": "1462607070849777",
      "name": "[클룹] 소재 세팅 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-04-03T16:01:40+0900",
      "created_time": "2023-04-03T16:01:39+0900",
      "updated_time": "2023-04-03T16:01:45+0900"
    },
    {
      "id": "23854029525770033",
      "account_id": "1462607070849777",
      "name": "[클룹] 신규유입 캠페인 CBO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITH_BID_CAP",
      "daily_budget": "500000",
      "budget_remaining": "500000",
      "special_ad_categories": [],
      "start_time": "2023-03-29T18:23:00+0900",
      "created_time": "2023-03-29T18:23:00+0900",
      "updated_time": "2023-05-21T16:07:54+0900"
    },
    {
      "id": "23854023964970033",
      "account_id": "1462607070849777",
      "name": "[클룹] 신규유입 캠페인 CBO (ROAS)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITH_MIN_ROAS",
      "daily_budget": "380000",
      "budget_remaining": "380000",
      "special_ad_categories": [],
      "start_time": "2023-03-29T11:34:27+0900",
      "created_time": "2023-03-29T11:34:26+0900",
      "updated_time": "2023-03-30T10:16:01+0900"
    },
    {
      "id": "23853966183490033",
      "account_id": "1462607070849777",
      "name": "[클룹]  ASC 우수소재 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-03-24T18:22:54+0900",
      "created_time": "2023-03-24T18:22:53+0900",
      "updated_time": "2023-05-11T11:39:50+0900"
    },
    {
      "id": "23853913905470033",
      "account_id": "1462607070849777",
      "name": "[클룹] 참여_플레이리스트성수_230321",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "LINK_CLICKS",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "15000",
      "budget_remaining": "15000",
      "special_ad_categories": [],
      "start_time": "2023-03-21T11:15:58+0900",
      "stop_time": "2023-03-25T11:15:58+0900",
      "created_time": "2023-03-21T11:15:28+0900",
      "updated_time": "2023-03-23T11:41:30+0900"
    },
    {
      "id": "23853842299400033",
      "account_id": "1462607070849777",
      "name": "[클룹] 참여_플레이리스트성수_ABO_230315~230327",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_ENGAGEMENT",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-03-15T18:09:36+0900",
      "stop_time": "2023-03-20T23:59:42+0900",
      "created_time": "2023-03-15T18:09:35+0900",
      "updated_time": "2023-03-20T18:48:42+0900"
    },
    {
      "id": "23853636623040033",
      "account_id": "1462607070849777",
      "name": "[클룹] 메인 CBO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "550000",
      "budget_remaining": "550000",
      "special_ad_categories": [],
      "start_time": "2023-02-26T01:14:50+0900",
      "created_time": "2023-02-26T01:14:50+0900",
      "updated_time": "2023-03-16T00:12:42+0900"
    },
    {
      "id": "23853428846470033",
      "account_id": "1462607070849777",
      "name": "[클룹] ASC_2+1_캠페인 230208 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-02-08T18:41:31+0900",
      "stop_time": "2023-02-14T00:00:32+0900",
      "created_time": "2023-02-08T18:41:31+0900",
      "updated_time": "2023-02-09T17:53:34+0900"
    },
    {
      "id": "23853347462420033",
      "account_id": "1462607070849777",
      "name": "[클룹] ASC_TEST 캠페인_230201 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-02-01T17:53:41+0900",
      "created_time": "2023-02-01T17:53:41+0900",
      "updated_time": "2023-02-08T18:24:05+0900"
    },
    {
      "id": "23853154300390033",
      "account_id": "1462607070849777",
      "name": "[ASC] FB_전환_CLZS_ASC_all_230112 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-01-12T19:23:37+0900",
      "created_time": "2023-01-12T19:23:37+0900",
      "updated_time": "2023-01-20T00:46:54+0900"
    },
    {
      "id": "23853098796750033",
      "account_id": "1462607070849777",
      "name": "[클룹] 트래픽 ABO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_TRAFFIC",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-01-07T00:00:52+0900",
      "created_time": "2023-01-06T19:24:27+0900",
      "updated_time": "2023-02-16T12:49:40+0900"
    },
    {
      "id": "23853088715870033",
      "account_id": "1462607070849777",
      "name": "[클룹_온드] 참여광고 230105",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_ENGAGEMENT",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-01-05T18:13:28+0900",
      "created_time": "2023-01-05T18:13:28+0900",
      "updated_time": "2023-09-12T17:59:58+0900"
    },
    {
      "id": "23853079282430033",
      "account_id": "1462607070849777",
      "name": "[소다_실험003_03] 프로모션 랜딩페이지 테스트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-01-04T19:51:32+0900",
      "stop_time": "2023-01-10T10:00:00+0900",
      "created_time": "2023-01-04T19:51:32+0900",
      "updated_time": "2023-01-09T14:33:19+0900"
    },
    {
      "id": "23853061587630033",
      "account_id": "1462607070849777",
      "name": "[소다_실험004_02] 디자인모티프 유무 TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-01-02T20:09:53+0900",
      "stop_time": "2023-01-08T23:59:00+0900",
      "created_time": "2023-01-02T20:09:53+0900",
      "updated_time": "2023-01-09T00:57:00+0900"
    },
    {
      "id": "23853061549020033",
      "account_id": "1462607070849777",
      "name": "[소다_실험004_01] 디자인모티프 유무 TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2023-01-02T20:04:10+0900",
      "stop_time": "2023-01-08T23:59:00+0900",
      "created_time": "2023-01-02T20:04:10+0900",
      "updated_time": "2023-01-07T22:26:44+0900"
    },
    {
      "id": "23853006424120033",
      "account_id": "1462607070849777",
      "name": "[소다_실험003_03] 음식소구 랜딩페이지 테스트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-12-26T21:28:22+0900",
      "stop_time": "2022-12-29T00:00:00+0900",
      "created_time": "2022-12-26T21:28:21+0900",
      "updated_time": "2022-12-30T15:18:46+0900"
    },
    {
      "id": "23852963469520033",
      "account_id": "1462607070849777",
      "name": "[클룹] 우수소재 ABO(성별 구분)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-12-21T16:50:55+0900",
      "created_time": "2022-12-21T16:50:54+0900",
      "updated_time": "2022-12-28T17:48:27+0900"
    },
    {
      "id": "23852951992840033",
      "account_id": "1462607070849777",
      "name": "[소다_실험003_02] 프로모션 랜딩페이지 테스트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-12-20T15:48:09+0900",
      "stop_time": "2022-12-27T15:00:15+0900",
      "created_time": "2022-12-20T15:48:09+0900",
      "updated_time": "2022-12-28T17:51:10+0900"
    },
    {
      "id": "23852916146940033",
      "account_id": "1462607070849777",
      "name": "[소다_실험002_02] 성별테스트(파인애플맛)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-12-16T10:40:13+0900",
      "created_time": "2022-12-16T10:40:13+0900",
      "updated_time": "2022-12-28T17:44:22+0900"
    },
    {
      "id": "23852898533410033",
      "account_id": "1462607070849777",
      "name": "[클룹] 리타겟 캠페인 ABO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-12-14T18:34:20+0900",
      "created_time": "2022-12-14T18:34:18+0900",
      "updated_time": "2023-09-21T21:06:58+0900"
    },
    {
      "id": "23852887411520033",
      "account_id": "1462607070849777",
      "name": "[소다_실험003] 프로모션 랜딩페이지 테스트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-12-13T18:51:04+0900",
      "created_time": "2022-12-13T18:51:04+0900",
      "updated_time": "2022-12-20T16:22:21+0900"
    },
    {
      "id": "23852851238040033",
      "account_id": "1462607070849777",
      "name": "[소다_실험002] 성별테스트(포도맛)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-12-09T19:06:08+0900",
      "created_time": "2022-12-09T19:06:08+0900",
      "updated_time": "2022-12-28T17:39:00+0900"
    },
    {
      "id": "23852715583120033",
      "account_id": "1462607070849777",
      "name": "[클룹_온드] 참여광고",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_ENGAGEMENT",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-25T16:47:36+0900",
      "stop_time": "2022-11-29T00:00:00+0900",
      "created_time": "2022-11-25T16:47:35+0900",
      "updated_time": "2023-05-05T23:04:49+0900"
    },
    {
      "id": "23852693194350033",
      "account_id": "1462607070849777",
      "name": "[소다_실험001] 맛 선호도",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-23T18:35:57+0900",
      "created_time": "2022-11-23T18:35:57+0900",
      "updated_time": "2022-12-02T18:43:45+0900"
    },
    {
      "id": "23852552130660033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험3-3] 전환최적화 구매 vs 결제시작",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-10T20:08:04+0900",
      "stop_time": "2022-11-14T23:59:00+0900",
      "created_time": "2022-11-10T20:08:03+0900",
      "updated_time": "2022-11-15T18:41:58+0900"
    },
    {
      "id": "23852551732220033",
      "account_id": "1462607070849777",
      "name": "[클룹] 크리에이티브 (ABO)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-10T19:38:13+0900",
      "created_time": "2022-11-10T19:38:12+0900",
      "updated_time": "2023-09-12T19:58:25+0900"
    },
    {
      "id": "23852524020500033",
      "account_id": "1462607070849777",
      "name": "[클룹] 우수소재 CBO (매출)_신규캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-08T15:53:08+0900",
      "created_time": "2022-11-08T15:53:08+0900",
      "updated_time": "2022-11-14T17:27:16+0900"
    },
    {
      "id": "23852517166830033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험18] 소식좌_하단카피 테스트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-08T00:01:24+0900",
      "stop_time": "2022-11-14T12:00:00+0900",
      "created_time": "2022-11-08T00:01:24+0900",
      "updated_time": "2022-11-11T19:04:17+0900"
    },
    {
      "id": "23852513512850033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험17] ASC+ 테스트_일반 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-07T17:47:12+0900",
      "created_time": "2022-11-07T17:47:11+0900",
      "updated_time": "2022-11-10T20:10:34+0900"
    },
    {
      "id": "23852513454290033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험17] ASC+ 테스트_ASC+ 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-07T17:45:38+0900",
      "created_time": "2022-11-07T17:45:38+0900",
      "updated_time": "2022-11-10T20:10:33+0900"
    },
    {
      "id": "23852510387490033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험3-2] 캠페인 목적(3차)_결제시작_221107",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-07T12:18:35+0900",
      "stop_time": "2022-11-13T23:59:00+0900",
      "created_time": "2022-11-07T12:18:35+0900",
      "updated_time": "2022-11-08T10:47:38+0900"
    },
    {
      "id": "23852452919970033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험16] 대용량_배너카피_TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-11-03T17:38:33+0900",
      "created_time": "2022-11-03T17:38:33+0900",
      "updated_time": "2022-12-02T18:43:04+0900"
    },
    {
      "id": "23852379816830033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험15] CPM확인_타겟실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-10-31T12:12:51+0900",
      "stop_time": "2022-11-03T23:59:00+0900",
      "created_time": "2022-10-31T12:12:51+0900",
      "updated_time": "2022-11-07T11:57:52+0900"
    },
    {
      "id": "23852379617360033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험13] 대용량USP 카피 TEST_재러닝",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-10-31T11:48:00+0900",
      "created_time": "2022-10-31T11:47:59+0900",
      "updated_time": "2022-11-24T18:43:38+0900"
    },
    {
      "id": "23852346129540033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험14] 클룹 타겟 세그먼트 실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-10-28T16:37:26+0900",
      "created_time": "2022-10-28T16:37:26+0900",
      "updated_time": "2022-11-24T18:41:44+0900"
    },
    {
      "id": "23852341360510033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험13] 대용량USP 카피 TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-10-28T10:15:05+0900",
      "stop_time": "2022-11-03T23:59:00+0900",
      "created_time": "2022-10-28T10:15:04+0900",
      "updated_time": "2022-10-31T11:34:33+0900"
    },
    {
      "id": "23852244501630033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험12] 대용량 베리에이션 TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-10-19T19:03:43+0900",
      "stop_time": "2022-10-25T23:59:04+0900",
      "created_time": "2022-10-19T19:03:42+0900",
      "updated_time": "2022-10-27T14:32:05+0900"
    },
    {
      "id": "23852231866660033",
      "account_id": "1462607070849777",
      "name": "[클룹] 우수소재 CBO (매출)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2022-10-18T15:23:26+0900",
      "created_time": "2022-10-18T15:23:25+0900",
      "updated_time": "2022-11-18T16:31:10+0900"
    },
    {
      "id": "23852094908970033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험11] 기본개선사항 기능 유용성 확인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-10-06T16:39:57+0900",
      "stop_time": "2022-10-12T23:59:00+0900",
      "created_time": "2022-10-06T16:39:57+0900",
      "updated_time": "2022-10-10T22:24:50+0900"
    },
    {
      "id": "23852069995260033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험9] 연령 별 성과 실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-10-04T18:20:26+0900",
      "stop_time": "2022-10-09T23:59:00+0900",
      "created_time": "2022-10-04T18:20:26+0900",
      "updated_time": "2022-10-10T22:24:53+0900"
    },
    {
      "id": "23852009939370033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험8] 대용량 USP 소스 TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-09-29T20:29:35+0900",
      "stop_time": "2022-10-05T12:00:00+0900",
      "created_time": "2022-09-29T20:29:34+0900",
      "updated_time": "2022-10-06T16:22:11+0900"
    },
    {
      "id": "23851987356100033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험3-1] 캠페인 목적_2차 실험_220927",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-09-27T21:54:15+0900",
      "created_time": "2022-09-27T21:54:15+0900",
      "updated_time": "2022-10-04T10:32:08+0900"
    },
    {
      "id": "23851987270220033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험7] 클룹리드 명칭 테스트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-09-27T21:45:33+0900",
      "created_time": "2022-09-27T21:45:33+0900",
      "updated_time": "2022-10-04T18:09:15+0900"
    },
    {
      "id": "23851923068680033",
      "account_id": "1462607070849777",
      "name": "[클룹]크리에이티브 테스트(ABO)_종료",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-09-21T18:43:59+0900",
      "created_time": "2022-09-21T18:43:58+0900",
      "updated_time": "2022-11-10T19:28:38+0900"
    },
    {
      "id": "23851921179670033",
      "account_id": "1462607070849777",
      "name": "[클룹] 우수소재 CBO 220929 (매출)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "500000",
      "budget_remaining": "500000",
      "special_ad_categories": [],
      "start_time": "2022-09-21T14:06:47+0900",
      "created_time": "2022-09-21T14:06:46+0900",
      "updated_time": "2022-10-24T14:51:55+0900"
    },
    {
      "id": "23851903049750033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험6] 맥주콘텐츠_리드_유무_테스트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-09-19T18:08:50+0900",
      "created_time": "2022-09-19T18:08:49+0900",
      "updated_time": "2022-09-27T21:42:16+0900"
    },
    {
      "id": "23851873178820033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험5] 동일이미지_USP 카피 테스트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "OUTCOME_SALES",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-09-16T18:07:47+0900",
      "stop_time": "2022-09-22T23:59:00+0900",
      "created_time": "2022-09-16T18:07:46+0900",
      "updated_time": "2022-09-21T14:09:25+0900"
    },
    {
      "id": "23851634983600033",
      "account_id": "1462607070849777",
      "name": "[클룹]크리에이티브 테스트(ABO)_220824",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-24T20:28:02+0900",
      "created_time": "2022-08-24T20:28:01+0900",
      "updated_time": "2022-09-23T13:11:24+0900"
    },
    {
      "id": "23851615251300033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험3] 캠페인 목적_결제시작_220822",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-22T19:30:34+0900",
      "stop_time": "2022-08-28T23:59:34+0900",
      "created_time": "2022-08-22T18:11:12+0900",
      "updated_time": "2022-09-11T08:15:50+0900"
    },
    {
      "id": "23851615235990033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험3] 캠페인 목적_장바구니_220822",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-22T19:30:34+0900",
      "stop_time": "2022-08-28T23:59:34+0900",
      "created_time": "2022-08-22T18:09:29+0900",
      "updated_time": "2022-09-11T08:15:50+0900"
    },
    {
      "id": "23851614962570033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험3] 캠페인 목적_구매_220822",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-22T19:30:34+0900",
      "stop_time": "2022-08-28T23:59:34+0900",
      "created_time": "2022-08-22T18:02:07+0900",
      "updated_time": "2022-09-11T08:15:50+0900"
    },
    {
      "id": "23851592280280033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험4] 광고유형_220822",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-23T00:00:40+0900",
      "stop_time": "2022-08-28T23:59:40+0900",
      "created_time": "2022-08-22T17:31:19+0900",
      "updated_time": "2022-09-11T07:41:38+0900"
    },
    {
      "id": "23851573276890033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험2] 직장인-맥주대체 상황_220817",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-17T18:44:51+0900",
      "stop_time": "2022-08-23T13:00:32+0900",
      "created_time": "2022-08-17T18:44:50+0900",
      "updated_time": "2022-08-24T18:27:18+0900"
    },
    {
      "id": "23851534793050033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험1-3] 제품 키워드_220816",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-16T00:00:20+0900",
      "stop_time": "2022-08-19T23:59:20+0900",
      "created_time": "2022-08-12T16:48:19+0900",
      "updated_time": "2022-08-23T09:49:34+0900"
    },
    {
      "id": "23851507945490033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험1-2] 맥주 콘텐츠_패키지 이미지_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-09T20:00:58+0900",
      "created_time": "2022-08-09T18:30:10+0900",
      "updated_time": "2022-08-22T17:54:21+0900"
    },
    {
      "id": "23851507811590033",
      "account_id": "1462607070849777",
      "name": "[클룹_실험1-1] 맥주 콘텐츠 타겟 워딩_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-09T18:07:35+0900",
      "stop_time": "2022-08-14T23:59:49+0900",
      "created_time": "2022-08-09T18:07:34+0900",
      "updated_time": "2022-08-16T18:59:30+0900"
    },
    {
      "id": "23851438940400033",
      "account_id": "1462607070849777",
      "name": "[클룹] CR_TEST_맥주 가격 포함 여부_220801",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-08-01T14:22:25+0900",
      "created_time": "2022-08-01T14:22:25+0900",
      "updated_time": "2022-08-09T18:04:05+0900"
    },
    {
      "id": "23851290832340033",
      "account_id": "1462607070849777",
      "name": "[클룹] CR_Test _car_220718",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-07-18T00:00:40+0900",
      "stop_time": "2022-07-21T23:59:40+0900",
      "created_time": "2022-07-15T00:43:19+0900",
      "updated_time": "2022-08-22T17:53:25+0900"
    },
    {
      "id": "23851278625560033",
      "account_id": "1462607070849777",
      "name": "[클룹] 트래픽 ABO 221201",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "LINK_CLICKS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-07-13T19:15:00+0900",
      "created_time": "2022-07-13T19:15:00+0900",
      "updated_time": "2023-01-06T18:29:35+0900"
    },
    {
      "id": "23851226910130033",
      "account_id": "1462607070849777",
      "name": "[클룹] 우수소재 CBO",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "250000",
      "budget_remaining": "250000",
      "special_ad_categories": [],
      "start_time": "2022-07-07T16:44:52+0900",
      "created_time": "2022-07-07T16:44:51+0900",
      "updated_time": "2022-10-06T10:04:36+0900"
    },
    {
      "id": "23851198102830033",
      "account_id": "1462607070849777",
      "name": "[클룹] CR_Test _ 3+1 기간 포함 여부_220704",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-07-04T14:55:58+0900",
      "stop_time": "2022-07-11T09:00:58+0900",
      "created_time": "2022-07-04T14:55:58+0900",
      "updated_time": "2022-07-13T19:08:41+0900"
    },
    {
      "id": "23851181263630033",
      "account_id": "1462607070849777",
      "name": "[클룹] CR_Test _ 새지않은 상황별 220704",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-07-04T00:00:08+0900",
      "stop_time": "2022-07-11T00:00:08+0900",
      "created_time": "2022-07-01T17:47:48+0900",
      "updated_time": "2022-07-13T19:08:40+0900"
    },
    {
      "id": "23851178932420033",
      "account_id": "1462607070849777",
      "name": "[클룹] CPM Test _ 브랜드vs상세 _ 220701",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-07-01T10:25:34+0900",
      "stop_time": "2022-07-08T10:15:55+0900",
      "created_time": "2022-07-01T10:25:34+0900",
      "updated_time": "2022-07-13T19:08:39+0900"
    },
    {
      "id": "23851153222700033",
      "account_id": "1462607070849777",
      "name": "[클룹]  리타겟 캠페인_220628",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-28T12:03:24+0900",
      "created_time": "2022-06-28T12:03:23+0900",
      "updated_time": "2022-07-04T19:08:48+0900"
    },
    {
      "id": "23851146230010033",
      "account_id": "1462607070849777",
      "name": "[클룹]AB테스트_연령 세그먼트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-27T17:24:33+0900",
      "created_time": "2022-06-27T17:24:33+0900",
      "updated_time": "2022-07-05T12:28:16+0900"
    },
    {
      "id": "23851127360240033",
      "account_id": "1462607070849777",
      "name": "[클룹] 3+1 프로모션 '골라담기' 워딩 TEST - 사본",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-27T00:00:45+0900",
      "stop_time": "2022-07-03T23:59:00+0900",
      "created_time": "2022-06-24T13:28:57+0900",
      "updated_time": "2022-07-01T12:13:10+0900"
    },
    {
      "id": "23851121998870033",
      "account_id": "1462607070849777",
      "name": "[클롭]3+1 이벤트_관심사_타겟 TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-23T19:16:49+0900",
      "created_time": "2022-06-23T19:16:49+0900",
      "updated_time": "2022-06-27T16:39:42+0900"
    },
    {
      "id": "23851121900210033",
      "account_id": "1462607070849777",
      "name": "[클롭]3+1 이벤트_성별&연령_타겟 TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-23T18:51:48+0900",
      "created_time": "2022-06-23T18:51:48+0900",
      "updated_time": "2022-06-27T17:02:47+0900"
    },
    {
      "id": "23851112394150033",
      "account_id": "1462607070849777",
      "name": "[클롭]AB테스트_리드 USP_TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-22T17:25:52+0900",
      "created_time": "2022-06-22T17:25:52+0900",
      "updated_time": "2022-06-27T16:39:44+0900"
    },
    {
      "id": "23851096435170033",
      "account_id": "1462607070849777",
      "name": "[클롭]AB테스트_오래오래짜릿짜릿_사운드 TEST",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-20T19:47:26+0900",
      "created_time": "2022-06-20T19:47:26+0900",
      "updated_time": "2022-06-27T15:52:24+0900"
    },
    {
      "id": "23851090420790033",
      "account_id": "1462607070849777",
      "name": "[클룹]3+1 이벤트_AB테스트_프로모션워딩테스트_상세페이지v",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-20T00:00:03+0900",
      "created_time": "2022-06-19T22:49:09+0900",
      "updated_time": "2022-06-23T19:27:37+0900"
    },
    {
      "id": "23851090185210033",
      "account_id": "1462607070849777",
      "name": "[클룹]3+1 이벤트_AB테스트_프로모션워딩테스트_브랜드필름v",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-20T00:00:03+0900",
      "created_time": "2022-06-19T22:40:19+0900",
      "updated_time": "2022-07-05T12:28:30+0900"
    },
    {
      "id": "23851066922260033",
      "account_id": "1462607070849777",
      "name": "[클룹]우수 데헷 콘텐츠(CBO)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "200000",
      "budget_remaining": "200000",
      "special_ad_categories": [],
      "start_time": "2022-06-16T16:52:05+0900",
      "created_time": "2022-06-16T16:52:05+0900",
      "updated_time": "2022-08-30T16:46:02+0900"
    },
    {
      "id": "23851000999950033",
      "account_id": "1462607070849777",
      "name": "[클룹]AB테스트_가장 반응 좋은 맛 검증",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "LINK_CLICKS",
      "buying_type": "AUCTION",
      "budget_remaining": "0",
      "special_ad_categories": [],
      "start_time": "2022-06-08T19:37:03+0900",
      "created_time": "2022-06-08T19:37:03+0900",
      "updated_time": "2022-06-14T20:56:22+0900"
    },
    {
      "id": "23850998279620033",
      "account_id": "1462607070849777",
      "name": "[클룹]우수 콘텐츠(CBO)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2022-06-14T20:47:25+0900",
      "created_time": "2022-06-08T11:31:21+0900",
      "updated_time": "2022-06-16T16:31:00+0900"
    },
    {
      "id": "23850960316200033",
      "account_id": "1462607070849777",
      "name": "[클룹]크리에이티브 테스트(CBO)_220706",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "configured_status": "PAUSED",
      "objective": "CONVERSIONS",
      "buying_type": "AUCTION",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "daily_budget": "300000",
      "budget_remaining": "300000",
      "special_ad_categories": [],
      "start_time": "2022-06-03T19:29:05+0900",
      "created_time": "2022-06-03T19:29:04+0900",
      "updated_time": "2022-07-07T16:57:04+0900"
    }
  ],
  "paging": {
    "cursors": {
      "before": "QVFIU0xlUEs0VC1TamU2ODZA2Tms1ZA2xPQ0o4VzQwSGZApZAEpzNDhTY2xiOW8zVkVLUkJwZAHJZAVkV0Q0laaVpRR09FOUgZD",
      "after": "QVFIU3VzVXBUUWJHMzMzOXNXUldKMUpwLTdpTTV6UVNWSTl2VWRBVklnQjYtTXh5SkRxRkRkd1ZAndWNlS29nUTdqa1oZD"
    }
  }
}
```

## 5. 광고세트 조회 (ad-objects-sync)

https://graph.facebook.com/v25.0/act_1462607070849777/adsets?fields=id,account_id,campaign_id,name,status,effective_status,daily_budget,lifetime_budget,budget_remaining,optimization_goal,billing_event,bid_strategy,bid_amount,attribution_spec,start_time,end_time,created_time,updated_time&filtering=[{"field":"effective_status","operator":"IN","value":["ACTIVE","PAUSED"]}]&limit=500&access_token={TOKEN}

```json
{
  "data": [
    {
      "id": "120244027584470034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "name": "FB_CLAC_PUR_TCPA_NEW_100DEAL_260325",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 12000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2026-03-24T21:12:32+0900",
      "created_time": "2026-03-24T21:12:31+0900",
      "updated_time": "2026-03-24T21:12:39+0900"
    },
    {
      "id": "120244025452560034",
      "account_id": "1462607070849777",
      "campaign_id": "120244025452570034",
      "name": "FB_CLAG_PUR_CVMX_ALL_100DEAL_260325",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2026-03-24T20:16:02+0900",
      "created_time": "2026-03-24T20:16:01+0900",
      "updated_time": "2026-03-24T20:34:57+0900"
    },
    {
      "id": "120244025096420034",
      "account_id": "1462607070849777",
      "campaign_id": "120244025096410034",
      "name": "FB_CLAG_PUR_TCPA_NEW_100DEAL_260325 (타겟 세팅중)",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 12000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2026-03-24T20:10:50+0900",
      "created_time": "2026-03-24T20:10:50+0900",
      "updated_time": "2026-03-24T20:10:59+0900"
    },
    {
      "id": "120244022579140034",
      "account_id": "1462607070849777",
      "campaign_id": "120244022579130034",
      "name": "FB_CLAG_PUR_TCPA_NEW_260325 (타겟 세팅중)",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 14000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2026-03-24T19:40:44+0900",
      "created_time": "2026-03-24T19:40:44+0900",
      "updated_time": "2026-03-24T20:34:40+0900"
    },
    {
      "id": "120244018711520034",
      "account_id": "1462607070849777",
      "campaign_id": "120244018711530034",
      "name": "FB_CLAG_PUR_CVMX_ALL_260325",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2026-03-24T18:29:44+0900",
      "created_time": "2026-03-24T18:29:44+0900",
      "updated_time": "2026-03-24T19:41:50+0900"
    },
    {
      "id": "120243791949610034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "name": "FB_CLAC_PUR_TROAS_ALL_100DEAL_260318",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2026-03-18T22:56:09+0900",
      "created_time": "2026-03-18T22:56:09+0900",
      "updated_time": "2026-03-21T18:19:54+0900"
    },
    {
      "id": "120243791870810034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "name": "FB_CLAC_PUR_TCPA_ALL_100DEAL_260318",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 13000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2026-03-18T22:43:35+0900",
      "created_time": "2026-03-18T22:43:35+0900",
      "updated_time": "2026-03-21T18:19:34+0900"
    },
    {
      "id": "120243775134110034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 망고 애사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2026-03-18T13:42:20+0900",
      "created_time": "2026-03-18T13:42:20+0900",
      "updated_time": "2026-03-18T13:42:27+0900"
    },
    {
      "id": "120243703163790034",
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "name": "FB_CLAC_PUR_CVMX_ALL_100DEAL_260316",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2026-03-16T14:06:55+0900",
      "created_time": "2026-03-16T14:06:55+0900",
      "updated_time": "2026-03-20T15:05:35+0900"
    },
    {
      "id": "120241585337860034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 화이바 제로",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2026-01-20T22:31:11+0900",
      "created_time": "2026-01-20T22:31:11+0900",
      "updated_time": "2026-01-20T22:31:19+0900"
    },
    {
      "id": "120241575359460034",
      "account_id": "1462607070849777",
      "campaign_id": "120241575359450034",
      "name": "FB_CLAF_PUR_ALL_260121",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2026-01-20T18:51:06+0900",
      "created_time": "2026-01-20T18:51:06+0900",
      "updated_time": "2026-01-21T12:21:56+0900"
    },
    {
      "id": "120240108040020034",
      "account_id": "1462607070849777",
      "campaign_id": "120238398757360034",
      "name": "X",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2025-12-11T14:11:58+0900",
      "created_time": "2025-12-11T14:11:58+0900",
      "updated_time": "2025-12-12T12:23:19+0900"
    },
    {
      "id": "120240107958970034",
      "account_id": "1462607070849777",
      "campaign_id": "120240107739290034",
      "name": "FB_CLALL_PUR_PLAL_PRMH_QZ_251212",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "500000",
      "lifetime_budget": "0",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-12-11T14:10:41+0900",
      "created_time": "2025-12-11T14:10:41+0900",
      "updated_time": "2025-12-13T10:42:06+0900"
    },
    {
      "id": "120240107739280034",
      "account_id": "1462607070849777",
      "campaign_id": "120240107739290034",
      "name": "FB_CLALL_PUR_VLAL_PRMH_QZ_251212",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "480000",
      "lifetime_budget": "0",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-12-11T13:57:56+0900",
      "created_time": "2025-12-11T13:57:56+0900",
      "updated_time": "2025-12-15T20:07:08+0900"
    },
    {
      "id": "120239956835180034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "name": "FB_CLAT_PUR_ALL_TROAS_251208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-12-08T19:11:52+0900",
      "created_time": "2025-12-08T19:11:52+0900",
      "updated_time": "2026-02-19T12:09:47+0900"
    },
    {
      "id": "120239799671320034",
      "account_id": "1462607070849777",
      "campaign_id": "120237574855810034",
      "name": "FB_CLAM_PUR_VLAL_251205",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "340000",
      "lifetime_budget": "0",
      "budget_remaining": "340000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2025-12-05T10:34:39+0900",
      "created_time": "2025-12-05T10:34:39+0900",
      "updated_time": "2025-12-12T16:25:33+0900"
    },
    {
      "id": "120239736432900034",
      "account_id": "1462607070849777",
      "campaign_id": "120239736396960034",
      "name": "FB_CLAM_PUR_PAYMENT_ALL_TROAS_251204",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-12-04T10:12:58+0900",
      "created_time": "2025-12-04T10:12:57+0900",
      "updated_time": "2025-12-06T19:49:57+0900"
    },
    {
      "id": "120239736432890034",
      "account_id": "1462607070849777",
      "campaign_id": "120239736396910034",
      "name": "FB_CLAM_PUR_PAYMENT_ALL_TCPA_251204",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 7500,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-12-04T10:12:56+0900",
      "created_time": "2025-12-04T10:12:56+0900",
      "updated_time": "2025-12-05T08:58:48+0900"
    },
    {
      "id": "120239736397220034",
      "account_id": "1462607070849777",
      "campaign_id": "120239736396910034",
      "name": "FB_CLAC_PUR_PAYMENT_ALL_96PICK_TCPA_251204",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 2000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-12-04T10:12:56+0900",
      "created_time": "2025-12-04T10:12:56+0900",
      "updated_time": "2025-12-06T19:48:11+0900"
    },
    {
      "id": "120239348683550034",
      "account_id": "1462607070849777",
      "campaign_id": "120239348683560034",
      "name": "FB_CLAT_PUR_VRE_251127",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "690000",
      "lifetime_budget": "0",
      "budget_remaining": "690000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-11-26T16:47:28+0900",
      "created_time": "2025-11-26T16:47:28+0900",
      "updated_time": "2025-12-05T17:50:26+0900"
    },
    {
      "id": "120239293936810034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 제주감귤 애사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2025-11-25T13:42:35+0900",
      "created_time": "2025-11-25T13:42:35+0900",
      "updated_time": "2025-11-25T13:42:42+0900"
    },
    {
      "id": "120239237531240034",
      "account_id": "1462607070849777",
      "campaign_id": "120237574855810034",
      "name": "(사용x)FB_CLAM_PUR_RE_view_251023",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "950000",
      "lifetime_budget": "0",
      "budget_remaining": "950000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2025-11-24T11:28:32+0900",
      "created_time": "2025-11-24T11:28:32+0900",
      "updated_time": "2025-12-10T10:03:39+0900"
    },
    {
      "id": "120238402290030034",
      "account_id": "1462607070849777",
      "campaign_id": "120238398757360034",
      "name": "FB_CLAM_PUR_ALL_PRM_BF_251107",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-11-07T16:50:45+0900",
      "created_time": "2025-11-07T16:50:45+0900",
      "updated_time": "2025-12-11T12:29:47+0900"
    },
    {
      "id": "120238402290020034",
      "account_id": "1462607070849777",
      "campaign_id": "120238398757360034",
      "name": "FB_CLAS_PUR_ALL_PRM_BF_251107",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-11-07T16:50:31+0900",
      "created_time": "2025-11-07T16:50:31+0900",
      "updated_time": "2025-12-11T12:29:52+0900"
    },
    {
      "id": "120238398757350034",
      "account_id": "1462607070849777",
      "campaign_id": "120238398757360034",
      "name": "FB_CLAC_PUR_ALL_PRM_BF_251107",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-11-07T15:04:16+0900",
      "created_time": "2025-11-07T15:04:16+0900",
      "updated_time": "2025-12-11T12:29:50+0900"
    },
    {
      "id": "120238233089170034",
      "account_id": "1462607070849777",
      "campaign_id": "120238233089180034",
      "name": "FB_CLALL_PUR_ALL_PRM_BF_PAYMENT_251106",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-11-04T14:05:04+0900",
      "created_time": "2025-11-04T14:05:04+0900",
      "updated_time": "2025-11-04T14:05:57+0900"
    },
    {
      "id": "120238232979250034",
      "account_id": "1462607070849777",
      "campaign_id": "120238232979270034",
      "name": "FB_CLALL_PUR_ALL_PRM_BF_251106",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-11-04T13:58:10+0900",
      "created_time": "2025-11-04T13:58:10+0900",
      "updated_time": "2025-12-11T13:58:15+0900"
    },
    {
      "id": "120237810795480034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "name": "FB_CLAC_PUR_TCPA_ALL_251027",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 13000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-10-27T16:15:49+0900",
      "created_time": "2025-10-27T16:15:48+0900",
      "updated_time": "2026-03-21T18:19:34+0900"
    },
    {
      "id": "120237810795470034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "name": "(사용X)FB_CLAS_PUR_ALL_TCPA_251027",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 9000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-10-27T16:15:49+0900",
      "created_time": "2025-10-27T16:15:48+0900",
      "updated_time": "2026-02-19T11:08:50+0900"
    },
    {
      "id": "120237810795450034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "name": "FB_CLAC_PUR_TCPA_ALL_96PICK_251027",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 13000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-10-27T16:15:51+0900",
      "created_time": "2025-10-27T16:15:50+0900",
      "updated_time": "2026-03-23T17:54:19+0900"
    },
    {
      "id": "120237810765700034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "name": "FB_CLAC_PUR_TROAS_ALL_251027",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-10-27T16:14:30+0900",
      "created_time": "2025-10-27T16:14:30+0900",
      "updated_time": "2026-03-21T18:19:54+0900"
    },
    {
      "id": "120237810587370034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "name": "FB_CLAC_PUR_TROAS_ALL_96PICK_251027",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-10-27T16:14:44+0900",
      "created_time": "2025-10-27T16:14:44+0900",
      "updated_time": "2026-03-23T17:54:21+0900"
    },
    {
      "id": "120237810449250034",
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "name": "(사용x)FB_CLAS_PUR_ALL_TROAS_251027",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-10-27T16:14:44+0900",
      "created_time": "2025-10-27T16:14:44+0900",
      "updated_time": "2026-02-19T11:09:24+0900"
    },
    {
      "id": "120237574855790034",
      "account_id": "1462607070849777",
      "campaign_id": "120237574855810034",
      "name": "FB_CLAM_PUR_RE_view_251023",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "360000",
      "lifetime_budget": "0",
      "budget_remaining": "360000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-10-23T11:21:03+0900",
      "created_time": "2025-10-23T11:21:03+0900",
      "updated_time": "2025-12-10T10:03:39+0900"
    },
    {
      "id": "120237517659920034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재 세팅 ] 매실 애사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2025-10-22T14:16:16+0900",
      "created_time": "2025-10-22T14:16:16+0900",
      "updated_time": "2025-12-02T16:31:38+0900"
    },
    {
      "id": "120237023340050034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 오가닉 캠페인 전용 (68% / 808원)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-10-14T01:01:48+0900",
      "created_time": "2025-10-14T01:01:48+0900",
      "updated_time": "2025-10-14T01:57:09+0900"
    },
    {
      "id": "120234681567770034",
      "account_id": "1462607070849777",
      "campaign_id": "120234679264170034",
      "name": "FB_CLAS_PUR_LAL_view_250828",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-08-28T14:28:12+0900",
      "created_time": "2025-08-28T14:28:12+0900",
      "updated_time": "2025-10-14T19:41:41+0900"
    },
    {
      "id": "120233627908700034",
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "name": "FB_CLAC_PUR_ALL_96PICK_250811",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-08-11T13:49:31+0900",
      "created_time": "2025-08-11T13:49:31+0900",
      "updated_time": "2026-02-19T11:03:45+0900"
    },
    {
      "id": "120232543449840034",
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "name": "FB_CLAC_PUR_CVMX_ALL_250725",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2025-07-25T14:39:44+0900",
      "created_time": "2025-07-25T14:39:44+0900",
      "updated_time": "2026-03-24T20:26:22+0900"
    },
    {
      "id": "120230335639330034",
      "account_id": "1462607070849777",
      "campaign_id": "120230300643140034",
      "name": "FB_CLAW_PUR_RE_view_250618",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-06-18T12:52:48+0900",
      "created_time": "2025-06-18T12:52:47+0900",
      "updated_time": "2025-09-15T06:44:02+0900"
    },
    {
      "id": "120230257967770034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 화이트 발사믹 애사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2025-06-17T11:46:27+0900",
      "created_time": "2025-06-17T11:46:27+0900",
      "updated_time": "2025-07-25T09:16:04+0900"
    },
    {
      "id": "120228253374640034",
      "account_id": "1462607070849777",
      "campaign_id": "120215427153170034",
      "name": "250519_FB_CLALL_패밀리프로모션",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-05-19T10:45:39+0900",
      "created_time": "2025-05-19T10:45:39+0900",
      "updated_time": "2025-09-28T09:15:08+0900"
    },
    {
      "id": "120227735781210034",
      "account_id": "1462607070849777",
      "campaign_id": "120227733701570034",
      "name": "250509_FB_CLAC_LMF_first",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "190000",
      "lifetime_budget": "0",
      "budget_remaining": "190000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-05-09T16:15:39+0900",
      "created_time": "2025-05-09T16:15:39+0900",
      "updated_time": "2025-05-21T10:59:25+0900"
    },
    {
      "id": "120227674161490034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 신비복숭아 애사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-05-08T11:29:44+0900",
      "created_time": "2025-05-08T11:29:44+0900",
      "updated_time": "2025-08-22T10:59:59+0900"
    },
    {
      "id": "120226519381530034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 알사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2025-04-29T09:27:16+0900",
      "created_time": "2025-04-29T09:27:16+0900",
      "updated_time": "2025-09-17T18:07:44+0900"
    },
    {
      "id": "120219400223980034",
      "account_id": "1462607070849777",
      "campaign_id": "120219400222560034",
      "name": "250220_FB_CLAL_관심사_관리&피트니스",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "1436",
      "lifetime_budget": "0",
      "budget_remaining": "1436",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-02-19T20:42:33+0900",
      "created_time": "2025-02-19T20:42:31+0900",
      "updated_time": "2025-04-07T14:57:30+0900"
    },
    {
      "id": "120219400223960034",
      "account_id": "1462607070849777",
      "campaign_id": "120219400222560034",
      "name": "250220_FB_CLAL_상세타겟_부부",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2025-02-19T20:42:31+0900",
      "created_time": "2025-02-19T20:42:31+0900",
      "updated_time": "2025-04-08T13:50:03+0900"
    },
    {
      "id": "120219329770560034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 레몬 애사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2025-02-18T17:53:17+0900",
      "created_time": "2025-02-18T17:53:17+0900",
      "updated_time": "2025-02-18T17:53:17+0900"
    },
    {
      "id": "120217783181310034",
      "account_id": "1462607070849777",
      "campaign_id": "120217783181320034",
      "name": "250117_FB_CLAD_관심사_기혼/부모",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "1436",
      "lifetime_budget": "0",
      "budget_remaining": "1436",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2025-01-17T17:45:30+0900",
      "created_time": "2025-01-17T17:45:29+0900",
      "updated_time": "2025-04-07T14:57:51+0900"
    },
    {
      "id": "120217783181300034",
      "account_id": "1462607070849777",
      "campaign_id": "120217783181320034",
      "name": "250117_FB_CLAD_관심사_관리&피트니스",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "1436",
      "lifetime_budget": "0",
      "budget_remaining": "1436",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2025-01-17T17:45:30+0900",
      "created_time": "2025-01-17T17:45:29+0900",
      "updated_time": "2025-04-07T14:57:51+0900"
    },
    {
      "id": "120215668836350034",
      "account_id": "1462607070849777",
      "campaign_id": "120215427153170034",
      "name": "241019_FB_CLAC_상세타겟_패션",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2024-10-27T12:33:10+0900",
      "created_time": "2024-10-27T12:33:10+0900",
      "updated_time": "2025-09-28T09:15:08+0900"
    },
    {
      "id": "120215427770360034",
      "account_id": "1462607070849777",
      "campaign_id": "120215427153170034",
      "name": "FB_CLAC_판매_RE_241019(애사비_방문자60일)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2024-10-19T09:24:37+0900",
      "created_time": "2024-10-19T09:24:37+0900",
      "updated_time": "2025-09-28T09:15:07+0900"
    },
    {
      "id": "120215427472160034",
      "account_id": "1462607070849777",
      "campaign_id": "120215427153170034",
      "name": "FB_CLAC_PUR_LAL_view_241019",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2024-10-19T09:17:35+0900",
      "created_time": "2024-10-19T09:17:35+0900",
      "updated_time": "2025-11-29T19:15:15+0900"
    },
    {
      "id": "120215427153160034",
      "account_id": "1462607070849777",
      "campaign_id": "120215427153170034",
      "name": "241019_FB_CLAC_관심사_관리&피트니스",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2024-10-19T09:14:04+0900",
      "created_time": "2024-10-19T09:14:04+0900",
      "updated_time": "2025-09-28T09:15:08+0900"
    },
    {
      "id": "120212196812680034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 96개입 골라담기",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2024-05-30T14:56:01+0900",
      "created_time": "2024-05-30T14:56:01+0900",
      "updated_time": "2025-08-11T09:02:36+0900"
    },
    {
      "id": "120212196796050034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 애사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2024-05-30T14:55:08+0900",
      "created_time": "2024-05-30T14:55:08+0900",
      "updated_time": "2024-07-11T18:39:07+0900"
    },
    {
      "id": "120212196786610034",
      "account_id": "1462607070849777",
      "campaign_id": "120212196715260034",
      "name": "[ 소재세팅 ] 공통 / 프로모션 페이지 / 허브",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2024-05-30T14:54:50+0900",
      "created_time": "2024-05-30T14:54:50+0900",
      "updated_time": "2024-12-11T17:33:32+0900"
    },
    {
      "id": "120211175725580034",
      "account_id": "1462607070849777",
      "campaign_id": "120211076947320034",
      "name": "이미지_0505",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "IMPRESSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2024-05-05T11:36:50+0900",
      "end_time": "2024-05-09T00:00:00+0900",
      "created_time": "2024-05-05T11:36:50+0900",
      "updated_time": "2024-05-07T21:53:07+0900"
    },
    {
      "id": "120211146323150034",
      "account_id": "1462607070849777",
      "campaign_id": "120211076947320034",
      "name": "소재_0504",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "REACH",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2024-05-04T12:30:00+0900",
      "end_time": "2024-05-09T00:00:00+0900",
      "created_time": "2024-05-04T12:15:38+0900",
      "updated_time": "2024-05-08T20:50:15+0900"
    },
    {
      "id": "120211105910220034",
      "account_id": "1462607070849777",
      "campaign_id": "120211076947320034",
      "name": "영상_0503",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "REACH",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2024-05-03T11:00:00+0900",
      "end_time": "2024-05-09T00:00:00+0900",
      "created_time": "2024-05-03T10:54:55+0900",
      "updated_time": "2024-05-08T20:50:17+0900"
    },
    {
      "id": "120211076947460034",
      "account_id": "1462607070849777",
      "campaign_id": "120211076947320034",
      "name": "이미지_0502",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "REACH",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2024-05-02T18:00:00+0900",
      "end_time": "2024-05-07T00:00:00+0900",
      "created_time": "2024-05-02T17:25:53+0900",
      "updated_time": "2024-05-05T11:47:10+0900"
    },
    {
      "id": "120211012372360034",
      "account_id": "1462607070849777",
      "campaign_id": "23859263294750033",
      "name": "제로소다 리조트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        },
        {
          "event_type": "ENGAGED_VIDEO_VIEW",
          "window_days": 1
        }
      ],
      "start_time": "2024-04-30T20:27:34+0900",
      "end_time": "2024-05-02T00:00:00+0900",
      "created_time": "2024-04-30T20:27:34+0900",
      "updated_time": "2024-05-02T17:18:31+0900"
    },
    {
      "id": "120210866951500034",
      "account_id": "1462607070849777",
      "campaign_id": "120206941563270034",
      "name": "240426_이벤트홍보_신상홍보_애사비소다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "200000",
      "budget_remaining": "200000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2024-04-26T19:00:00+0900",
      "end_time": "2024-05-03T00:00:00+0900",
      "created_time": "2024-04-26T18:44:15+0900",
      "updated_time": "2024-04-29T10:22:56+0900"
    },
    {
      "id": "120208286278150034",
      "account_id": "1462607070849777",
      "campaign_id": "120206941563270034",
      "name": "240305_이벤트홍보_게시물참여유도(20대/대학생)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "33333",
      "lifetime_budget": "0",
      "budget_remaining": "33333",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2024-03-05T12:10:40+0900",
      "end_time": "2024-03-10T23:59:55+0900",
      "created_time": "2024-03-05T12:10:40+0900",
      "updated_time": "2024-04-26T18:44:37+0900"
    },
    {
      "id": "120206941563260034",
      "account_id": "1462607070849777",
      "campaign_id": "120206941563270034",
      "name": "240207_이벤트홍보_게시물참여유도",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2024-02-07T16:20:54+0900",
      "end_time": "2024-02-11T23:59:00+0900",
      "created_time": "2024-02-07T16:20:54+0900",
      "updated_time": "2024-03-05T13:52:19+0900"
    },
    {
      "id": "120201352247860034",
      "account_id": "1462607070849777",
      "campaign_id": "120200556429820034",
      "name": "클룹_제로소다 파인애플_인지 23.10.24",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-10-26T09:45:11+0900",
      "end_time": "2023-10-30T18:45:11+0900",
      "created_time": "2023-10-26T09:35:45+0900",
      "updated_time": "2024-05-10T09:51:53+0900"
    },
    {
      "id": "120200846642920034",
      "account_id": "1462607070849777",
      "campaign_id": "120200838307080034",
      "name": "01.클룹_신규/데모_남자_25-34_기구매자/방문자제외(90)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2023-10-16T16:27:34+0900",
      "created_time": "2023-10-16T16:27:34+0900",
      "updated_time": "2024-04-29T10:22:56+0900"
    },
    {
      "id": "120200846642910034",
      "account_id": "1462607070849777",
      "campaign_id": "120200838307080034",
      "name": "01.클룹_신규/데모_남자_18-24_기구매자/방문자제외(90)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2023-10-16T16:27:34+0900",
      "created_time": "2023-10-16T16:27:34+0900",
      "updated_time": "2024-04-29T10:22:56+0900"
    },
    {
      "id": "120200846592360034",
      "account_id": "1462607070849777",
      "campaign_id": "120200838307080034",
      "name": "01.클룹_신규/데모_여자_25-34_기구매자/방문자제외(90)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2023-10-16T16:26:57+0900",
      "created_time": "2023-10-16T16:26:57+0900",
      "updated_time": "2024-04-29T10:22:56+0900"
    },
    {
      "id": "120200838308720034",
      "account_id": "1462607070849777",
      "campaign_id": "120200838307080034",
      "name": "01.클룹_신규/데모_여자_18-24_기구매자/방문자제외(90)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2023-10-16T16:25:03+0900",
      "created_time": "2023-10-16T16:25:03+0900",
      "updated_time": "2024-04-29T10:22:53+0900"
    },
    {
      "id": "120200556429880034",
      "account_id": "1462607070849777",
      "campaign_id": "120200556429820034",
      "name": "[브랜드본부]_231010_인게이지먼트/도달 목표",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-10-10T17:29:27+0900",
      "end_time": "2023-11-15T23:59:27+0900",
      "created_time": "2023-10-10T17:25:49+0900",
      "updated_time": "2024-05-10T09:51:54+0900"
    },
    {
      "id": "23859978384680033",
      "account_id": "1462607070849777",
      "campaign_id": "23859756903430033",
      "name": "01_리타겟팅_ 60일 이내 방문자 / 30일 이내 구매자 제외_img_",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "30000",
      "lifetime_budget": "0",
      "budget_remaining": "30000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2023-09-21T21:02:18+0900",
      "created_time": "2023-09-21T21:02:18+0900",
      "updated_time": "2024-04-29T10:22:56+0900"
    },
    {
      "id": "23859973469640033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_랜딩이탈_230330_img_",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "120000",
      "lifetime_budget": "0",
      "budget_remaining": "120000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-09-21T20:41:54+0900",
      "created_time": "2023-09-21T20:41:54+0900",
      "updated_time": "2023-09-21T21:01:06+0900"
    },
    {
      "id": "23859756906470033",
      "account_id": "1462607070849777",
      "campaign_id": "23859756903430033",
      "name": "01_리타겟팅_ 60일 이내 방문자 / 30일 이내 구매자 제외_mov_",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "114231",
      "lifetime_budget": "0",
      "budget_remaining": "114231",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2023-09-21T10:01:24+0900",
      "created_time": "2023-09-21T10:01:24+0900",
      "updated_time": "2023-10-03T15:13:56+0900"
    },
    {
      "id": "23859755454370033",
      "account_id": "1462607070849777",
      "campaign_id": "23859755454380033",
      "name": "[ASC] 클룹_신규모객 (구매자/방문자 제외) 광고 세트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2023-09-21T09:52:14+0900",
      "created_time": "2023-09-21T09:52:14+0900",
      "updated_time": "2023-09-21T21:01:07+0900"
    },
    {
      "id": "23859263295810033",
      "account_id": "1462607070849777",
      "campaign_id": "23859263294750033",
      "name": "[클룹/이벤트] 3일간 6캔만원_신규모객",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "COST_CAP",
      "bid_amount": 6000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2023-09-12T20:30:45+0900",
      "end_time": "2023-09-15T17:00:00+0900",
      "created_time": "2023-09-12T20:11:04+0900",
      "updated_time": "2023-09-21T21:01:07+0900"
    },
    {
      "id": "23858813323050033",
      "account_id": "1462607070849777",
      "campaign_id": "23855458541230033",
      "name": "FB_브랜딩_CLZS_온드도달_이벤트_230905",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "120000",
      "budget_remaining": "120000",
      "optimization_goal": "AD_RECALL_LIFT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-09-05T17:16:44+0900",
      "end_time": "2023-09-08T18:00:45+0900",
      "created_time": "2023-09-05T17:16:44+0900",
      "updated_time": "2023-09-12T11:57:51+0900"
    },
    {
      "id": "23857996470300033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230608",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "150000",
      "budget_remaining": "150000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-08-08T17:57:11+0900",
      "end_time": "2023-08-10T23:28:34+0900",
      "created_time": "2023-08-08T17:57:11+0900",
      "updated_time": "2023-08-08T17:57:11+0900"
    },
    {
      "id": "23857713464410033",
      "account_id": "1462607070849777",
      "campaign_id": "23855458541230033",
      "name": "FB_브랜딩_CLZS_온드도달_이벤트_230728",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "120000",
      "budget_remaining": "120000",
      "optimization_goal": "AD_RECALL_LIFT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-07-28T13:35:20+0900",
      "end_time": "2023-07-29T20:00:53+0900",
      "created_time": "2023-07-28T13:35:20+0900",
      "updated_time": "2023-07-28T13:35:41+0900"
    },
    {
      "id": "23857369109870033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230714",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "90000",
      "budget_remaining": "53",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-07-14T19:34:44+0900",
      "end_time": "2023-07-17T00:00:52+0900",
      "created_time": "2023-07-14T19:34:44+0900",
      "updated_time": "2023-09-21T21:01:07+0900"
    },
    {
      "id": "23857184106130033",
      "account_id": "1462607070849777",
      "campaign_id": "23855458541230033",
      "name": "FB_브랜딩_CLZS_온드도달_이벤트_230609 - 사본",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "90000",
      "budget_remaining": "0",
      "optimization_goal": "AD_RECALL_LIFT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-07-11T17:45:01+0900",
      "end_time": "2023-07-13T20:00:51+0900",
      "created_time": "2023-07-11T17:45:01+0900",
      "updated_time": "2023-09-21T21:01:07+0900"
    },
    {
      "id": "23857104025430033",
      "account_id": "1462607070849777",
      "campaign_id": "23855309438750033",
      "name": "FB_CLZS_브랜딩_1+1_230710",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "LANDING_PAGE_VIEWS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-07-10T16:48:26+0900",
      "created_time": "2023-07-10T16:48:26+0900",
      "updated_time": "2023-09-21T21:01:07+0900"
    },
    {
      "id": "23856622770460033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230602 - 사본",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "30000",
      "lifetime_budget": "0",
      "budget_remaining": "30000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-07-03T18:21:45+0900",
      "end_time": "2023-07-07T23:59:40+0900",
      "created_time": "2023-07-03T18:21:45+0900",
      "updated_time": "2023-07-14T19:35:29+0900"
    },
    {
      "id": "23856357268470033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLSW_BTS_여성_230630",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "30000",
      "lifetime_budget": "0",
      "budget_remaining": "30000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-30T13:01:29+0900",
      "created_time": "2023-06-30T13:01:29+0900",
      "updated_time": "2023-07-07T17:05:31+0900"
    },
    {
      "id": "23856107594560033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_CLZS_test_4050_230626",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "25000",
      "lifetime_budget": "0",
      "budget_remaining": "25000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-26T15:21:36+0900",
      "created_time": "2023-06-26T15:21:36+0900",
      "updated_time": "2023-07-03T21:09:40+0900"
    },
    {
      "id": "23856008756690033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_대용량_여성_230623",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-23T12:10:07+0900",
      "created_time": "2023-06-23T12:10:07+0900",
      "updated_time": "2023-06-30T23:54:57+0900"
    },
    {
      "id": "23856008479500033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_대용량_남성_230623",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-23T12:01:53+0900",
      "created_time": "2023-06-23T12:01:53+0900",
      "updated_time": "2023-06-30T23:54:59+0900"
    },
    {
      "id": "23855931830570033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_비수도권_230622",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-22T09:00:22+0900",
      "end_time": "2023-06-26T23:00:00+0900",
      "created_time": "2023-06-22T00:35:24+0900",
      "updated_time": "2023-06-26T19:04:09+0900"
    },
    {
      "id": "23855827492560033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_리드_여성_230620",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-20T16:23:01+0900",
      "created_time": "2023-06-20T16:23:01+0900",
      "updated_time": "2023-06-25T09:37:19+0900"
    },
    {
      "id": "23855827266530033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_리드_남성_230620",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-20T16:21:54+0900",
      "created_time": "2023-06-20T16:21:54+0900",
      "updated_time": "2023-06-25T09:37:17+0900"
    },
    {
      "id": "23855754774300033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_퍼스트파티_230619",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "30000",
      "lifetime_budget": "0",
      "budget_remaining": "30000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-19T16:08:56+0900",
      "created_time": "2023-06-19T16:08:56+0900",
      "updated_time": "2023-09-12T18:52:43+0900"
    },
    {
      "id": "23855534068740033",
      "account_id": "1462607070849777",
      "campaign_id": "23855423421250033",
      "name": "FB_전환_CLZS_TPO_점심_230613",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "800000",
      "budget_remaining": "252241",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-13T08:59:59+0900",
      "end_time": "2023-06-18T08:56:14+0900",
      "created_time": "2023-06-13T08:59:58+0900",
      "updated_time": "2023-09-12T11:57:37+0900"
    },
    {
      "id": "23855458541620033",
      "account_id": "1462607070849777",
      "campaign_id": "23855458541230033",
      "name": "FB_브랜딩_CLZS_온드도달_이벤트_230609",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "300000",
      "budget_remaining": "0",
      "optimization_goal": "AD_RECALL_LIFT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-09T17:46:46+0900",
      "end_time": "2023-06-14T17:42:08+0900",
      "created_time": "2023-06-09T17:46:46+0900",
      "updated_time": "2023-07-11T17:40:21+0900"
    },
    {
      "id": "23855423421410033",
      "account_id": "1462607070849777",
      "campaign_id": "23855423421250033",
      "name": "FB_전환_CLZS_TPO_1+1_230607",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "800000",
      "budget_remaining": "286068",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-07T17:01:22+0900",
      "end_time": "2023-06-12T16:58:30+0900",
      "created_time": "2023-06-07T17:01:22+0900",
      "updated_time": "2023-06-13T15:11:50+0900"
    },
    {
      "id": "23855316580880033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230602",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-02T18:59:50+0900",
      "end_time": "2023-06-05T22:00:46+0900",
      "created_time": "2023-06-02T18:59:50+0900",
      "updated_time": "2023-06-02T18:59:50+0900"
    },
    {
      "id": "23855309439560033",
      "account_id": "1462607070849777",
      "campaign_id": "23855309438750033",
      "name": "FB_CLZS_브랜딩_1+1_230602",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "LANDING_PAGE_VIEWS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-02T14:13:39+0900",
      "created_time": "2023-06-02T14:13:38+0900",
      "updated_time": "2023-07-10T16:46:54+0900"
    },
    {
      "id": "23855291080790033",
      "account_id": "1462607070849777",
      "campaign_id": "23854108846340033",
      "name": "나이스웨더 캠페인 (임시)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-01T19:13:33+0900",
      "created_time": "2023-06-01T19:13:33+0900",
      "updated_time": "2023-06-01T19:13:44+0900"
    },
    {
      "id": "23855290056390033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_abo_나이스웨더_230602",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "400000",
      "lifetime_budget": "0",
      "budget_remaining": "400000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-02T10:00:05+0900",
      "created_time": "2023-06-01T18:31:59+0900",
      "updated_time": "2023-06-21T23:03:19+0900"
    },
    {
      "id": "23855273744540033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_결제시작_CLZS_230601",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-01T10:51:36+0900",
      "created_time": "2023-06-01T10:51:36+0900",
      "updated_time": "2023-06-22T19:16:31+0900"
    },
    {
      "id": "23855255470360033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_표현_50%_230601",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-01T10:00:08+0900",
      "created_time": "2023-05-31T18:13:11+0900",
      "updated_time": "2023-06-03T15:48:48+0900"
    },
    {
      "id": "23855255447370033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_표현_하나사면_230601",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-01T10:00:08+0900",
      "created_time": "2023-05-31T18:11:44+0900",
      "updated_time": "2023-06-03T15:48:47+0900"
    },
    {
      "id": "23855255400350033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_표현_6+6+6+6_230601",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-01T10:00:08+0900",
      "created_time": "2023-05-31T18:09:22+0900",
      "updated_time": "2023-06-03T15:48:43+0900"
    },
    {
      "id": "23855255338760033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_표현_12+12_230601",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-01T10:00:08+0900",
      "created_time": "2023-05-31T18:06:35+0900",
      "updated_time": "2023-06-05T18:16:52+0900"
    },
    {
      "id": "23855255280910033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_표현_1+1_230601",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-01T10:00:36+0900",
      "created_time": "2023-05-31T18:05:17+0900",
      "updated_time": "2023-06-03T15:48:41+0900"
    },
    {
      "id": "23855251252950033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_abo_1+1_230531",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "80000",
      "lifetime_budget": "0",
      "budget_remaining": "80000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-06-01T10:00:57+0900",
      "created_time": "2023-05-31T14:53:14+0900",
      "updated_time": "2023-09-21T21:01:10+0900"
    },
    {
      "id": "23855154328480033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230523 - 사본",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-28T03:02:04+0900",
      "end_time": "2023-05-29T23:59:28+0900",
      "created_time": "2023-05-28T03:02:04+0900",
      "updated_time": "2023-06-02T18:42:18+0900"
    },
    {
      "id": "23855054548760033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_가격테스트_24캔_230524",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-24T20:43:48+0900",
      "created_time": "2023-05-24T20:43:48+0900",
      "updated_time": "2023-05-28T11:21:41+0900"
    },
    {
      "id": "23855054415070033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_AB_가격테스트_1캔_230524",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-24T20:36:45+0900",
      "created_time": "2023-05-24T20:36:45+0900",
      "updated_time": "2023-05-28T11:21:40+0900"
    },
    {
      "id": "23855000845060033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230523",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-23T10:07:43+0900",
      "end_time": "2023-05-25T18:00:08+0900",
      "created_time": "2023-05-23T10:07:43+0900",
      "updated_time": "2023-06-02T18:42:17+0900"
    },
    {
      "id": "23854946364560033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_abo_신규2_230520",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-21T01:27:04+0900",
      "created_time": "2023-05-21T01:27:04+0900",
      "updated_time": "2023-05-30T11:24:10+0900"
    },
    {
      "id": "23854936179120033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_abo_신규_230520",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-20T12:54:52+0900",
      "created_time": "2023-05-20T12:54:52+0900",
      "updated_time": "2023-06-05T11:10:13+0900"
    },
    {
      "id": "23854866164540033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230517",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-17T18:26:42+0900",
      "end_time": "2023-05-20T15:27:07+0900",
      "created_time": "2023-05-17T18:26:42+0900",
      "updated_time": "2023-05-23T10:06:40+0900"
    },
    {
      "id": "23854857014340033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_베덴패션_230517",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-17T10:44:43+0900",
      "created_time": "2023-05-17T10:44:43+0900",
      "updated_time": "2023-05-21T08:49:28+0900"
    },
    {
      "id": "23854856949190033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_베덴데모_230517",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "500000",
      "lifetime_budget": "0",
      "budget_remaining": "500000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-17T10:29:35+0900",
      "created_time": "2023-05-17T10:29:35+0900",
      "updated_time": "2023-06-01T11:23:55+0900"
    },
    {
      "id": "23854720356770033",
      "account_id": "1462607070849777",
      "campaign_id": "23854029525770033",
      "name": "FB_전환_CLZS_신규고객_남성_CBO_230510",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 300000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-10T17:38:25+0900",
      "created_time": "2023-05-10T17:38:25+0900",
      "updated_time": "2023-05-11T08:56:11+0900"
    },
    {
      "id": "23854641290660033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230505",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-05T23:06:18+0900",
      "end_time": "2023-05-08T18:07:41+0900",
      "created_time": "2023-05-05T23:06:18+0900",
      "updated_time": "2023-05-17T18:25:49+0900"
    },
    {
      "id": "23854618459950033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_가정의달_230504",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-04T17:30:47+0900",
      "created_time": "2023-05-04T17:30:47+0900",
      "updated_time": "2023-05-07T19:30:27+0900"
    },
    {
      "id": "23854602164840033",
      "account_id": "1462607070849777",
      "campaign_id": "23854029525770033",
      "name": "FB_전환_CLZS_릴스_CBO_230503",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 300000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-05-03T18:34:53+0900",
      "created_time": "2023-05-03T18:34:53+0900",
      "updated_time": "2023-05-21T01:23:09+0900"
    },
    {
      "id": "23854524853970033",
      "account_id": "1462607070849777",
      "campaign_id": "23854029525770033",
      "name": "FB_전환_CLZS_신규고객(남성)_CBO_230428",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 300000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-28T13:20:07+0900",
      "created_time": "2023-04-28T13:20:07+0900",
      "updated_time": "2023-04-29T11:37:48+0900"
    },
    {
      "id": "23854510749550033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230427",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-27T16:57:39+0900",
      "end_time": "2023-04-30T23:00:00+0900",
      "created_time": "2023-04-27T16:57:39+0900",
      "updated_time": "2023-05-05T23:05:16+0900"
    },
    {
      "id": "23854488850130033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_부모_230426",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-26T12:09:47+0900",
      "created_time": "2023-04-26T12:09:47+0900",
      "updated_time": "2023-06-30T12:20:50+0900"
    },
    {
      "id": "23854476884730033",
      "account_id": "1462607070849777",
      "campaign_id": "23854029525770033",
      "name": "FB_전환_CLZS_신규고객_CBO_230425",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 300000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-25T17:03:11+0900",
      "created_time": "2023-04-25T17:03:11+0900",
      "updated_time": "2023-09-12T11:57:37+0900"
    },
    {
      "id": "23854461516470033",
      "account_id": "1462607070849777",
      "campaign_id": "23854461516370033",
      "name": "FB_결제시작_CLZS_CBO_230424",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-24T17:35:15+0900",
      "created_time": "2023-04-24T17:35:15+0900",
      "updated_time": "2023-09-12T11:57:37+0900"
    },
    {
      "id": "23854402668860033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230420",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-20T17:15:10+0900",
      "created_time": "2023-04-20T17:15:10+0900",
      "updated_time": "2023-04-29T12:01:52+0900"
    },
    {
      "id": "23854401376560033",
      "account_id": "1462607070849777",
      "campaign_id": "23854401376410033",
      "name": "FB_전환_CLZS_신규시크릿_CBO_230420",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 300000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-20T16:29:10+0900",
      "created_time": "2023-04-20T16:29:10+0900",
      "updated_time": "2023-09-12T11:57:41+0900"
    },
    {
      "id": "23854395427250033",
      "account_id": "1462607070849777",
      "campaign_id": "23854029525770033",
      "name": "FB_전환_CLZS_신규고객_CBO_230420",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 300000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-20T10:15:30+0900",
      "created_time": "2023-04-20T10:15:30+0900",
      "updated_time": "2023-04-20T15:10:32+0900"
    },
    {
      "id": "23854308194570033",
      "account_id": "1462607070849777",
      "campaign_id": "23854308194580033",
      "name": "[클룹] 전환_ASC 미소진 소재 캠페인 광고 세트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-15T00:44:16+0900",
      "created_time": "2023-04-15T00:44:16+0900",
      "updated_time": "2023-09-21T21:01:08+0900"
    },
    {
      "id": "23854268859740033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_가족얼라인_230413",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "350000",
      "lifetime_budget": "0",
      "budget_remaining": "350000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-12T18:15:01+0900",
      "created_time": "2023-04-12T18:15:01+0900",
      "updated_time": "2023-04-25T10:50:56+0900"
    },
    {
      "id": "23854250765160033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_식단타겟_230411",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-11T17:37:49+0900",
      "created_time": "2023-04-11T17:37:49+0900",
      "updated_time": "2023-04-13T11:30:23+0900"
    },
    {
      "id": "23854250152070033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_장바구니소스_230315",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "180000",
      "lifetime_budget": "0",
      "budget_remaining": "180000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-11T17:48:26+0900",
      "created_time": "2023-04-11T17:48:26+0900",
      "updated_time": "2023-04-11T17:48:26+0900"
    },
    {
      "id": "23854169117580033",
      "account_id": "1462607070849777",
      "campaign_id": "23854029525770033",
      "name": "FB_전환_CLZS_신규고객_CBO_230406_테스트 찌남 전용 환경_인스타릴스 단독 노출",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 10000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-06T10:48:23+0900",
      "created_time": "2023-04-06T10:48:23+0900",
      "updated_time": "2023-04-11T16:13:59+0900"
    },
    {
      "id": "23854151298560033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_쟁일얼라인_230405",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-05T11:44:08+0900",
      "created_time": "2023-04-05T11:44:08+0900",
      "updated_time": "2023-04-07T10:07:30+0900"
    },
    {
      "id": "23854151135490033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_부모얼라인_230405",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-05T11:31:54+0900",
      "created_time": "2023-04-05T11:31:54+0900",
      "updated_time": "2023-04-07T10:00:35+0900"
    },
    {
      "id": "23854110959920033",
      "account_id": "1462607070849777",
      "campaign_id": "23854029525770033",
      "name": "FB_전환_CLZS_부모타겟(여성)_230424",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 300000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-03T18:14:53+0900",
      "created_time": "2023-04-03T18:14:53+0900",
      "updated_time": "2023-04-26T11:33:02+0900"
    },
    {
      "id": "23854108846860033",
      "account_id": "1462607070849777",
      "campaign_id": "23854108846340033",
      "name": "CBO 캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "20000",
      "lifetime_budget": "0",
      "budget_remaining": "20000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-03T16:01:40+0900",
      "created_time": "2023-04-03T16:01:40+0900",
      "updated_time": "2023-05-22T11:27:51+0900"
    },
    {
      "id": "23854105885510033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_인스턴트_맛미니상페_230403",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-04-03T11:49:52+0900",
      "created_time": "2023-04-03T11:49:52+0900",
      "updated_time": "2023-04-04T22:18:25+0900"
    },
    {
      "id": "23854045830010033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_랜딩이탈_230330_mov_",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "120000",
      "lifetime_budget": "0",
      "budget_remaining": "120000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-30T18:20:17+0900",
      "created_time": "2023-03-30T18:20:17+0900",
      "updated_time": "2023-09-21T21:01:07+0900"
    },
    {
      "id": "23854044221860033",
      "account_id": "1462607070849777",
      "campaign_id": "23854029525770033",
      "name": "FB_전환_CLZS_LAL200%_230330",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 10000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-30T17:05:09+0900",
      "created_time": "2023-03-30T17:05:09+0900",
      "updated_time": "2023-04-11T16:13:58+0900"
    },
    {
      "id": "23854029525980033",
      "account_id": "1462607070849777",
      "campaign_id": "23854029525770033",
      "name": "FB_전환_CLZS_신규고객_CBO_230329",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_amount": 300000,
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-29T18:23:00+0900",
      "created_time": "2023-03-29T18:23:00+0900",
      "updated_time": "2023-05-03T18:39:06+0900"
    },
    {
      "id": "23854023965130033",
      "account_id": "1462607070849777",
      "campaign_id": "23854023964970033",
      "name": "FB_전환_CLZS_신규고객_ROAS_230329",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "VALUE",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        }
      ],
      "start_time": "2023-03-29T11:34:27+0900",
      "created_time": "2023-03-29T11:34:27+0900",
      "updated_time": "2023-09-12T11:57:37+0900"
    },
    {
      "id": "23853998988630033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_디벨롭&강아지_230327",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "350000",
      "lifetime_budget": "0",
      "budget_remaining": "350000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-27T18:26:32+0900",
      "created_time": "2023-03-27T18:26:32+0900",
      "updated_time": "2023-03-28T17:02:37+0900"
    },
    {
      "id": "23853998848400033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_32%소구추가_230328",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-27T18:05:49+0900",
      "created_time": "2023-03-27T18:05:49+0900",
      "updated_time": "2023-03-30T16:56:19+0900"
    },
    {
      "id": "23853991249360033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_신규노출고객_230327 - 사본",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-27T01:48:05+0900",
      "created_time": "2023-03-27T01:48:05+0900",
      "updated_time": "2023-04-01T22:47:09+0900"
    },
    {
      "id": "23853966183500033",
      "account_id": "1462607070849777",
      "campaign_id": "23853966183490033",
      "name": "FB_전환_CLZS_ASC_230324",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-24T18:22:54+0900",
      "created_time": "2023-03-24T18:22:54+0900",
      "updated_time": "2023-09-12T11:57:33+0900"
    },
    {
      "id": "23853949508090033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_32%추가_230323",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "180000",
      "lifetime_budget": "0",
      "budget_remaining": "180000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-23T17:29:55+0900",
      "created_time": "2023-03-23T17:29:55+0900",
      "updated_time": "2023-03-29T01:41:42+0900"
    },
    {
      "id": "23853948846300033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_할인율voc_230323",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "180000",
      "lifetime_budget": "0",
      "budget_remaining": "180000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-23T16:16:18+0900",
      "created_time": "2023-03-23T16:16:18+0900",
      "updated_time": "2023-03-27T09:30:49+0900"
    },
    {
      "id": "23853933008470033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_한우소스_230322",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-22T18:42:11+0900",
      "created_time": "2023-03-22T18:42:11+0900",
      "updated_time": "2023-03-23T17:25:04+0900"
    },
    {
      "id": "23853918434400033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_장바구니3_230321",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-21T18:25:23+0900",
      "created_time": "2023-03-21T18:25:23+0900",
      "updated_time": "2023-03-23T14:33:49+0900"
    },
    {
      "id": "23853913905630033",
      "account_id": "1462607070849777",
      "campaign_id": "23853913905470033",
      "name": "Instagram Post",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "VISIT_INSTAGRAM_PROFILE",
      "billing_event": "IMPRESSIONS",
      "start_time": "2023-03-21T11:15:58+0900",
      "end_time": "2023-03-25T11:15:58+0900",
      "created_time": "2023-03-21T11:15:28+0900",
      "updated_time": "2023-09-12T11:57:33+0900"
    },
    {
      "id": "23853905132690033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_장바구니개선_230320",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "480000",
      "lifetime_budget": "0",
      "budget_remaining": "480000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-20T19:21:29+0900",
      "created_time": "2023-03-20T19:21:29+0900",
      "updated_time": "2023-03-30T09:59:15+0900"
    },
    {
      "id": "23853899710670033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_내부촬영신규소스_230320",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-20T11:01:41+0900",
      "created_time": "2023-03-20T11:01:41+0900",
      "updated_time": "2023-03-23T11:39:46+0900"
    },
    {
      "id": "23853855817990033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_ROAS200%유사_230316",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-17T00:00:09+0900",
      "created_time": "2023-03-16T17:04:41+0900",
      "updated_time": "2023-03-29T08:54:14+0900"
    },
    {
      "id": "23853846904140033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_릴스노출_230316",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-16T00:20:12+0900",
      "created_time": "2023-03-16T00:20:12+0900",
      "updated_time": "2023-03-22T10:04:34+0900"
    },
    {
      "id": "23853843972800033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_장바구니소스_230315",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "180000",
      "lifetime_budget": "0",
      "budget_remaining": "180000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-15T19:18:37+0900",
      "created_time": "2023-03-15T19:18:37+0900",
      "updated_time": "2023-04-11T17:45:38+0900"
    },
    {
      "id": "23853842299590033",
      "account_id": "1462607070849777",
      "campaign_id": "23853842299400033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_1주차_230315~230320",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "1000000",
      "budget_remaining": "46711",
      "optimization_goal": "REACH",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-15T18:09:36+0900",
      "end_time": "2023-03-20T23:59:42+0900",
      "created_time": "2023-03-15T18:09:36+0900",
      "updated_time": "2023-09-12T11:57:33+0900"
    },
    {
      "id": "23853824818000033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_\b파워페이지_230314",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-14T10:32:36+0900",
      "created_time": "2023-03-14T10:32:36+0900",
      "updated_time": "2023-03-16T15:28:08+0900"
    },
    {
      "id": "23853816200860033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_컨셉사진후기_230313",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-13T17:37:39+0900",
      "created_time": "2023-03-13T17:37:38+0900",
      "updated_time": "2023-03-19T18:18:08+0900"
    },
    {
      "id": "23853812937870033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_청량음료타겟_230308",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-13T12:01:30+0900",
      "created_time": "2023-03-13T12:01:30+0900",
      "updated_time": "2023-03-15T23:30:09+0900"
    },
    {
      "id": "23853805918300033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_신규노출2차_230312",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "130000",
      "lifetime_budget": "0",
      "budget_remaining": "130000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-12T15:06:49+0900",
      "created_time": "2023-03-12T15:06:49+0900",
      "updated_time": "2023-03-14T18:22:02+0900"
    },
    {
      "id": "23853794770350033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_유사타겟_먹방_230310",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-11T11:15:47+0900",
      "created_time": "2023-03-11T11:15:47+0900",
      "updated_time": "2023-03-14T15:15:43+0900"
    },
    {
      "id": "23853794723340033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_에잇템구매_230311",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "120000",
      "lifetime_budget": "0",
      "budget_remaining": "120000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-11T11:06:10+0900",
      "created_time": "2023-03-11T11:06:10+0900",
      "updated_time": "2023-03-14T15:20:50+0900"
    },
    {
      "id": "23853783913560033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_관리_230310",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-10T12:45:25+0900",
      "created_time": "2023-03-10T12:45:25+0900",
      "updated_time": "2023-03-15T10:21:53+0900"
    },
    {
      "id": "23853783445960033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_먹방_230310",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "120000",
      "lifetime_budget": "0",
      "budget_remaining": "120000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-10T11:44:47+0900",
      "created_time": "2023-03-10T11:44:47+0900",
      "updated_time": "2023-03-14T15:13:31+0900"
    },
    {
      "id": "23853774662130033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_소식좌인플_230309",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "180000",
      "lifetime_budget": "0",
      "budget_remaining": "180000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-09T18:44:33+0900",
      "created_time": "2023-03-09T18:44:32+0900",
      "updated_time": "2023-03-13T00:40:28+0900"
    },
    {
      "id": "23853774503350033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_어그로1천원대_230309",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-09T18:15:20+0900",
      "created_time": "2023-03-09T18:15:20+0900",
      "updated_time": "2023-03-12T12:04:52+0900"
    },
    {
      "id": "23853761996860033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_어그로_230308_여성타겟재러닝",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-08T18:07:55+0900",
      "created_time": "2023-03-08T18:07:55+0900",
      "updated_time": "2023-03-29T08:55:00+0900"
    },
    {
      "id": "23853761619290033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_마감소구영상_230308",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "350000",
      "lifetime_budget": "0",
      "budget_remaining": "350000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-08T17:56:06+0900",
      "created_time": "2023-03-08T17:56:06+0900",
      "updated_time": "2023-03-10T10:26:16+0900"
    },
    {
      "id": "23853760928620033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_마감소구이미지_230308",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-08T15:50:24+0900",
      "created_time": "2023-03-08T15:50:24+0900",
      "updated_time": "2023-03-10T12:57:43+0900"
    },
    {
      "id": "23853760726170033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_신규노출고객_230308",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-08T15:20:20+0900",
      "created_time": "2023-03-08T15:20:20+0900",
      "updated_time": "2023-03-27T00:10:55+0900"
    },
    {
      "id": "23853759387190033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_외주배송영상_230308",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-08T12:37:09+0900",
      "created_time": "2023-03-08T12:37:09+0900",
      "updated_time": "2023-03-10T10:05:49+0900"
    },
    {
      "id": "23853754622940033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_음식칼로리_230223",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-08T01:55:24+0900",
      "created_time": "2023-03-08T01:55:24+0900",
      "updated_time": "2023-03-09T02:00:23+0900"
    },
    {
      "id": "23853737100300033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_재구매_230306",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "60000",
      "lifetime_budget": "0",
      "budget_remaining": "60000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-06T18:25:42+0900",
      "created_time": "2023-03-06T18:25:42+0900",
      "updated_time": "2023-04-13T11:30:45+0900"
    },
    {
      "id": "23853736196360033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_웅이영상추가_230306",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-06T16:38:15+0900",
      "created_time": "2023-03-06T16:38:15+0900",
      "updated_time": "2023-03-08T23:06:19+0900"
    },
    {
      "id": "23853734678890033",
      "account_id": "1462607070849777",
      "campaign_id": "23853636623040033",
      "name": "FB_전환_CLZS_CBO_깜짝딜유사_230306",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-06T13:34:36+0900",
      "created_time": "2023-03-06T13:34:36+0900",
      "updated_time": "2023-03-16T00:16:21+0900"
    },
    {
      "id": "23853718335240033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_추가세트2_230304",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "540000",
      "lifetime_budget": "0",
      "budget_remaining": "540000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-04T16:36:06+0900",
      "created_time": "2023-03-04T16:36:06+0900",
      "updated_time": "2023-03-07T16:05:20+0900"
    },
    {
      "id": "23853718268650033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_추가세트_230304",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "650000",
      "lifetime_budget": "0",
      "budget_remaining": "650000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-04T16:27:34+0900",
      "created_time": "2023-03-04T16:27:34+0900",
      "updated_time": "2023-03-07T15:55:31+0900"
    },
    {
      "id": "23853705910100033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_웅이 이미지_230303",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "358333",
      "lifetime_budget": "0",
      "budget_remaining": "358333",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-03T15:08:34+0900",
      "created_time": "2023-03-03T15:08:34+0900",
      "updated_time": "2023-03-08T11:14:32+0900"
    },
    {
      "id": "23853705370900033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_웅이영상_230303",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-03-03T14:15:47+0900",
      "created_time": "2023-03-03T14:15:47+0900",
      "updated_time": "2023-03-04T13:31:15+0900"
    },
    {
      "id": "23853666405100033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230228",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "300000",
      "budget_remaining": "18",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-28T19:44:51+0900",
      "end_time": "2023-03-02T18:32:59+0900",
      "created_time": "2023-02-28T19:44:51+0900",
      "updated_time": "2023-04-20T17:13:49+0900"
    },
    {
      "id": "23853658859780033",
      "account_id": "1462607070849777",
      "campaign_id": "23853636623040033",
      "name": "FB_전환_CLZS_CBO_메인_230228",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-28T02:35:59+0900",
      "created_time": "2023-02-28T02:35:59+0900",
      "updated_time": "2023-03-16T00:16:21+0900"
    },
    {
      "id": "23853636623100033",
      "account_id": "1462607070849777",
      "campaign_id": "23853636623040033",
      "name": "FB_전환_CLZS_CBO_테스트_230226",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-26T01:14:50+0900",
      "created_time": "2023-02-26T01:14:50+0900",
      "updated_time": "2023-03-04T16:41:43+0900"
    },
    {
      "id": "23853622366900033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230224",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "300000",
      "budget_remaining": "119",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-24T18:52:22+0900",
      "end_time": "2023-02-26T18:00:59+0900",
      "created_time": "2023-02-24T18:52:22+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23853620737770033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_랜딩이탈_탄산_230224",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-24T16:35:25+0900",
      "created_time": "2023-02-24T16:35:25+0900",
      "updated_time": "2023-03-02T09:29:05+0900"
    },
    {
      "id": "23853609990710033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_결제이탈_230216",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-23T19:36:53+0900",
      "created_time": "2023-02-23T19:36:53+0900",
      "updated_time": "2023-06-01T10:19:14+0900"
    },
    {
      "id": "23853608463990033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_기사형_230223",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "350000",
      "lifetime_budget": "0",
      "budget_remaining": "350000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-23T16:42:57+0900",
      "created_time": "2023-02-23T16:42:57+0900",
      "updated_time": "2023-03-30T21:01:24+0900"
    },
    {
      "id": "23853608396580033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_기존영상_230223",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-23T16:31:56+0900",
      "created_time": "2023-02-23T16:31:56+0900",
      "updated_time": "2023-02-28T18:35:05+0900"
    },
    {
      "id": "23853608202710033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_영상더빙_230223",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-23T16:07:39+0900",
      "created_time": "2023-02-23T16:07:39+0900",
      "updated_time": "2023-03-01T13:19:50+0900"
    },
    {
      "id": "23853596086360033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_잠재고객_230216",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-23T15:49:54+0900",
      "created_time": "2023-02-22T18:56:26+0900",
      "updated_time": "2023-04-21T02:01:59+0900"
    },
    {
      "id": "23853595857970033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_비회원무료배송_230222",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-22T18:30:24+0900",
      "created_time": "2023-02-22T18:30:24+0900",
      "updated_time": "2023-02-24T11:31:00+0900"
    },
    {
      "id": "23853573123380033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_랜딩이탈(재구매제외)_2+1_36&48_230220",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-20T20:12:54+0900",
      "created_time": "2023-02-20T20:12:54+0900",
      "updated_time": "2023-02-26T12:05:11+0900"
    },
    {
      "id": "23853573102220033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_재구매180_2+1_36&48_230220",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "25000",
      "lifetime_budget": "0",
      "budget_remaining": "25000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-20T20:11:43+0900",
      "created_time": "2023-02-20T20:11:43+0900",
      "updated_time": "2023-02-23T11:30:16+0900"
    },
    {
      "id": "23853573048450033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_36&48_230220",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "320000",
      "lifetime_budget": "0",
      "budget_remaining": "320000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-20T20:08:47+0900",
      "created_time": "2023-02-20T20:08:47+0900",
      "updated_time": "2023-03-10T10:12:23+0900"
    },
    {
      "id": "23853540365010033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_뉴인플_230217",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-17T12:39:48+0900",
      "created_time": "2023-02-17T12:39:48+0900",
      "updated_time": "2023-02-22T14:38:02+0900"
    },
    {
      "id": "23853539547540033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_인플모음_230217",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "600000",
      "lifetime_budget": "0",
      "budget_remaining": "600000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-17T12:06:40+0900",
      "created_time": "2023-02-17T12:06:40+0900",
      "updated_time": "2023-02-22T12:10:57+0900"
    },
    {
      "id": "23853539383440033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_외주영상디벨롭_230217",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "170000",
      "lifetime_budget": "0",
      "budget_remaining": "170000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-17T11:51:53+0900",
      "created_time": "2023-02-17T11:51:52+0900",
      "updated_time": "2023-03-25T13:22:53+0900"
    },
    {
      "id": "23853528221780033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_쟁일_230217",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-17T17:00:01+0900",
      "created_time": "2023-02-16T18:03:36+0900",
      "updated_time": "2023-02-28T18:37:09+0900"
    },
    {
      "id": "23853525738880033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_랜딩이탈_230216",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "30000",
      "lifetime_budget": "0",
      "budget_remaining": "30000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-16T14:03:42+0900",
      "created_time": "2023-02-16T14:03:42+0900",
      "updated_time": "2023-03-10T12:56:55+0900"
    },
    {
      "id": "23853525279910033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230216",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "300000",
      "budget_remaining": "14",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-16T12:49:00+0900",
      "end_time": "2023-02-19T21:33:05+0900",
      "created_time": "2023-02-16T12:49:00+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23853516877130033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_칵테일_230215",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-15T19:12:07+0900",
      "created_time": "2023-02-15T19:12:07+0900",
      "updated_time": "2023-02-18T10:07:27+0900"
    },
    {
      "id": "23853516785770033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_겨울간식_230215",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-15T18:58:35+0900",
      "created_time": "2023-02-15T18:58:35+0900",
      "updated_time": "2023-02-18T16:34:48+0900"
    },
    {
      "id": "23853512739080033",
      "account_id": "1462607070849777",
      "campaign_id": "23853098796750033",
      "name": "FB_브랜딩_CLZS_all_새터캠페인",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-15T11:45:49+0900",
      "end_time": "2023-02-16T18:00:00+0900",
      "created_time": "2023-02-15T11:45:48+0900",
      "updated_time": "2023-02-16T12:47:55+0900"
    },
    {
      "id": "23853505058970033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230214",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "500000",
      "budget_remaining": "210550",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-14T19:27:52+0900",
      "end_time": "2023-02-19T21:33:05+0900",
      "created_time": "2023-02-14T19:27:52+0900",
      "updated_time": "2023-02-18T09:51:10+0900"
    },
    {
      "id": "23853504917820033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_운동(스페셜)_230214",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-14T19:20:45+0900",
      "created_time": "2023-02-14T19:20:45+0900",
      "updated_time": "2023-04-26T10:24:08+0900"
    },
    {
      "id": "23853504803260033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_대학생(스페셜)_230214",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-14T19:07:49+0900",
      "created_time": "2023-02-14T19:07:49+0900",
      "updated_time": "2023-02-18T10:11:13+0900"
    },
    {
      "id": "23853503256070033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_먹스타삼겹_230214",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-14T16:40:37+0900",
      "created_time": "2023-02-14T16:40:37+0900",
      "updated_time": "2023-02-19T12:31:00+0900"
    },
    {
      "id": "23853502611020033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_삼겹살_230214",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "480000",
      "lifetime_budget": "0",
      "budget_remaining": "480000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-14T15:59:56+0900",
      "created_time": "2023-02-14T15:59:56+0900",
      "updated_time": "2023-02-23T14:52:13+0900"
    },
    {
      "id": "23853456433770033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_무배ver2_230210",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-10T17:41:52+0900",
      "created_time": "2023-02-10T17:41:52+0900",
      "updated_time": "2023-03-17T13:12:29+0900"
    },
    {
      "id": "23853456398430033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_가격무배_230210",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-10T17:34:39+0900",
      "created_time": "2023-02-10T17:34:39+0900",
      "updated_time": "2023-02-15T11:54:54+0900"
    },
    {
      "id": "23853456311540033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_무배_230210",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "270000",
      "lifetime_budget": "0",
      "budget_remaining": "270000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-10T17:28:10+0900",
      "created_time": "2023-02-10T17:28:10+0900",
      "updated_time": "2023-02-16T12:57:38+0900"
    },
    {
      "id": "23853456253170033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_외주무배_230210",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "700000",
      "lifetime_budget": "0",
      "budget_remaining": "700000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-10T17:13:47+0900",
      "created_time": "2023-02-10T17:13:47+0900",
      "updated_time": "2023-02-28T17:34:16+0900"
    },
    {
      "id": "23853437486570033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_관리녀스토리_230209",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-09T10:17:16+0900",
      "created_time": "2023-02-09T10:17:16+0900",
      "updated_time": "2023-03-08T22:55:50+0900"
    },
    {
      "id": "23853430239510033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "400000",
      "budget_remaining": "32",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T20:52:49+0900",
      "end_time": "2023-02-11T23:00:09+0900",
      "created_time": "2023-02-08T20:52:49+0900",
      "updated_time": "2023-02-12T13:58:05+0900"
    },
    {
      "id": "23853429763320033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_외주영상ver2_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "400000",
      "lifetime_budget": "0",
      "budget_remaining": "400000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T20:08:36+0900",
      "created_time": "2023-02-08T20:08:36+0900",
      "updated_time": "2023-02-28T17:34:12+0900"
    },
    {
      "id": "23853429732620033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_스토리형_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T20:01:56+0900",
      "created_time": "2023-02-08T20:01:56+0900",
      "updated_time": "2023-02-09T20:55:01+0900"
    },
    {
      "id": "23853428846510033",
      "account_id": "1462607070849777",
      "campaign_id": "23853428846470033",
      "name": "[클룹] 전환_ASC_2+1_SET_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "3000000",
      "budget_remaining": "1663070",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T18:41:31+0900",
      "end_time": "2023-02-14T00:00:32+0900",
      "created_time": "2023-02-08T18:41:31+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23853428792750033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_찌남_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T18:26:11+0900",
      "created_time": "2023-02-08T18:26:11+0900",
      "updated_time": "2023-02-16T17:50:10+0900"
    },
    {
      "id": "23853418125380033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_test_voc_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T10:30:46+0900",
      "created_time": "2023-02-07T22:38:23+0900",
      "updated_time": "2023-02-26T12:04:03+0900"
    },
    {
      "id": "23853416894640033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_외주영상_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T10:06:28+0900",
      "created_time": "2023-02-07T20:37:58+0900",
      "updated_time": "2023-03-13T12:30:18+0900"
    },
    {
      "id": "23853416839360033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_test_2+1_36개입_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "60000",
      "lifetime_budget": "0",
      "budget_remaining": "60000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T10:30:46+0900",
      "created_time": "2023-02-07T20:29:29+0900",
      "updated_time": "2023-03-27T16:22:48+0900"
    },
    {
      "id": "23853416762030033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_36개입_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T10:05:44+0900",
      "created_time": "2023-02-07T20:26:16+0900",
      "updated_time": "2023-02-20T09:56:08+0900"
    },
    {
      "id": "23853416659750033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_최저가_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T10:05:34+0900",
      "created_time": "2023-02-07T20:09:29+0900",
      "updated_time": "2023-02-09T20:50:44+0900"
    },
    {
      "id": "23853416415130033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_200만_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T10:05:25+0900",
      "created_time": "2023-02-07T19:46:37+0900",
      "updated_time": "2023-02-09T11:28:20+0900"
    },
    {
      "id": "23853416272580033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_18개입_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T10:05:10+0900",
      "created_time": "2023-02-07T19:27:57+0900",
      "updated_time": "2023-02-14T20:17:32+0900"
    },
    {
      "id": "23853416111830033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_인플루언서_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-08T10:05:00+0900",
      "created_time": "2023-02-07T19:16:59+0900",
      "updated_time": "2023-02-09T14:03:03+0900"
    },
    {
      "id": "23853408146280033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_3+1_인플루언서_230207_터치제외",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-07T02:37:31+0900",
      "created_time": "2023-02-07T02:37:31+0900",
      "updated_time": "2023-02-08T18:25:41+0900"
    },
    {
      "id": "23853372922190033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_주말_230203",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-03T17:23:12+0900",
      "created_time": "2023-02-03T17:23:12+0900",
      "updated_time": "2023-02-06T01:13:42+0900"
    },
    {
      "id": "23853372769850033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_2+1_주말_230208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-03T17:15:09+0900",
      "created_time": "2023-02-03T17:15:09+0900",
      "updated_time": "2023-02-10T00:06:14+0900"
    },
    {
      "id": "23853349062480033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_테니스_230201",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-01T19:29:49+0900",
      "created_time": "2023-02-01T19:29:49+0900",
      "updated_time": "2023-02-07T21:41:14+0900"
    },
    {
      "id": "23853347462470033",
      "account_id": "1462607070849777",
      "campaign_id": "23853347462420033",
      "name": "[클룹] 전환_ASC_TEST_SET_230201",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-02-01T17:53:41+0900",
      "created_time": "2023-02-01T17:53:41+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23853293725900033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_인플루언서ver2_3+1_230127",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-27T18:27:14+0900",
      "created_time": "2023-01-27T18:27:14+0900",
      "updated_time": "2023-03-29T19:26:51+0900"
    },
    {
      "id": "23853291727170033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_페어링3+1_230127",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-27T14:03:10+0900",
      "created_time": "2023-01-27T14:03:10+0900",
      "updated_time": "2023-02-03T17:54:10+0900"
    },
    {
      "id": "23853271031360033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230126",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "400000",
      "budget_remaining": "341616",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-26T00:00:50+0900",
      "end_time": "2023-01-29T19:00:50+0900",
      "created_time": "2023-01-25T19:04:37+0900",
      "updated_time": "2023-01-26T17:25:42+0900"
    },
    {
      "id": "23853270901090033",
      "account_id": "1462607070849777",
      "campaign_id": "23853098796750033",
      "name": "FB_브랜딩_CLZS_all_3+1_230125",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-25T18:57:03+0900",
      "created_time": "2023-01-25T18:57:03+0900",
      "updated_time": "2023-02-15T18:17:36+0900"
    },
    {
      "id": "23853270790830033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_가격비교_230125",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-25T18:36:18+0900",
      "created_time": "2023-01-25T18:36:18+0900",
      "updated_time": "2023-02-08T17:44:40+0900"
    },
    {
      "id": "23853270726960033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_맛3+1_230125",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "90000",
      "lifetime_budget": "0",
      "budget_remaining": "90000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-25T18:30:41+0900",
      "created_time": "2023-01-25T18:30:41+0900",
      "updated_time": "2023-02-08T20:28:23+0900"
    },
    {
      "id": "23853270649540033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_100만3+1_230125",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-25T18:20:01+0900",
      "created_time": "2023-01-25T18:20:01+0900",
      "updated_time": "2023-02-07T21:39:49+0900"
    },
    {
      "id": "23853259298260033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_test_3+1_인플루언서_230124",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-24T14:34:01+0900",
      "end_time": "2023-02-08T10:00:00+0900",
      "created_time": "2023-01-24T14:34:01+0900",
      "updated_time": "2023-02-08T11:56:34+0900"
    },
    {
      "id": "23853259298230033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_리타겟_CLZS_3+1강조_230124",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-24T14:34:18+0900",
      "end_time": "2023-02-08T10:00:00+0900",
      "created_time": "2023-01-24T14:34:18+0900",
      "updated_time": "2023-02-08T11:56:36+0900"
    },
    {
      "id": "23853226900420033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_CLZS_전환_test_설날_230120",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-20T16:13:50+0900",
      "created_time": "2023-01-20T16:13:50+0900",
      "updated_time": "2023-01-27T12:23:46+0900"
    },
    {
      "id": "23853226870680033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_3+1강조_230124",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-24T00:00:06+0900",
      "created_time": "2023-01-20T16:00:54+0900",
      "updated_time": "2023-02-15T11:47:59+0900"
    },
    {
      "id": "23853226802410033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_3+1_인플루언서_230124",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "400000",
      "lifetime_budget": "0",
      "budget_remaining": "400000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-24T00:00:06+0900",
      "created_time": "2023-01-20T15:52:39+0900",
      "updated_time": "2023-02-08T10:06:33+0900"
    },
    {
      "id": "23853220349340033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230120",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "500000",
      "budget_remaining": "500000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-20T01:00:51+0900",
      "end_time": "2023-01-24T18:00:14+0900",
      "created_time": "2023-01-20T00:46:04+0900",
      "updated_time": "2023-02-08T20:40:05+0900"
    },
    {
      "id": "23853198067460033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_CLZS_전환_test_230117_벌크",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-17T18:38:10+0900",
      "created_time": "2023-01-17T18:38:10+0900",
      "updated_time": "2023-01-31T17:11:37+0900"
    },
    {
      "id": "23853184506570033",
      "account_id": "1462607070849777",
      "campaign_id": "23853098796750033",
      "name": "FB_트래픽_CLZS_all_댄스콜렉션_230116",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "25000",
      "lifetime_budget": "0",
      "budget_remaining": "25000",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-17T02:11:51+0900",
      "created_time": "2023-01-17T02:11:51+0900",
      "updated_time": "2023-01-27T18:35:17+0900"
    },
    {
      "id": "23853184470370033",
      "account_id": "1462607070849777",
      "campaign_id": "23853098796750033",
      "name": "FB_트래픽_CLZS_all_댄스_230116",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "25000",
      "lifetime_budget": "0",
      "budget_remaining": "25000",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-16T10:43:05+0900",
      "created_time": "2023-01-16T10:43:05+0900",
      "updated_time": "2023-01-20T00:47:51+0900"
    },
    {
      "id": "23853163836230033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_콜렉션디벨롭_230116",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-16T00:00:07+0900",
      "created_time": "2023-01-13T18:49:56+0900",
      "updated_time": "2023-01-13T19:02:30+0900"
    },
    {
      "id": "23853163764230033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_가격소구_230116",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-16T00:00:07+0900",
      "created_time": "2023-01-13T18:37:54+0900",
      "updated_time": "2023-02-05T22:19:10+0900"
    },
    {
      "id": "23853154300410033",
      "account_id": "1462607070849777",
      "campaign_id": "23853154300390033",
      "name": "FB_전환_CLZS_ASC_all_230112",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-12T19:23:37+0900",
      "created_time": "2023-01-12T19:23:37+0900",
      "updated_time": "2023-09-12T11:57:33+0900"
    },
    {
      "id": "23853153700970033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230112",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "500000",
      "budget_remaining": "16",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-12T17:50:19+0900",
      "end_time": "2023-01-15T17:42:42+0900",
      "created_time": "2023-01-12T17:50:19+0900",
      "updated_time": "2023-02-08T20:40:06+0900"
    },
    {
      "id": "23853122941550033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_female_헬퀸_230109",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-09T20:46:54+0900",
      "created_time": "2023-01-09T20:46:54+0900",
      "updated_time": "2023-01-12T18:35:01+0900"
    },
    {
      "id": "23853122837110033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_프로모션_230111",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-11T11:00:38+0900",
      "created_time": "2023-01-09T20:34:15+0900",
      "updated_time": "2023-01-12T18:55:53+0900"
    },
    {
      "id": "23853122739010033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_CLZS_리타겟_60일_230111_벌크",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "40000",
      "lifetime_budget": "0",
      "budget_remaining": "40000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-11T11:00:31+0900",
      "created_time": "2023-01-09T20:16:28+0900",
      "updated_time": "2023-02-03T11:51:06+0900"
    },
    {
      "id": "23853098797050033",
      "account_id": "1462607070849777",
      "campaign_id": "23853098796750033",
      "name": "FB_트래픽_CLZS_all_액티비티",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-07T00:00:52+0900",
      "created_time": "2023-01-06T19:24:27+0900",
      "updated_time": "2023-01-16T10:41:51+0900"
    },
    {
      "id": "23853098674320033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_대용량_230109",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-09T00:00:49+0900",
      "created_time": "2023-01-06T18:24:08+0900",
      "updated_time": "2023-02-05T22:19:48+0900"
    },
    {
      "id": "23853098576390033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_맥주대체_230109",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-09T00:00:49+0900",
      "created_time": "2023-01-06T18:11:16+0900",
      "updated_time": "2023-01-13T17:57:32+0900"
    },
    {
      "id": "23853097898830033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_시즈널_230109",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-09T00:00:49+0900",
      "created_time": "2023-01-06T17:03:58+0900",
      "updated_time": "2023-01-18T19:04:21+0900"
    },
    {
      "id": "23853097665210033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_0칼로리_230109",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-09T00:00:49+0900",
      "created_time": "2023-01-06T16:37:47+0900",
      "updated_time": "2023-01-19T02:15:50+0900"
    },
    {
      "id": "23853097581350033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_댄스_230109",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-09T00:00:49+0900",
      "created_time": "2023-01-06T16:20:03+0900",
      "updated_time": "2023-01-12T18:33:12+0900"
    },
    {
      "id": "23853097496700033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_100만비비_230109",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-09T00:00:49+0900",
      "created_time": "2023-01-06T16:12:28+0900",
      "updated_time": "2023-01-18T19:02:26+0900"
    },
    {
      "id": "23853088715940033",
      "account_id": "1462607070849777",
      "campaign_id": "23853088715870033",
      "name": "FB_브랜딩_CLZS_온드참여_이벤트_230105",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "500000",
      "budget_remaining": "350000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-05T18:13:28+0900",
      "end_time": "2023-01-17T18:08:18+0900",
      "created_time": "2023-01-05T18:13:28+0900",
      "updated_time": "2023-01-12T17:51:32+0900"
    },
    {
      "id": "23853088572010033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_female_인플루2차_230105",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-05T17:57:54+0900",
      "created_time": "2023-01-05T17:57:54+0900",
      "updated_time": "2023-01-24T14:29:15+0900"
    },
    {
      "id": "23853079348120033",
      "account_id": "1462607070849777",
      "campaign_id": "23853079282430033",
      "name": "FB_실험_CLZS_ab_230104_랜딩_복숭아_hub",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-04T19:55:18+0900",
      "end_time": "2023-01-10T10:00:00+0900",
      "created_time": "2023-01-04T19:55:17+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23853079331710033",
      "account_id": "1462607070849777",
      "campaign_id": "23853079282430033",
      "name": "FB_실험_CLZS_ab_230104_랜딩_복숭아_36",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-04T19:53:49+0900",
      "end_time": "2023-01-10T10:00:00+0900",
      "created_time": "2023-01-04T19:53:49+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23853061601270033",
      "account_id": "1462607070849777",
      "campaign_id": "23853061587630033",
      "name": "FB_실험_CLZS_ab_230102_디자인모티프_더좋다_new",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T20:10:57+0900",
      "end_time": "2023-01-08T23:59:00+0900",
      "created_time": "2023-01-02T20:10:57+0900",
      "updated_time": "2023-01-13T17:15:11+0900"
    },
    {
      "id": "23853061587660033",
      "account_id": "1462607070849777",
      "campaign_id": "23853061587630033",
      "name": "FB_실험_CLZS_ab_230102_디자인모티프_더좋다",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T20:09:53+0900",
      "end_time": "2023-01-08T23:59:00+0900",
      "created_time": "2023-01-02T20:09:53+0900",
      "updated_time": "2023-01-13T17:15:12+0900"
    },
    {
      "id": "23853061570020033",
      "account_id": "1462607070849777",
      "campaign_id": "23853061549020033",
      "name": "FB_실험_CLZS_ab_230102_디자인모티프_0kcal",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T20:05:49+0900",
      "end_time": "2023-01-08T23:59:00+0900",
      "created_time": "2023-01-02T20:05:49+0900",
      "updated_time": "2023-01-07T22:24:17+0900"
    },
    {
      "id": "23853061549060033",
      "account_id": "1462607070849777",
      "campaign_id": "23853061549020033",
      "name": "FB_실험_CLZS_ab_230102_디자인모티프_0kcal_new",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T20:04:10+0900",
      "end_time": "2023-01-08T23:59:00+0900",
      "created_time": "2023-01-02T20:04:10+0900",
      "updated_time": "2023-01-07T22:24:21+0900"
    },
    {
      "id": "23853061501780033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_소식좌_230102",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T19:57:11+0900",
      "created_time": "2023-01-02T19:57:11+0900",
      "updated_time": "2023-01-09T01:06:24+0900"
    },
    {
      "id": "23853061304550033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_복숭아맛_230102",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T19:33:17+0900",
      "created_time": "2023-01-02T19:33:17+0900",
      "updated_time": "2023-01-12T18:29:53+0900"
    },
    {
      "id": "23853061173090033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_떡볶이_230102",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T19:21:48+0900",
      "created_time": "2023-01-02T19:21:48+0900",
      "updated_time": "2023-01-09T01:04:54+0900"
    },
    {
      "id": "23853061126510033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_포도맛_230102",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T19:06:11+0900",
      "created_time": "2023-01-02T19:06:11+0900",
      "updated_time": "2023-01-12T18:57:29+0900"
    },
    {
      "id": "23853061020280033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_탄산오래_230102",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T18:53:21+0900",
      "created_time": "2023-01-02T18:53:21+0900",
      "updated_time": "2023-01-09T01:04:28+0900"
    },
    {
      "id": "23853060902810033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_주짓수_액티비티_230106",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T18:45:06+0900",
      "created_time": "2023-01-02T18:45:06+0900",
      "updated_time": "2023-01-12T18:25:06+0900"
    },
    {
      "id": "23853060758710033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_female_파인애플_230109",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2023-01-02T18:26:35+0900",
      "created_time": "2023-01-02T18:26:34+0900",
      "updated_time": "2023-01-20T16:58:30+0900"
    },
    {
      "id": "23853006424150033",
      "account_id": "1462607070849777",
      "campaign_id": "23853006424120033",
      "name": "FB_실험_CLZS_ab_221213_프로모랜딩_상세페이지",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-26T21:28:22+0900",
      "end_time": "2022-12-29T00:00:00+0900",
      "created_time": "2022-12-26T21:28:21+0900",
      "updated_time": "2023-01-02T18:37:41+0900"
    },
    {
      "id": "23853006424110033",
      "account_id": "1462607070849777",
      "campaign_id": "23853006424120033",
      "name": "FB_실험_CLZS_ab_221213_프로모랜딩_허브",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-26T21:28:22+0900",
      "end_time": "2022-12-29T00:00:00+0900",
      "created_time": "2022-12-26T21:28:21+0900",
      "updated_time": "2023-01-02T18:37:44+0900"
    },
    {
      "id": "23852963611970033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_100만개_221221",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-21T17:55:07+0900",
      "created_time": "2022-12-21T17:55:07+0900",
      "updated_time": "2023-02-03T12:01:29+0900"
    },
    {
      "id": "23852963516430033",
      "account_id": "1462607070849777",
      "campaign_id": "23852963469520033",
      "name": "FB_전환_CLZS_남성_221221",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-21T16:55:13+0900",
      "created_time": "2022-12-21T16:55:13+0900",
      "updated_time": "2023-01-02T18:37:44+0900"
    },
    {
      "id": "23852963469600033",
      "account_id": "1462607070849777",
      "campaign_id": "23852963469520033",
      "name": "FB_전환_CLZS_여성_221221",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-21T16:50:55+0900",
      "created_time": "2022-12-21T16:50:55+0900",
      "updated_time": "2023-01-02T18:37:44+0900"
    },
    {
      "id": "23852952111110033",
      "account_id": "1462607070849777",
      "campaign_id": "23852951992840033",
      "name": "FB_실험_CLZS_ab_221220_프로모랜딩_허브",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-20T16:04:02+0900",
      "end_time": "2022-12-27T15:00:00+0900",
      "created_time": "2022-12-20T16:04:02+0900",
      "updated_time": "2023-01-02T18:37:44+0900"
    },
    {
      "id": "23852951992880033",
      "account_id": "1462607070849777",
      "campaign_id": "23852951992840033",
      "name": "FB_실험_CLZS_ab_221220_프로모랜딩_상세페이지",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-20T15:48:09+0900",
      "end_time": "2022-12-27T15:00:15+0900",
      "created_time": "2022-12-20T15:48:09+0900",
      "updated_time": "2023-01-02T18:37:44+0900"
    },
    {
      "id": "23852951992850033",
      "account_id": "1462607070849777",
      "campaign_id": "23852951992840033",
      "name": "FB_실험_CLZS_ab_221220_프로모랜딩_프로모션",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-20T15:48:09+0900",
      "end_time": "2022-12-27T15:00:00+0900",
      "created_time": "2022-12-20T15:48:09+0900",
      "updated_time": "2023-01-02T18:37:48+0900"
    },
    {
      "id": "23852916166810033",
      "account_id": "1462607070849777",
      "campaign_id": "23852916146940033",
      "name": "FB_실험_CLZS_ab_221216_성별_남성",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-16T10:42:47+0900",
      "created_time": "2022-12-16T10:42:47+0900",
      "updated_time": "2023-01-02T18:37:48+0900"
    },
    {
      "id": "23852916147030033",
      "account_id": "1462607070849777",
      "campaign_id": "23852916146940033",
      "name": "FB_실험_CLZS_ab_221216_성별_여성",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-16T10:40:13+0900",
      "created_time": "2022-12-16T10:40:13+0900",
      "updated_time": "2023-01-02T18:37:48+0900"
    },
    {
      "id": "23852898533440033",
      "account_id": "1462607070849777",
      "campaign_id": "23852898533410033",
      "name": "FB_CLZS_리타겟_60일_221214",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-14T18:34:20+0900",
      "end_time": "2022-12-30T18:00:00+0900",
      "created_time": "2022-12-14T18:34:19+0900",
      "updated_time": "2023-01-02T18:37:48+0900"
    },
    {
      "id": "23852898366940033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_인플루_221214",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-15T12:00:58+0900",
      "created_time": "2022-12-14T18:29:06+0900",
      "updated_time": "2023-02-05T22:20:05+0900"
    },
    {
      "id": "23852887438250033",
      "account_id": "1462607070849777",
      "campaign_id": "23852887411520033",
      "name": "FB_실험_CLZS_ab_221213_프로모랜딩_프로모션",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "75000",
      "lifetime_budget": "0",
      "budget_remaining": "75000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-13T18:55:23+0900",
      "created_time": "2022-12-13T18:55:23+0900",
      "updated_time": "2023-01-02T18:37:48+0900"
    },
    {
      "id": "23852887411630033",
      "account_id": "1462607070849777",
      "campaign_id": "23852887411520033",
      "name": "FB_실험_CLZS_ab_221213_프로모랜딩_상세페이지",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "75000",
      "lifetime_budget": "0",
      "budget_remaining": "75000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-13T18:51:04+0900",
      "created_time": "2022-12-13T18:51:04+0900",
      "updated_time": "2023-01-02T18:37:48+0900"
    },
    {
      "id": "23852871722360033",
      "account_id": "1462607070849777",
      "campaign_id": "23851278625560033",
      "name": "FB_CLZS_트래픽_고성과_all_221212",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "30000",
      "lifetime_budget": "0",
      "budget_remaining": "30000",
      "optimization_goal": "LANDING_PAGE_VIEWS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-12T11:24:02+0900",
      "created_time": "2022-12-12T11:24:02+0900",
      "updated_time": "2022-12-28T17:38:11+0900"
    },
    {
      "id": "23852851368190033",
      "account_id": "1462607070849777",
      "campaign_id": "23852851238040033",
      "name": "xFB_실험_CLZS_ab_221209_성별_여성",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-09T19:15:06+0900",
      "created_time": "2022-12-09T19:15:06+0900",
      "updated_time": "2022-12-28T17:38:56+0900"
    },
    {
      "id": "23852851238090033",
      "account_id": "1462607070849777",
      "campaign_id": "23852851238040033",
      "name": "FB_실험_CLZS_ab_221209_성별_남성",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-09T19:06:08+0900",
      "end_time": "2022-12-15T19:04:00+0900",
      "created_time": "2022-12-09T19:06:08+0900",
      "updated_time": "2022-12-14T18:13:33+0900"
    },
    {
      "id": "23852850762050033",
      "account_id": "1462607070849777",
      "campaign_id": "23851278625560033",
      "name": "FB_브랜딩_CLZS_비비_all_221208",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "0",
      "lifetime_budget": "15500000",
      "budget_remaining": "12656753",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-09T18:21:39+0900",
      "end_time": "2022-12-31T23:00:32+0900",
      "created_time": "2022-12-09T18:21:39+0900",
      "updated_time": "2022-12-16T15:53:36+0900"
    },
    {
      "id": "23852821982510033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_뚜껑강조_221206",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-07T01:59:46+0900",
      "created_time": "2022-12-07T01:59:46+0900",
      "updated_time": "2022-12-16T10:30:45+0900"
    },
    {
      "id": "23852821745220033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_탄산디벨롭_221206",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-07T01:41:36+0900",
      "created_time": "2022-12-07T01:41:36+0900",
      "updated_time": "2022-12-12T11:20:25+0900"
    },
    {
      "id": "23852811504070033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_떡볶이디벨롭_221206",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-06T01:19:07+0900",
      "created_time": "2022-12-06T01:19:07+0900",
      "updated_time": "2022-12-28T17:37:36+0900"
    },
    {
      "id": "23852811339820033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_리드휴대성_221205",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-06T01:09:06+0900",
      "created_time": "2022-12-06T01:09:06+0900",
      "updated_time": "2022-12-12T11:17:47+0900"
    },
    {
      "id": "23852762012590033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLEV_test_all_프로모션_221201",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-12-01T11:00:16+0900",
      "end_time": "2022-12-30T11:00:00+0900",
      "created_time": "2022-11-30T18:52:49+0900",
      "updated_time": "2022-12-30T15:19:01+0900"
    },
    {
      "id": "23852740786650033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_비비영상_221128",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-28T18:51:07+0900",
      "created_time": "2022-11-28T18:51:07+0900",
      "updated_time": "2022-12-13T11:20:33+0900"
    },
    {
      "id": "23852740627140033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_비비img_221128",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-28T17:45:42+0900",
      "created_time": "2022-11-28T17:45:42+0900",
      "updated_time": "2022-12-06T01:01:03+0900"
    },
    {
      "id": "23852715583250033",
      "account_id": "1462607070849777",
      "campaign_id": "23852715583120033",
      "name": "FB_CLZS_브랜딩_owned_event_bibi_221125_",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "POST_ENGAGEMENT",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-25T16:47:36+0900",
      "end_time": "2022-11-29T00:00:00+0900",
      "created_time": "2022-11-25T16:47:36+0900",
      "updated_time": "2023-01-02T18:37:48+0900"
    },
    {
      "id": "23852693286980033",
      "account_id": "1462607070849777",
      "campaign_id": "23852693194350033",
      "name": "FB_실험_CLZS_ab_221123_맛_포도",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-23T18:40:01+0900",
      "created_time": "2022-11-23T18:40:01+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23852693262440033",
      "account_id": "1462607070849777",
      "campaign_id": "23852693194350033",
      "name": "FB_실험_CLZS_ab_221123_맛_파인애플",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-23T18:38:46+0900",
      "created_time": "2022-11-23T18:38:46+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23852693194490033",
      "account_id": "1462607070849777",
      "campaign_id": "23852693194350033",
      "name": "FB_실험_CLZS_ab_221123_맛_복숭아",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-23T18:35:57+0900",
      "created_time": "2022-11-23T18:35:57+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23852677083280033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_페르소나_221122",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-22T10:00:11+0900",
      "created_time": "2022-11-22T09:45:39+0900",
      "updated_time": "2022-12-28T17:48:46+0900"
    },
    {
      "id": "23852673818020033",
      "account_id": "1462607070849777",
      "campaign_id": "23851278625560033",
      "name": "FB_CLZS_트래픽_비비_all_221222",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "30000",
      "lifetime_budget": "0",
      "budget_remaining": "30000",
      "optimization_goal": "LANDING_PAGE_VIEWS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-22T10:00:23+0900",
      "created_time": "2022-11-22T01:20:32+0900",
      "updated_time": "2022-12-28T17:38:10+0900"
    },
    {
      "id": "23852673703980033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "xFB_전환_CLZS_test_all_캐러셀_221122",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-22T10:00:20+0900",
      "created_time": "2022-11-22T01:10:39+0900",
      "updated_time": "2022-11-25T19:32:23+0900"
    },
    {
      "id": "23852673634330033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_바이럴_221122",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-22T10:00:11+0900",
      "created_time": "2022-11-22T00:57:33+0900",
      "updated_time": "2022-12-26T21:22:23+0900"
    },
    {
      "id": "23852673407980033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_소식좌_221122",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-22T10:00:14+0900",
      "created_time": "2022-11-22T00:39:32+0900",
      "updated_time": "2022-12-07T20:08:55+0900"
    },
    {
      "id": "23852673231520033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_탄산_221122",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-22T00:24:00+0900",
      "created_time": "2022-11-22T00:24:00+0900",
      "updated_time": "2022-12-07T20:07:40+0900"
    },
    {
      "id": "23852673111990033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_0kcal_221122",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-22T10:00:49+0900",
      "created_time": "2022-11-22T00:11:28+0900",
      "updated_time": "2022-12-07T20:07:44+0900"
    },
    {
      "id": "23852669417050033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CLZS_test_all_맛_221122",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-21T19:38:20+0900",
      "created_time": "2022-11-21T19:38:20+0900",
      "updated_time": "2023-01-20T14:48:26+0900"
    },
    {
      "id": "23852595315970033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "xFB_전환_CL_test_1844_하단배너_221110",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-14T17:28:21+0900",
      "created_time": "2022-11-14T17:28:21+0900",
      "updated_time": "2022-11-25T19:32:23+0900"
    },
    {
      "id": "23852564785990033",
      "account_id": "1462607070849777",
      "campaign_id": "23852524020500033",
      "name": "FB_CL_main_all_221111_결제시작",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-11T19:12:10+0900",
      "created_time": "2022-11-11T19:12:10+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852564153580033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CL_test_all_소식좌cpc개선_221111",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-11T18:03:09+0900",
      "created_time": "2022-11-11T18:03:09+0900",
      "updated_time": "2022-11-25T19:40:22+0900"
    },
    {
      "id": "23852552184450033",
      "account_id": "1462607070849777",
      "campaign_id": "23852552130660033",
      "name": "FB_CLSW_ab_전환최적화4차_221110_구매",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-10T20:13:33+0900",
      "end_time": "2022-11-14T23:59:00+0900",
      "created_time": "2022-11-10T20:13:33+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852552130750033",
      "account_id": "1462607070849777",
      "campaign_id": "23852552130660033",
      "name": "FB_CLSW_ab_전환최적화4차_221110_결제시작",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-10T20:08:04+0900",
      "end_time": "2022-11-14T23:59:00+0900",
      "created_time": "2022-11-10T20:08:04+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852551732400033",
      "account_id": "1462607070849777",
      "campaign_id": "23852551732220033",
      "name": "FB_전환_CL_test_2165_하단배너_221110",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-10T19:38:13+0900",
      "created_time": "2022-11-10T19:38:13+0900",
      "updated_time": "2022-12-02T18:49:45+0900"
    },
    {
      "id": "23852538143830033",
      "account_id": "1462607070849777",
      "campaign_id": "23852524020500033",
      "name": "FB_CLSW_test_all_cpc 확인용 세트_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-09T19:27:43+0900",
      "created_time": "2022-11-09T19:27:43+0900",
      "updated_time": "2022-11-30T01:31:11+0900"
    },
    {
      "id": "23852524020580033",
      "account_id": "1462607070849777",
      "campaign_id": "23852524020500033",
      "name": "FB_CL_main_all_221103_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-08T15:53:08+0900",
      "created_time": "2022-11-08T15:53:08+0900",
      "updated_time": "2023-01-02T18:37:52+0900"
    },
    {
      "id": "23852517259380033",
      "account_id": "1462607070849777",
      "campaign_id": "23852517166830033",
      "name": "FB_CLSW_ab_소식좌하단카피_221107_원본_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-08T00:07:57+0900",
      "end_time": "2022-11-14T12:00:00+0900",
      "created_time": "2022-11-08T00:07:57+0900",
      "updated_time": "2023-01-02T18:37:53+0900"
    },
    {
      "id": "23852517235280033",
      "account_id": "1462607070849777",
      "campaign_id": "23852517166830033",
      "name": "FB_CLSW_ab_소식좌하단카피_221107_도전_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-08T00:06:23+0900",
      "end_time": "2022-11-14T12:00:00+0900",
      "created_time": "2022-11-08T00:06:23+0900",
      "updated_time": "2023-01-02T18:37:52+0900"
    },
    {
      "id": "23852517223000033",
      "account_id": "1462607070849777",
      "campaign_id": "23852517166830033",
      "name": "FB_CLSW_ab_소식좌하단카피_221107_혜택_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-08T00:03:59+0900",
      "end_time": "2022-11-14T12:00:00+0900",
      "created_time": "2022-11-08T00:03:59+0900",
      "updated_time": "2023-01-02T18:37:52+0900"
    },
    {
      "id": "23852517166910033",
      "account_id": "1462607070849777",
      "campaign_id": "23852517166830033",
      "name": "FB_CLSW_ab_소식좌하단카피_221107_장점_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-08T00:01:24+0900",
      "end_time": "2022-11-14T12:00:00+0900",
      "created_time": "2022-11-08T00:01:24+0900",
      "updated_time": "2023-01-02T18:37:49+0900"
    },
    {
      "id": "23852513512870033",
      "account_id": "1462607070849777",
      "campaign_id": "23852513512850033",
      "name": "FB_CLSW_ab_ASCTEST_221107_일반캠페인_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-07T17:47:12+0900",
      "created_time": "2022-11-07T17:47:12+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852513454360033",
      "account_id": "1462607070849777",
      "campaign_id": "23852513454290033",
      "name": "[클룹_실험17] ASC+ 테스트_ASC+ 광고 세트",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-07T17:45:38+0900",
      "created_time": "2022-11-07T17:45:38+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852510443910033",
      "account_id": "1462607070849777",
      "campaign_id": "23852510387490033",
      "name": "FB_CLSW_ab_최적화_221107_구매_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-07T12:24:36+0900",
      "end_time": "2022-11-13T23:59:00+0900",
      "created_time": "2022-11-07T12:24:36+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852510387510033",
      "account_id": "1462607070849777",
      "campaign_id": "23852510387490033",
      "name": "FB_CLSW_ab_최적화_221107_결제시작_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-07T12:18:35+0900",
      "end_time": "2022-11-13T23:59:00+0900",
      "created_time": "2022-11-07T12:18:35+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852510292560033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "FB_CL_test_2165_알콜대체_221107(all)_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-07T12:13:48+0900",
      "created_time": "2022-11-07T12:13:48+0900",
      "updated_time": "2022-11-30T01:31:14+0900"
    },
    {
      "id": "23852452983300033",
      "account_id": "1462607070849777",
      "campaign_id": "23852452919970033",
      "name": "FB_CLSW_ab_대용량배너카피_221103_원본_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-03T17:41:55+0900",
      "end_time": "2022-11-07T23:59:00+0900",
      "created_time": "2022-11-03T17:41:55+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852452976080033",
      "account_id": "1462607070849777",
      "campaign_id": "23852452919970033",
      "name": "FB_CLSW_ab_대용량배너카피_221103_48개입_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-03T17:41:03+0900",
      "end_time": "2022-11-07T23:59:00+0900",
      "created_time": "2022-11-03T17:41:03+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852452967840033",
      "account_id": "1462607070849777",
      "campaign_id": "23852452919970033",
      "name": "FB_실험_CLSW_ab_대용량배너카피_221103_24개입",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-03T17:39:54+0900",
      "created_time": "2022-11-03T17:39:54+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852452920030033",
      "account_id": "1462607070849777",
      "campaign_id": "23852452919970033",
      "name": "FB_CLSW_ab_대용량배너카피_221103_많이사면_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-03T17:38:33+0900",
      "end_time": "2022-11-07T23:59:00+0900",
      "created_time": "2022-11-03T17:38:33+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852452694180033",
      "account_id": "1462607070849777",
      "campaign_id": "23852231866660033",
      "name": "FB_CL_main_2165_청량음료_221103_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-11-03T17:15:17+0900",
      "created_time": "2022-11-03T17:15:17+0900",
      "updated_time": "2022-11-30T01:31:11+0900"
    },
    {
      "id": "23852381829970033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "FB_CL_test_2165_알콜대체_221031(알콜키워드)_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-31T17:05:10+0900",
      "created_time": "2022-10-31T17:05:10+0900",
      "updated_time": "2022-11-30T01:31:11+0900"
    },
    {
      "id": "23852379841290033",
      "account_id": "1462607070849777",
      "campaign_id": "23852379816830033",
      "name": "FB_CLSW_ab_청량음료_CPM_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-31T12:17:43+0900",
      "end_time": "2022-11-03T23:59:00+0900",
      "created_time": "2022-10-31T12:17:43+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852379816860033",
      "account_id": "1462607070849777",
      "campaign_id": "23852379816830033",
      "name": "FB_CLSW_ab_데모_CPM_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-31T12:12:51+0900",
      "end_time": "2022-11-03T23:59:00+0900",
      "created_time": "2022-10-31T12:12:51+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852379647810033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "FB_CL_test_2165_통합Test_221031_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-31T11:51:44+0900",
      "created_time": "2022-10-31T11:51:44+0900",
      "updated_time": "2022-11-30T01:31:11+0900"
    },
    {
      "id": "23852379617410033",
      "account_id": "1462607070849777",
      "campaign_id": "23852379617360033",
      "name": "FB_CLSW_ab_대용량_가성비_221031_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-31T11:48:07+0900",
      "end_time": "2022-11-02T23:59:00+0900",
      "created_time": "2022-10-31T11:48:07+0900",
      "updated_time": "2022-11-30T01:31:12+0900"
    },
    {
      "id": "23852379617400033",
      "account_id": "1462607070849777",
      "campaign_id": "23852379617360033",
      "name": "FB_실험_CLSW_ab_대용량_하루종일_221031_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-31T11:48:07+0900",
      "created_time": "2022-10-31T11:48:07+0900",
      "updated_time": "2022-11-30T01:31:11+0900"
    },
    {
      "id": "23852379617390033",
      "account_id": "1462607070849777",
      "campaign_id": "23852379617360033",
      "name": "FB_CLSW_ab_대용량_배부른_221031_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-31T11:48:00+0900",
      "end_time": "2022-11-02T23:59:00+0900",
      "created_time": "2022-10-31T11:48:00+0900",
      "updated_time": "2022-11-30T01:31:11+0900"
    },
    {
      "id": "23852379617330033",
      "account_id": "1462607070849777",
      "campaign_id": "23852379617360033",
      "name": "FB_CLSW_ab_대용량_탄산오래_221031_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-31T11:48:00+0900",
      "end_time": "2022-11-02T23:59:00+0900",
      "created_time": "2022-10-31T11:48:00+0900",
      "updated_time": "2022-11-30T01:31:12+0900"
    },
    {
      "id": "23852362452540033",
      "account_id": "1462607070849777",
      "campaign_id": "23852346129540033",
      "name": "FB_CLSW_ab_타겟_구매관심_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-29T19:44:10+0900",
      "created_time": "2022-10-29T19:44:10+0900",
      "updated_time": "2022-11-30T01:31:11+0900"
    },
    {
      "id": "23852362441610033",
      "account_id": "1462607070849777",
      "campaign_id": "23852346129540033",
      "name": "FB_CLSW_ab_타겟_웰빙_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-29T19:42:42+0900",
      "created_time": "2022-10-29T19:42:42+0900",
      "updated_time": "2022-11-30T01:31:12+0900"
    },
    {
      "id": "23852362424810033",
      "account_id": "1462607070849777",
      "campaign_id": "23852346129540033",
      "name": "FB_실험_CLSW_ab_타겟_청량음료_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-29T19:41:20+0900",
      "created_time": "2022-10-29T19:41:20+0900",
      "updated_time": "2022-11-30T01:31:13+0900"
    },
    {
      "id": "23852362415660033",
      "account_id": "1462607070849777",
      "campaign_id": "23852346129540033",
      "name": "FB_CLSW_ab_타겟_구석기다이어트_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-29T19:38:16+0900",
      "created_time": "2022-10-29T19:38:16+0900",
      "updated_time": "2022-11-30T01:31:11+0900"
    },
    {
      "id": "23852346129570033",
      "account_id": "1462607070849777",
      "campaign_id": "23852346129540033",
      "name": "FB_CLSW_ab_타겟_구매유사(3%)_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-28T16:37:26+0900",
      "created_time": "2022-10-28T16:37:26+0900",
      "updated_time": "2022-11-30T01:31:12+0900"
    },
    {
      "id": "23852341463770033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_대용량식단_221028_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-28T10:31:44+0900",
      "created_time": "2022-10-28T10:31:44+0900",
      "updated_time": "2022-11-30T01:31:13+0900"
    },
    {
      "id": "23852341428700033",
      "account_id": "1462607070849777",
      "campaign_id": "23852341360510033",
      "name": "FB_CLSW_ab_대용량_탄산오래_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-28T10:24:20+0900",
      "end_time": "2022-11-03T23:59:00+0900",
      "created_time": "2022-10-28T10:24:20+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852341418720033",
      "account_id": "1462607070849777",
      "campaign_id": "23852341360510033",
      "name": "FB_CLSW_ab_대용량_하루종일_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-28T10:21:55+0900",
      "end_time": "2022-11-03T23:59:00+0900",
      "created_time": "2022-10-28T10:21:55+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852341385740033",
      "account_id": "1462607070849777",
      "campaign_id": "23852341360510033",
      "name": "FB_CLSW_ab_대용량_가성비_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-28T10:18:12+0900",
      "end_time": "2022-11-03T23:59:00+0900",
      "created_time": "2022-10-28T10:18:11+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852341360740033",
      "account_id": "1462607070849777",
      "campaign_id": "23852341360510033",
      "name": "FB_CLSW_ab_대용량_배부른_221028_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-28T10:15:05+0900",
      "end_time": "2022-11-03T23:59:00+0900",
      "created_time": "2022-10-28T10:15:05+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852330082870033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_all_구매목표재러닝_221027_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-27T16:24:20+0900",
      "created_time": "2022-10-27T16:24:20+0900",
      "updated_time": "2022-11-30T01:31:12+0900"
    },
    {
      "id": "23852329980730033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_all_beer_221027_구매(재러닝)_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-27T16:18:36+0900",
      "created_time": "2022-10-27T16:18:36+0900",
      "updated_time": "2022-11-30T01:31:13+0900"
    },
    {
      "id": "23852313927840033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_all_탄산_221026_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-26T17:59:19+0900",
      "created_time": "2022-10-26T17:59:19+0900",
      "updated_time": "2022-11-30T01:31:13+0900"
    },
    {
      "id": "23852296278260033",
      "account_id": "1462607070849777",
      "campaign_id": "23852231866660033",
      "name": "FB_CL_main_2165_221024_구매_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-24T23:57:06+0900",
      "created_time": "2022-10-24T23:57:06+0900",
      "updated_time": "2022-11-30T01:31:11+0900"
    },
    {
      "id": "23852262689750033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_all_대용량탄산_221021_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-21T13:33:46+0900",
      "created_time": "2022-10-21T13:33:46+0900",
      "updated_time": "2022-11-30T01:31:14+0900"
    },
    {
      "id": "23852262609130033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_all_대용량보관_221021_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-21T13:28:07+0900",
      "created_time": "2022-10-21T13:28:07+0900",
      "updated_time": "2022-11-30T01:31:12+0900"
    },
    {
      "id": "23852254832200033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_all_온드미디어_221020_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-20T18:02:59+0900",
      "created_time": "2022-10-20T18:02:59+0900",
      "updated_time": "2022-11-30T01:31:13+0900"
    },
    {
      "id": "23852254545700033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "FB_CL_test_2165_all_beer_221020_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-20T17:43:05+0900",
      "created_time": "2022-10-20T17:43:05+0900",
      "updated_time": "2022-11-30T01:31:14+0900"
    },
    {
      "id": "23852252737860033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "FB_CL_test_2165_all_대용량tpo_221020_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-20T13:51:06+0900",
      "created_time": "2022-10-20T13:51:06+0900",
      "updated_time": "2022-11-30T01:29:51+0900"
    },
    {
      "id": "23852244581700033",
      "account_id": "1462607070849777",
      "campaign_id": "23852244501630033",
      "name": "221019_CLSW_FB_ab_대용량_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-19T19:10:16+0900",
      "end_time": "2022-10-25T23:59:00+0900",
      "created_time": "2022-10-19T19:10:16+0900",
      "updated_time": "2022-11-30T01:29:51+0900"
    },
    {
      "id": "23852244568520033",
      "account_id": "1462607070849777",
      "campaign_id": "23852244501630033",
      "name": "221019_CLSW_FB_ab_대용량_양_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-19T19:08:37+0900",
      "end_time": "2022-10-25T23:59:00+0900",
      "created_time": "2022-10-19T19:08:37+0900",
      "updated_time": "2022-11-30T01:29:51+0900"
    },
    {
      "id": "23852244557160033",
      "account_id": "1462607070849777",
      "campaign_id": "23852244501630033",
      "name": "221019_CLSW_FB_ab_대용량_가성비_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-19T19:06:51+0900",
      "end_time": "2022-10-25T23:59:04+0900",
      "created_time": "2022-10-19T19:06:51+0900",
      "updated_time": "2022-11-30T01:29:52+0900"
    },
    {
      "id": "23852244501700033",
      "account_id": "1462607070849777",
      "campaign_id": "23852244501630033",
      "name": "221019_CLSW_FB_ab_대용량_포만감_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-19T19:03:43+0900",
      "end_time": "2022-10-25T23:59:00+0900",
      "created_time": "2022-10-19T19:03:43+0900",
      "updated_time": "2022-11-30T01:29:52+0900"
    },
    {
      "id": "23852231866560033",
      "account_id": "1462607070849777",
      "campaign_id": "23852231866660033",
      "name": "FB_CL_main_2165_221018_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-18T15:23:26+0900",
      "created_time": "2022-10-18T15:23:26+0900",
      "updated_time": "2022-11-30T01:29:51+0900"
    },
    {
      "id": "23852170167410033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_all_소식좌(랜딩페이지 검증)_221012_실험",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-12T21:45:42+0900",
      "created_time": "2022-10-12T21:45:42+0900",
      "updated_time": "2022-11-30T01:29:51+0900"
    },
    {
      "id": "23852170029020033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "FB_CL_test_2165_all_레시피_221012",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-12T21:32:42+0900",
      "created_time": "2022-10-12T21:32:42+0900",
      "updated_time": "2022-10-20T13:41:08+0900"
    },
    {
      "id": "23852105953410033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_남성타겟_221007_패키지형",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-07T16:13:53+0900",
      "created_time": "2022-10-07T16:13:53+0900",
      "updated_time": "2022-10-12T10:36:27+0900"
    },
    {
      "id": "23852105597120033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_남성타겟_221007_인물후기형",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-07T16:04:58+0900",
      "created_time": "2022-10-07T16:04:58+0900",
      "updated_time": "2022-10-18T10:38:38+0900"
    },
    {
      "id": "23852105541800033",
      "account_id": "1462607070849777",
      "campaign_id": "23851921179670033",
      "name": "FB_CL_main_2165_221007",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-07T15:36:25+0900",
      "created_time": "2022-10-07T15:36:25+0900",
      "updated_time": "2022-10-20T13:57:15+0900"
    },
    {
      "id": "23852105209380033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_맥주대용량_221007",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-07T14:32:11+0900",
      "created_time": "2022-10-07T14:32:11+0900",
      "updated_time": "2022-10-11T10:46:05+0900"
    },
    {
      "id": "23852095628640033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_여성타겟_운동(보드)_221006",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-06T17:54:59+0900",
      "created_time": "2022-10-06T17:54:58+0900",
      "updated_time": "2022-10-11T10:46:50+0900"
    },
    {
      "id": "23852095462610033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_남성타겟_221006_크로스핏",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-06T17:36:41+0900",
      "created_time": "2022-10-06T17:36:41+0900",
      "updated_time": "2022-10-12T10:37:29+0900"
    },
    {
      "id": "23852094966450033",
      "account_id": "1462607070849777",
      "campaign_id": "23852094908970033",
      "name": "221006_CLSW_FB_ab_기본개선사항기능_有",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-06T16:48:42+0900",
      "end_time": "2022-10-12T23:59:00+0900",
      "created_time": "2022-10-06T16:48:42+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852094959790033",
      "account_id": "1462607070849777",
      "campaign_id": "23852094908970033",
      "name": "221006_CLSW_FB_ab_기본개선사항기능_無",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-06T16:44:38+0900",
      "end_time": "2022-10-12T23:59:00+0900",
      "created_time": "2022-10-06T16:44:37+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852070038840033",
      "account_id": "1462607070849777",
      "campaign_id": "23852069995260033",
      "name": "CL_AB_age_45-54",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-04T18:24:30+0900",
      "end_time": "2022-10-09T23:59:00+0900",
      "created_time": "2022-10-04T18:24:29+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852070034100033",
      "account_id": "1462607070849777",
      "campaign_id": "23852069995260033",
      "name": "CL_AB_age_35-44",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-04T18:23:58+0900",
      "end_time": "2022-10-09T23:59:00+0900",
      "created_time": "2022-10-04T18:23:58+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852069995290033",
      "account_id": "1462607070849777",
      "campaign_id": "23852069995260033",
      "name": "CL_AB_age_25-34",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-10-04T18:20:26+0900",
      "end_time": "2022-10-09T23:59:00+0900",
      "created_time": "2022-10-04T18:20:26+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852010007760033",
      "account_id": "1462607070849777",
      "campaign_id": "23852009939370033",
      "name": "CL_AB_all_대용량USP_B_영화",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-29T20:33:57+0900",
      "end_time": "2022-10-05T12:00:00+0900",
      "created_time": "2022-09-29T20:33:56+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852009939410033",
      "account_id": "1462607070849777",
      "campaign_id": "23852009939370033",
      "name": "CL_AB_all_대용량USP_원본",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-29T20:29:35+0900",
      "end_time": "2022-10-05T12:00:00+0900",
      "created_time": "2022-09-29T20:29:35+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23852009216050033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_2165_맥주대용량_220929",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "500000",
      "lifetime_budget": "0",
      "budget_remaining": "500000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-29T19:11:29+0900",
      "created_time": "2022-09-29T19:11:29+0900",
      "updated_time": "2022-10-07T14:34:56+0900"
    },
    {
      "id": "23851987387700033",
      "account_id": "1462607070849777",
      "campaign_id": "23851987356100033",
      "name": "FB_CL_AB_all_캠페인유형_구매",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-27T21:56:10+0900",
      "created_time": "2022-09-27T21:56:10+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851987356300033",
      "account_id": "1462607070849777",
      "campaign_id": "23851987356100033",
      "name": "FB_CL_AB_all_캠페인유형_결제시작",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-27T21:54:15+0900",
      "created_time": "2022-09-27T21:54:15+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851987317920033",
      "account_id": "1462607070849777",
      "campaign_id": "23851987270220033",
      "name": "FB_CL_AB_all_리드명칭_슬라이드캡",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-27T21:51:59+0900",
      "created_time": "2022-09-27T21:51:59+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851987270270033",
      "account_id": "1462607070849777",
      "campaign_id": "23851987270220033",
      "name": "FB_CL_AB_all_리드명칭_클룹뚜껑",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-27T21:45:33+0900",
      "created_time": "2022-09-27T21:45:33+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851923068730033",
      "account_id": "1462607070849777",
      "campaign_id": "23851923068680033",
      "name": "xFB_CL_test_all_소식좌_220921",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "550000",
      "lifetime_budget": "0",
      "budget_remaining": "550000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-21T18:43:59+0900",
      "created_time": "2022-09-21T18:43:58+0900",
      "updated_time": "2022-10-07T14:32:38+0900"
    },
    {
      "id": "23851921179720033",
      "account_id": "1462607070849777",
      "campaign_id": "23851921179670033",
      "name": "FB_CL_main_2165_220921_전환",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-21T14:06:47+0900",
      "created_time": "2022-09-21T14:06:47+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851913635220033",
      "account_id": "1462607070849777",
      "campaign_id": "23851903049750033",
      "name": "FB_CL_AB_all_맥주리드_無_220919",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-20T18:49:45+0900",
      "created_time": "2022-09-20T18:49:44+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851903049760033",
      "account_id": "1462607070849777",
      "campaign_id": "23851903049750033",
      "name": "FB_CL_AB_all_맥주리드_有_220919",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "200000",
      "lifetime_budget": "0",
      "budget_remaining": "200000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-19T18:08:50+0900",
      "created_time": "2022-09-19T18:08:50+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851873285450033",
      "account_id": "1462607070849777",
      "campaign_id": "23851873178820033",
      "name": "FB_CL_AB_all_copy_탄산유지_220916",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-16T18:15:16+0900",
      "end_time": "2022-09-22T23:59:00+0900",
      "created_time": "2022-09-16T18:15:16+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851873277860033",
      "account_id": "1462607070849777",
      "campaign_id": "23851873178820033",
      "name": "FB_CL_AB_all_copy_보관_220916",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-16T18:13:25+0900",
      "end_time": "2022-09-22T23:59:00+0900",
      "created_time": "2022-09-16T18:13:25+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851873266060033",
      "account_id": "1462607070849777",
      "campaign_id": "23851873178820033",
      "name": "FB_CL_AB_all_copy_맥주_220916",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-16T18:12:48+0900",
      "end_time": "2022-09-22T23:59:00+0900",
      "created_time": "2022-09-16T18:12:48+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851873249910033",
      "account_id": "1462607070849777",
      "campaign_id": "23851873178820033",
      "name": "FB_CL_AB_all_copy_대용량_220916",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-16T18:11:25+0900",
      "end_time": "2022-09-22T23:59:00+0900",
      "created_time": "2022-09-16T18:11:25+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851873178960033",
      "account_id": "1462607070849777",
      "campaign_id": "23851873178820033",
      "name": "FB_CL_AB_all_copy_위생_220916",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "70000",
      "lifetime_budget": "0",
      "budget_remaining": "70000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-16T18:07:47+0900",
      "end_time": "2022-09-22T23:59:00+0900",
      "created_time": "2022-09-16T18:07:47+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851870209060033",
      "account_id": "1462607070849777",
      "campaign_id": "23851278625560033",
      "name": "FB_CL_TR_탄산_1844_female_220916",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "1323",
      "lifetime_budget": "0",
      "budget_remaining": "1323",
      "optimization_goal": "LANDING_PAGE_VIEWS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-16T13:51:55+0900",
      "created_time": "2022-09-16T13:51:55+0900",
      "updated_time": "2022-11-22T01:15:28+0900"
    },
    {
      "id": "23851860255380033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220915_보관용이_re",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-15T18:57:14+0900",
      "created_time": "2022-09-15T18:57:14+0900",
      "updated_time": "2022-09-21T14:24:15+0900"
    },
    {
      "id": "23851860213020033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220915_위생_re",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-15T18:52:59+0900",
      "created_time": "2022-09-15T18:52:59+0900",
      "updated_time": "2022-09-23T13:11:48+0900"
    },
    {
      "id": "23851859997300033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "FB_CL_abo_test_1844_220915_휴대용이_re",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-15T18:31:20+0900",
      "created_time": "2022-09-15T18:31:20+0900",
      "updated_time": "2022-09-21T14:26:40+0900"
    },
    {
      "id": "23851859989200033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220915_리드탄산_re",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-15T18:30:03+0900",
      "created_time": "2022-09-15T18:30:03+0900",
      "updated_time": "2022-09-23T13:11:47+0900"
    },
    {
      "id": "23851789831340033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220831_여성향",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-13T08:00:39+0900",
      "created_time": "2022-09-08T13:53:39+0900",
      "updated_time": "2022-09-21T14:24:39+0900"
    },
    {
      "id": "23851712984020033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220831_위생02",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-01T00:53:55+0900",
      "created_time": "2022-09-01T00:53:55+0900",
      "updated_time": "2022-09-13T10:05:17+0900"
    },
    {
      "id": "23851712884230033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220831_위생01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-01T00:43:59+0900",
      "created_time": "2022-09-01T00:43:59+0900",
      "updated_time": "2022-09-07T19:15:48+0900"
    },
    {
      "id": "23851712755290033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220831_보관용이02",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-09-01T00:17:18+0900",
      "created_time": "2022-09-01T00:17:18+0900",
      "updated_time": "2022-09-07T19:15:52+0900"
    },
    {
      "id": "23851710649020033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220831_보관용이01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-31T19:53:59+0900",
      "created_time": "2022-08-31T19:53:59+0900",
      "updated_time": "2022-09-07T19:09:50+0900"
    },
    {
      "id": "23851710409610033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220831_휴대용이02",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-31T19:29:43+0900",
      "created_time": "2022-08-31T19:29:43+0900",
      "updated_time": "2022-09-07T19:07:03+0900"
    },
    {
      "id": "23851710240630033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220831_휴대용이01",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-31T19:20:54+0900",
      "created_time": "2022-08-31T19:20:54+0900",
      "updated_time": "2022-09-07T19:12:07+0900"
    },
    {
      "id": "23851710066200033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220831_리드탄산",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "300000",
      "lifetime_budget": "0",
      "budget_remaining": "300000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-31T18:42:24+0900",
      "created_time": "2022-08-31T18:42:24+0900",
      "updated_time": "2022-09-07T14:45:57+0900"
    },
    {
      "id": "23851698499480033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_all_220830_이전소재러닝",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-30T17:14:41+0900",
      "created_time": "2022-08-30T17:14:41+0900",
      "updated_time": "2022-09-07T14:23:49+0900"
    },
    {
      "id": "23851664877040033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_all_220826",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-27T02:38:13+0900",
      "created_time": "2022-08-27T02:38:13+0900",
      "updated_time": "2022-09-07T14:39:10+0900"
    },
    {
      "id": "23851642626540033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_beer_2144_220824",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-25T11:33:20+0900",
      "created_time": "2022-08-25T11:33:20+0900",
      "updated_time": "2022-09-07T14:39:11+0900"
    },
    {
      "id": "23851634983620033",
      "account_id": "1462607070849777",
      "campaign_id": "23851634983600033",
      "name": "xFB_CL_abo_test_1844_220824",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "250000",
      "lifetime_budget": "0",
      "budget_remaining": "250000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-24T20:28:02+0900",
      "created_time": "2022-08-24T20:28:02+0900",
      "updated_time": "2022-09-07T14:35:25+0900"
    },
    {
      "id": "23851615302310033",
      "account_id": "1462607070849777",
      "campaign_id": "23851278625560033",
      "name": "FB_CL_트래픽_맥주대체_2144_220822",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "LANDING_PAGE_VIEWS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-22T18:19:01+0900",
      "created_time": "2022-08-22T18:19:01+0900",
      "updated_time": "2022-12-12T11:27:17+0900"
    },
    {
      "id": "23851615251320033",
      "account_id": "1462607070849777",
      "campaign_id": "23851615251300033",
      "name": "FB_CL_AB_캠페인목적_결제시작_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "80000",
      "lifetime_budget": "0",
      "budget_remaining": "80000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-22T19:30:34+0900",
      "end_time": "2022-08-28T23:59:34+0900",
      "created_time": "2022-08-22T18:11:13+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851615235980033",
      "account_id": "1462607070849777",
      "campaign_id": "23851615235990033",
      "name": "FB_CL_AB_캠페인목적_장바구니_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "80000",
      "lifetime_budget": "0",
      "budget_remaining": "80000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-22T19:30:34+0900",
      "end_time": "2022-08-28T23:59:34+0900",
      "created_time": "2022-08-22T18:09:29+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851614963270033",
      "account_id": "1462607070849777",
      "campaign_id": "23851614962570033",
      "name": "FB_CL_AB_캠페인목적_구매_220822",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "80000",
      "lifetime_budget": "0",
      "budget_remaining": "80000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-22T19:30:34+0900",
      "end_time": "2022-08-28T23:59:34+0900",
      "created_time": "2022-08-22T18:02:08+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851613430720033",
      "account_id": "1462607070849777",
      "campaign_id": "23851592280280033",
      "name": "FB_CL_AB_광고유형_콜렉션_220822",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "80000",
      "lifetime_budget": "0",
      "budget_remaining": "80000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-23T00:00:40+0900",
      "end_time": "2022-08-28T23:59:40+0900",
      "created_time": "2022-08-22T17:43:19+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851613409680033",
      "account_id": "1462607070849777",
      "campaign_id": "23851592280280033",
      "name": "FB_CL_AB_광고유형_슬라이드_220822",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "80000",
      "lifetime_budget": "0",
      "budget_remaining": "80000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-23T00:00:40+0900",
      "end_time": "2022-08-28T23:59:40+0900",
      "created_time": "2022-08-22T17:35:40+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851592280320033",
      "account_id": "1462607070849777",
      "campaign_id": "23851592280280033",
      "name": "FB_CL_AB_광고유형_통이미지_220822",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "80000",
      "lifetime_budget": "0",
      "budget_remaining": "80000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-23T00:00:40+0900",
      "end_time": "2022-08-28T23:59:40+0900",
      "created_time": "2022-08-22T17:31:19+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851573396480033",
      "account_id": "1462607070849777",
      "campaign_id": "23851573276890033",
      "name": "FB_CL_AB_BEER_직장인상황_금주대체_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "55000",
      "lifetime_budget": "0",
      "budget_remaining": "55000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-18T13:00:32+0900",
      "end_time": "2022-08-23T13:00:32+0900",
      "created_time": "2022-08-17T18:52:15+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851573392330033",
      "account_id": "1462607070849777",
      "campaign_id": "23851573276890033",
      "name": "FB_CL_AB_BEER_직장인상황_자기관리_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "55000",
      "lifetime_budget": "0",
      "budget_remaining": "55000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-18T13:00:32+0900",
      "end_time": "2022-08-23T13:00:32+0900",
      "created_time": "2022-08-17T18:50:19+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851573388170033",
      "account_id": "1462607070849777",
      "campaign_id": "23851573276890033",
      "name": "FB_CL_AB_BEER_직장인상황_다음날출근_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "55000",
      "lifetime_budget": "0",
      "budget_remaining": "55000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-18T13:00:05+0900",
      "end_time": "2022-08-23T13:00:05+0900",
      "created_time": "2022-08-17T18:49:32+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851573371970033",
      "account_id": "1462607070849777",
      "campaign_id": "23851573276890033",
      "name": "FB_CL_AB_BEER_직장인상황_업무스트레스_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "55000",
      "lifetime_budget": "0",
      "budget_remaining": "55000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-18T13:00:32+0900",
      "end_time": "2022-08-23T13:00:32+0900",
      "created_time": "2022-08-17T18:48:47+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851571716660033",
      "account_id": "1462607070849777",
      "campaign_id": "23851226910130033",
      "name": "FB_CL_main_2144_USP_220817",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-17T14:28:51+0900",
      "created_time": "2022-08-17T14:28:50+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851534956740033",
      "account_id": "1462607070849777",
      "campaign_id": "23851534793050033",
      "name": "FB_CL_AB_BEER_탄산수_제품키워드_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-16T00:00:20+0900",
      "end_time": "2022-08-19T23:59:20+0900",
      "created_time": "2022-08-12T16:49:48+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851534793100033",
      "account_id": "1462607070849777",
      "campaign_id": "23851534793050033",
      "name": "FB_CL_AB_BEER_인싸템_제품키워드_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-16T00:00:20+0900",
      "end_time": "2022-08-19T23:59:20+0900",
      "created_time": "2022-08-12T16:48:19+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851508360700033",
      "account_id": "1462607070849777",
      "campaign_id": "23851226910130033",
      "name": "FB_CL_main_1844_220907",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-09T18:52:06+0900",
      "created_time": "2022-08-09T18:52:06+0900",
      "updated_time": "2022-09-07T19:19:44+0900"
    },
    {
      "id": "23851508184860033",
      "account_id": "1462607070849777",
      "campaign_id": "23851507945490033",
      "name": "FB_CL_AB_BEER_반샷_패키지_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-09T20:00:58+0900",
      "end_time": "2022-08-14T23:59:58+0900",
      "created_time": "2022-08-09T18:35:53+0900",
      "updated_time": "2022-08-18T18:29:10+0900"
    },
    {
      "id": "23851508142840033",
      "account_id": "1462607070849777",
      "campaign_id": "23851507945490033",
      "name": "FB_CL_AB_BEER_영상_패키지_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-09T20:00:58+0900",
      "created_time": "2022-08-09T18:31:47+0900",
      "updated_time": "2022-08-22T17:53:49+0900"
    },
    {
      "id": "23851507945520033",
      "account_id": "1462607070849777",
      "campaign_id": "23851507945490033",
      "name": "FB_CL_AB_BEER_풀샷_패키지_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-09T20:00:58+0900",
      "end_time": "2022-08-14T23:59:58+0900",
      "created_time": "2022-08-09T18:30:14+0900",
      "updated_time": "2022-08-18T18:29:11+0900"
    },
    {
      "id": "23851507915830033",
      "account_id": "1462607070849777",
      "campaign_id": "23851507811590033",
      "name": "FB_CL_AB_BEER_직장인_타겟_220805",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-09T18:17:36+0900",
      "end_time": "2022-08-14T23:59:49+0900",
      "created_time": "2022-08-09T18:17:36+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851507843100033",
      "account_id": "1462607070849777",
      "campaign_id": "23851507811590033",
      "name": "FB_CL_AB_BEER_20대_타겟_220805",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-09T18:12:09+0900",
      "end_time": "2022-08-14T23:59:49+0900",
      "created_time": "2022-08-09T18:12:09+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851507830130033",
      "account_id": "1462607070849777",
      "campaign_id": "23851507811590033",
      "name": "FB_CL_AB_BEER_MZ세대_타겟_220801",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-09T18:09:44+0900",
      "end_time": "2022-08-14T23:59:49+0900",
      "created_time": "2022-08-09T18:09:44+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851507811620033",
      "account_id": "1462607070849777",
      "campaign_id": "23851507811590033",
      "name": "FB_CL_AB_BEER_알쓰_타겟_220801",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-09T18:07:35+0900",
      "end_time": "2022-08-14T23:59:35+0900",
      "created_time": "2022-08-09T18:07:35+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851506987790033",
      "account_id": "1462607070849777",
      "campaign_id": "23851066922260033",
      "name": "FB_CL_best_2144_탄산랜딩(맥주소재)_220809",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-09T16:33:48+0900",
      "created_time": "2022-08-09T16:33:48+0900",
      "updated_time": "2022-08-30T16:44:16+0900"
    },
    {
      "id": "23851457589890033",
      "account_id": "1462607070849777",
      "campaign_id": "23851278625560033",
      "name": "FB_CL_트래픽_탄산_1844_220803",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "LANDING_PAGE_VIEWS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-03T17:11:50+0900",
      "created_time": "2022-08-03T17:11:50+0900",
      "updated_time": "2022-12-08T03:08:51+0900"
    },
    {
      "id": "23851457531420033",
      "account_id": "1462607070849777",
      "campaign_id": "23851066922260033",
      "name": "FB_CL_best_1844_탄산랜딩_220803",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-03T17:08:01+0900",
      "created_time": "2022-08-03T17:08:01+0900",
      "updated_time": "2022-08-29T15:57:43+0900"
    },
    {
      "id": "23851440507860033",
      "account_id": "1462607070849777",
      "campaign_id": "23851226910130033",
      "name": "FB_CL_test4_beer_price_220801",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-01T17:52:07+0900",
      "created_time": "2022-08-01T17:52:07+0900",
      "updated_time": "2022-08-12T16:29:05+0900"
    },
    {
      "id": "23851439003890033",
      "account_id": "1462607070849777",
      "campaign_id": "23851438940400033",
      "name": "FB_CL_AB_CR_BEER_가격X_220801",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-01T14:30:29+0900",
      "created_time": "2022-08-01T14:30:29+0900",
      "updated_time": "2022-11-02T01:45:58+0900"
    },
    {
      "id": "23851438940420033",
      "account_id": "1462607070849777",
      "campaign_id": "23851438940400033",
      "name": "FB_CL_AB_CR_BEER_가격O_220801",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-08-01T14:22:25+0900",
      "created_time": "2022-08-01T14:22:25+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851290977740033",
      "account_id": "1462607070849777",
      "campaign_id": "23851290832340033",
      "name": "FB_CL_AB_CR_CAR_체험단",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-18T00:00:40+0900",
      "end_time": "2022-07-21T23:59:40+0900",
      "created_time": "2022-07-15T00:46:33+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851290939880033",
      "account_id": "1462607070849777",
      "campaign_id": "23851290832340033",
      "name": "FB_CL_AB_CR_CAR_연출컷",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-18T00:00:40+0900",
      "end_time": "2022-07-21T23:59:40+0900",
      "created_time": "2022-07-15T00:44:22+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851290832960033",
      "account_id": "1462607070849777",
      "campaign_id": "23851290832340033",
      "name": "FB_CL_AB_CR_CAR_스톡컷",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-18T00:00:40+0900",
      "end_time": "2022-07-21T23:59:40+0900",
      "created_time": "2022-07-15T00:43:20+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851285574770033",
      "account_id": "1462607070849777",
      "campaign_id": "23851066922260033",
      "name": "FB_CL_best_golf_220714",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-14T14:08:24+0900",
      "created_time": "2022-07-14T14:08:24+0900",
      "updated_time": "2022-07-22T14:09:32+0900"
    },
    {
      "id": "23851284686760033",
      "account_id": "1462607070849777",
      "campaign_id": "23851226910130033",
      "name": "FB_CL_test3_2144_beer_220714",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-14T11:28:17+0900",
      "created_time": "2022-07-14T11:28:17+0900",
      "updated_time": "2022-08-08T18:56:23+0900"
    },
    {
      "id": "23851278625630033",
      "account_id": "1462607070849777",
      "campaign_id": "23851278625560033",
      "name": "FB_CL_TR_test_1844_220713",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "1323",
      "lifetime_budget": "0",
      "budget_remaining": "1323",
      "optimization_goal": "LANDING_PAGE_VIEWS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-13T19:15:00+0900",
      "created_time": "2022-07-13T19:15:00+0900",
      "updated_time": "2022-11-22T01:15:28+0900"
    },
    {
      "id": "23851266075090033",
      "account_id": "1462607070849777",
      "campaign_id": "23851226910130033",
      "name": "FB_CL_test2_all_220712",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-12T16:58:37+0900",
      "created_time": "2022-07-12T16:58:37+0900",
      "updated_time": "2022-08-08T18:56:17+0900"
    },
    {
      "id": "23851266040200033",
      "account_id": "1462607070849777",
      "campaign_id": "23851066922260033",
      "name": "FB_CL_best_1844_220712",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-12T14:52:37+0900",
      "created_time": "2022-07-12T14:52:37+0900",
      "updated_time": "2022-08-08T18:49:03+0900"
    },
    {
      "id": "23851226910210033",
      "account_id": "1462607070849777",
      "campaign_id": "23851226910130033",
      "name": "FB_CL_test1_demo_220707",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-07T16:44:52+0900",
      "created_time": "2022-07-07T16:44:51+0900",
      "updated_time": "2022-08-05T19:32:15+0900"
    },
    {
      "id": "23851198652240033",
      "account_id": "1462607070849777",
      "campaign_id": "23851198102830033",
      "name": "FB_CL_AB_CR_3+1_이번주까지만",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-04T16:19:04+0900",
      "end_time": "2022-07-11T09:00:04+0900",
      "created_time": "2022-07-04T16:19:04+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851198153920033",
      "account_id": "1462607070849777",
      "campaign_id": "23851198102830033",
      "name": "FB_CL_AB_CR_3+1_기간없음",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-04T14:58:46+0900",
      "end_time": "2022-07-11T09:00:46+0900",
      "created_time": "2022-07-04T14:58:46+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851198145810033",
      "account_id": "1462607070849777",
      "campaign_id": "23851198102830033",
      "name": "FB_CL_AB_CR_3+1_기간한정혜택",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-04T14:56:35+0900",
      "end_time": "2022-07-11T09:00:35+0900",
      "created_time": "2022-07-04T14:56:35+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851198102850033",
      "account_id": "1462607070849777",
      "campaign_id": "23851198102830033",
      "name": "FB_CL_AB_CR_3+1_7월11일",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-04T14:55:58+0900",
      "end_time": "2022-07-11T09:00:58+0900",
      "created_time": "2022-07-04T14:55:58+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851198060210033",
      "account_id": "1462607070849777",
      "campaign_id": "23850960316200033",
      "name": "FB_CL_test2_demo_220704",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-04T14:39:36+0900",
      "created_time": "2022-07-04T14:39:36+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851181460030033",
      "account_id": "1462607070849777",
      "campaign_id": "23851181263630033",
      "name": "FB_CL_AB_CR_bus_220704",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-04T00:00:08+0900",
      "end_time": "2022-07-11T00:00:08+0900",
      "created_time": "2022-07-01T17:54:51+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851181455970033",
      "account_id": "1462607070849777",
      "campaign_id": "23851181263630033",
      "name": "FB_CL_AB_CR_car_220704",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-04T00:00:08+0900",
      "end_time": "2022-07-11T00:00:08+0900",
      "created_time": "2022-07-01T17:54:16+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851181450730033",
      "account_id": "1462607070849777",
      "campaign_id": "23851181263630033",
      "name": "FB_CL_AB_CR_subway_220704",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-04T00:00:08+0900",
      "end_time": "2022-07-11T00:00:08+0900",
      "created_time": "2022-07-01T17:53:43+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851181263720033",
      "account_id": "1462607070849777",
      "campaign_id": "23851181263630033",
      "name": "FB_CL_AB_CR_bicycle_220704",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-04T00:00:08+0900",
      "end_time": "2022-07-11T00:00:08+0900",
      "created_time": "2022-07-01T17:47:49+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851179941190033",
      "account_id": "1462607070849777",
      "campaign_id": "23850960316200033",
      "name": "FB_CL_test2_demo_220701",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-01T13:50:42+0900",
      "created_time": "2022-07-01T13:50:42+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851178978450033",
      "account_id": "1462607070849777",
      "campaign_id": "23851178932420033",
      "name": "FB_CL_AB_page_220630",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-01T10:26:44+0900",
      "end_time": "2022-07-08T10:15:55+0900",
      "created_time": "2022-07-01T10:26:44+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851178932440033",
      "account_id": "1462607070849777",
      "campaign_id": "23851178932420033",
      "name": "FB_CL_AB_brand_220630",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-07-01T10:25:34+0900",
      "end_time": "2022-07-08T10:15:55+0900",
      "created_time": "2022-07-01T10:25:34+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851162573160033",
      "account_id": "1462607070849777",
      "campaign_id": "23851146230010033",
      "name": "FB_CL_AB_2534_220629",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-29T14:07:39+0900",
      "created_time": "2022-06-29T14:07:39+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851153222890033",
      "account_id": "1462607070849777",
      "campaign_id": "23851153222700033",
      "name": "FB_CL_ABO_re_220628",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "25000",
      "lifetime_budget": "0",
      "budget_remaining": "25000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-28T12:03:24+0900",
      "created_time": "2022-06-28T12:03:24+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851146721120033",
      "account_id": "1462607070849777",
      "campaign_id": "23851146230010033",
      "name": "FB_CL_AB_4554_220627",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-27T17:42:11+0900",
      "created_time": "2022-06-27T17:42:11+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851146721110033",
      "account_id": "1462607070849777",
      "campaign_id": "23851146230010033",
      "name": "FB_CL_AB_2534_220627",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-27T17:42:18+0900",
      "created_time": "2022-06-27T17:42:18+0900",
      "updated_time": "2022-06-29T11:34:52+0900"
    },
    {
      "id": "23851146721090033",
      "account_id": "1462607070849777",
      "campaign_id": "23851146230010033",
      "name": "FB_CL_AB_3544_220627",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-27T17:42:07+0900",
      "created_time": "2022-06-27T17:42:07+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851146230030033",
      "account_id": "1462607070849777",
      "campaign_id": "23851146230010033",
      "name": "FB_CL_AB_1824_220627",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-27T17:24:33+0900",
      "created_time": "2022-06-27T17:24:33+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851127360270033",
      "account_id": "1462607070849777",
      "campaign_id": "23851127360240033",
      "name": "FB_C_CBO_demo_AB_220624_골라담기 X",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-27T00:00:45+0900",
      "end_time": "2022-07-03T23:59:00+0900",
      "created_time": "2022-06-24T13:30:50+0900",
      "updated_time": "2022-11-02T01:45:58+0900"
    },
    {
      "id": "23851127360260033",
      "account_id": "1462607070849777",
      "campaign_id": "23851127360240033",
      "name": "FB_C_CBO_demo_AB_220624_골라담기 有",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-27T00:00:45+0900",
      "end_time": "2022-07-03T23:59:00+0900",
      "created_time": "2022-06-24T13:28:57+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851121998930033",
      "account_id": "1462607070849777",
      "campaign_id": "23851121998870033",
      "name": "[클룹] 220623_3+1 이벤트_AB테스트_의류",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-23T19:16:55+0900",
      "created_time": "2022-06-23T19:16:55+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23851121998920033",
      "account_id": "1462607070849777",
      "campaign_id": "23851121998870033",
      "name": "[클룹] 220623_3+1 이벤트_AB테스트_음식",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-23T19:17:08+0900",
      "created_time": "2022-06-23T19:17:08+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23851121998910033",
      "account_id": "1462607070849777",
      "campaign_id": "23851121998870033",
      "name": "[클룹] 220623_3+1 이벤트_AB테스트_미디어",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-23T19:16:49+0900",
      "created_time": "2022-06-23T19:16:49+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23851121998850033",
      "account_id": "1462607070849777",
      "campaign_id": "23851121998870033",
      "name": "[클룹] 220623_3+1 이벤트_AB테스트_화장품",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-23T19:17:00+0900",
      "created_time": "2022-06-23T19:17:00+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23851121970950033",
      "account_id": "1462607070849777",
      "campaign_id": "23851121900210033",
      "name": "[클룹] 3+1 이벤트_AB테스트_타겟_2534_F",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-23T18:57:01+0900",
      "created_time": "2022-06-23T18:57:01+0900",
      "updated_time": "2023-09-12T11:57:29+0900"
    },
    {
      "id": "23851121970930033",
      "account_id": "1462607070849777",
      "campaign_id": "23851121900210033",
      "name": "[클룹] 3+1 이벤트_AB테스트_타겟_2534_M",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-23T18:56:56+0900",
      "created_time": "2022-06-23T18:56:56+0900",
      "updated_time": "2023-09-12T11:57:09+0900"
    },
    {
      "id": "23851121970920033",
      "account_id": "1462607070849777",
      "campaign_id": "23851121900210033",
      "name": "[클룹] 3+1 이벤트_AB테스트_타겟_1824_M",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-23T18:56:50+0900",
      "created_time": "2022-06-23T18:56:50+0900",
      "updated_time": "2023-09-12T11:57:09+0900"
    },
    {
      "id": "23851121900250033",
      "account_id": "1462607070849777",
      "campaign_id": "23851121900210033",
      "name": "[클룹] 3+1 이벤트_AB테스트_타겟_1824_F",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-23T18:51:48+0900",
      "created_time": "2022-06-23T18:51:48+0900",
      "updated_time": "2023-09-12T11:57:09+0900"
    },
    {
      "id": "23851112473710033",
      "account_id": "1462607070849777",
      "campaign_id": "23851112394150033",
      "name": "FB_CL_ABO_demo_test_220622_새지않는",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-22T17:29:51+0900",
      "created_time": "2022-06-22T17:29:51+0900",
      "updated_time": "2023-09-12T11:57:20+0900"
    },
    {
      "id": "23851112473700033",
      "account_id": "1462607070849777",
      "campaign_id": "23851112394150033",
      "name": "FB_CL_ABO_demo_test_220622_위생적",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-22T17:28:32+0900",
      "created_time": "2022-06-22T17:28:32+0900",
      "updated_time": "2023-09-12T11:57:09+0900"
    },
    {
      "id": "23851112456390033",
      "account_id": "1462607070849777",
      "campaign_id": "23851112394150033",
      "name": "FB_CL_ABO_demo_test_220622_탄산지속",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-22T17:27:55+0900",
      "created_time": "2022-06-22T17:27:55+0900",
      "updated_time": "2023-09-12T11:57:09+0900"
    },
    {
      "id": "23851112394340033",
      "account_id": "1462607070849777",
      "campaign_id": "23851112394150033",
      "name": "FB_CL_ABO_demo_test_220622_향보존",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "100000",
      "lifetime_budget": "0",
      "budget_remaining": "100000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-22T17:25:52+0900",
      "created_time": "2022-06-22T17:25:52+0900",
      "updated_time": "2023-09-12T11:57:09+0900"
    },
    {
      "id": "23851111618690033",
      "account_id": "1462607070849777",
      "campaign_id": "23851090420790033",
      "name": "FB_CL_ABO_demo_1834_AB_220622_프로모션워딩테스트_증정무배(상세페이지v)_연령 변경",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "1000000",
      "lifetime_budget": "0",
      "budget_remaining": "1000000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-22T15:49:56+0900",
      "created_time": "2022-06-22T15:49:56+0900",
      "updated_time": "2022-06-23T12:36:51+0900"
    },
    {
      "id": "23851096501300033",
      "account_id": "1462607070849777",
      "campaign_id": "23851096435170033",
      "name": "FB_CL_ABO_demo_1865_AB_220620_사운드테스트_오래짜릿소재_소리제거",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-20T19:49:33+0900",
      "created_time": "2022-06-20T19:49:33+0900",
      "updated_time": "2023-09-12T11:57:09+0900"
    },
    {
      "id": "23851096435270033",
      "account_id": "1462607070849777",
      "campaign_id": "23851096435170033",
      "name": "FB_CL_ABO_demo_1865_AB_220620_사운드테스트_오래짜릿소재_소리有",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "150000",
      "lifetime_budget": "0",
      "budget_remaining": "150000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-20T19:47:26+0900",
      "created_time": "2022-06-20T19:47:26+0900",
      "updated_time": "2023-09-12T11:57:02+0900"
    },
    {
      "id": "23851090420810033",
      "account_id": "1462607070849777",
      "campaign_id": "23851090420790033",
      "name": "FB_CL_ABO_demo_1844_AB_220620_프로모션워딩테스트_3+1(상세페이지v)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "630000",
      "lifetime_budget": "0",
      "budget_remaining": "630000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-20T00:00:03+0900",
      "created_time": "2022-06-19T22:49:09+0900",
      "updated_time": "2022-06-22T15:45:28+0900"
    },
    {
      "id": "23851090420770033",
      "account_id": "1462607070849777",
      "campaign_id": "23851090420790033",
      "name": "FB_CL_ABO_demo_1844_AB_220620_프로모션워딩테스트_증정무배(상세페이지v)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "1000000",
      "lifetime_budget": "0",
      "budget_remaining": "1000000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-20T00:00:03+0900",
      "created_time": "2022-06-19T22:49:09+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851090396650033",
      "account_id": "1462607070849777",
      "campaign_id": "23851090185210033",
      "name": "FB_CL_ABO_demo_1844_AB_220620_프로모션워딩테스트_3+1(브랜드필름v)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "630000",
      "lifetime_budget": "0",
      "budget_remaining": "630000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-20T00:00:03+0900",
      "created_time": "2022-06-19T22:43:49+0900",
      "updated_time": "2022-06-22T15:45:34+0900"
    },
    {
      "id": "23851090185230033",
      "account_id": "1462607070849777",
      "campaign_id": "23851090185210033",
      "name": "FB_CL_ABO_demo_1844_AB_220620_프로모션워딩테스트_증정무배(브랜드필름v)",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "630000",
      "lifetime_budget": "0",
      "budget_remaining": "630000",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-20T00:00:03+0900",
      "created_time": "2022-06-19T22:40:19+0900",
      "updated_time": "2022-06-22T15:45:37+0900"
    },
    {
      "id": "23851067101750033",
      "account_id": "1462607070849777",
      "campaign_id": "23851066922260033",
      "name": "FB_CL_best 승급_demo_220616",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-16T17:51:24+0900",
      "created_time": "2022-06-16T17:51:24+0900",
      "updated_time": "2022-08-08T18:47:49+0900"
    },
    {
      "id": "23851067098990033",
      "account_id": "1462607070849777",
      "campaign_id": "23851066922260033",
      "name": "FB_CL_CBO_demo_220614_샤인머스켓AB테스트 우수 소재 - 사본",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-16T16:58:34+0900",
      "end_time": "2022-07-06T16:00:34+0900",
      "created_time": "2022-06-16T16:58:34+0900",
      "updated_time": "2022-07-06T16:34:51+0900"
    },
    {
      "id": "23851067098980033",
      "account_id": "1462607070849777",
      "campaign_id": "23851066922260033",
      "name": "FB_CL_CBO_demo_220614_복숭아AB테스트 우수 소재 - 사본",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-16T16:58:34+0900",
      "end_time": "2022-07-06T16:00:34+0900",
      "created_time": "2022-06-16T16:58:34+0900",
      "updated_time": "2022-07-06T16:34:42+0900"
    },
    {
      "id": "23851049732500033",
      "account_id": "1462607070849777",
      "campaign_id": "23850998279620033",
      "name": "FB_CL_CBO_demo_220614_복숭아AB테스트 우수 소재",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-14T20:48:29+0900",
      "created_time": "2022-06-14T20:48:29+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851049732490033",
      "account_id": "1462607070849777",
      "campaign_id": "23850998279620033",
      "name": "FB_CL_CBO_demo_220614_샤인머스켓AB테스트 우수 소재",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-14T20:47:25+0900",
      "created_time": "2022-06-14T20:47:25+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    },
    {
      "id": "23851001167020033",
      "account_id": "1462607070849777",
      "campaign_id": "23851000999950033",
      "name": "FB_CL_ABO_demo_AB_220608_레몬스파클링워터",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-08T19:42:25+0900",
      "created_time": "2022-06-08T19:42:25+0900",
      "updated_time": "2022-06-14T12:27:21+0900"
    },
    {
      "id": "23851001152600033",
      "account_id": "1462607070849777",
      "campaign_id": "23851000999950033",
      "name": "FB_CL_ABO_demo_AB_220608_샤인머스켓스파클링워터",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-08T19:40:48+0900",
      "created_time": "2022-06-08T19:40:48+0900",
      "updated_time": "2022-06-14T12:27:23+0900"
    },
    {
      "id": "23851001137470033",
      "account_id": "1462607070849777",
      "campaign_id": "23851000999950033",
      "name": "FB_CL_ABO_demo_AB_220608_애플워터",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-08T19:39:07+0900",
      "created_time": "2022-06-08T19:39:07+0900",
      "updated_time": "2022-06-14T12:27:23+0900"
    },
    {
      "id": "23851000999970033",
      "account_id": "1462607070849777",
      "campaign_id": "23851000999950033",
      "name": "FB_CL_ABO_demo_AB_220608_복숭아",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "daily_budget": "50000",
      "lifetime_budget": "0",
      "budget_remaining": "50000",
      "optimization_goal": "LINK_CLICKS",
      "billing_event": "IMPRESSIONS",
      "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-08T19:37:03+0900",
      "created_time": "2022-06-08T19:37:03+0900",
      "updated_time": "2022-06-14T12:27:25+0900"
    },
    {
      "id": "23850960316250033",
      "account_id": "1462607070849777",
      "campaign_id": "23850960316200033",
      "name": "FB_CL_test1_demo",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "budget_remaining": "0",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "billing_event": "IMPRESSIONS",
      "attribution_spec": [
        {
          "event_type": "CLICK_THROUGH",
          "window_days": 7
        },
        {
          "event_type": "VIEW_THROUGH",
          "window_days": 1
        }
      ],
      "start_time": "2022-06-03T19:29:05+0900",
      "created_time": "2022-06-03T19:29:05+0900",
      "updated_time": "2023-03-03T05:08:35+0900"
    }
  ],
  "paging": {
    "cursors": {
      "before": "QVFIU1pUX1o4bGRFd21WazY2U21fdHJKaTNjdjJJNk4xUEUwQV9kcEJrd29WdUxvdW5ybzZAtOTBPdENILUllRjd1QjAZD",
      "after": "QVFIUzZAtYkRaWlVpWnZAfbFQ1S0Q1OWxrYTdxVEo1MDA0amN5QkltUDYxSlNTRGF2ZAy16TDJMRnRteXhpbWViN2ctUUwZD"
    }
  }
}
```

## 6-a. Ads 조회 (creative ID만)

https://graph.facebook.com/v25.0/act_1462607070849777/ads?fields=id,account_id,adset_id,campaign_id,name,status,effective_status,creative{id},created_time,updated_time&filtering=[{"field":"effective_status","operator":"IN","value":["ACTIVE","PAUSED"]}]&limit=200&access_token={TOKEN}

```json
{
  "data": [
    {
      "id": "120243816092490034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260319_FB_CL_CLAF_PUR_ALL_V_APPLE_aggro_mat-usp_picnic_lhs",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "26625414560384345"
      },
      "created_time": "2026-03-19T17:11:47+0900",
      "updated_time": "2026-03-25T14:22:51+0900"
    },
    {
      "id": "120244049027860034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260325_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_aggro_usp-sale_real100_psh",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1597584184692602"
      },
      "created_time": "2026-03-25T10:41:27+0900",
      "updated_time": "2026-03-25T13:32:20+0900"
    },
    {
      "id": "120244048156540034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260325_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_new_promo-mat_flv8_ksy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2362593310887969"
      },
      "created_time": "2026-03-25T10:00:49+0900",
      "updated_time": "2026-03-25T13:32:01+0900"
    },
    {
      "id": "120244048679660034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "260324_FB_CL_CLAG_PUR_CVMX_ALL_I_100won_aggro_benefit-new_see1002_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2199018097593927"
      },
      "created_time": "2026-03-25T10:24:44+0900",
      "updated_time": "2026-03-25T13:27:19+0900"
    },
    {
      "id": "120244048038570034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "260325_FB_CL_CLAG_PUR_CVMX_ALL_V_100won_husband_mat-sale_mangojuice_ksy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "821518730288331"
      },
      "created_time": "2026-03-25T09:53:12+0900",
      "updated_time": "2026-03-25T13:27:17+0900"
    },
    {
      "id": "120244048644260034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "260324_FB_CL_CLAG_PUR_CVMX_ALL_V_100won_usp_fizz-mat_wall_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1820943145977291"
      },
      "created_time": "2026-03-25T10:23:05+0900",
      "updated_time": "2026-03-25T13:27:14+0900"
    },
    {
      "id": "120244047935350034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "260325_FB_CL_CLAG_PUR_CVMX_ALL_I_100won_fruit_100won-mat_mango100_ksy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "4388279548071035"
      },
      "created_time": "2026-03-25T09:48:15+0900",
      "updated_time": "2026-03-25T13:27:12+0900"
    },
    {
      "id": "120244048995100034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "260325_FB_CL_CLAG_PUR_CVMX_ALL_I_100won_promo_new-fruit_mango100_psh",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1384062880072627"
      },
      "created_time": "2026-03-25T10:38:30+0900",
      "updated_time": "2026-03-25T13:27:09+0900"
    },
    {
      "id": "120244048454180034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "260323_FB_CL_CLAG_PUR_CVMX_ALL_I_100won_aggro_benefit-urgency_newhere_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1955294598416060"
      },
      "created_time": "2026-03-25T10:16:00+0900",
      "updated_time": "2026-03-25T13:27:01+0900"
    },
    {
      "id": "120244047944280034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "260325_FB_CL_CLAG_PUR_TCPA_NEW_I_100won_fruit_100won-mat_mango100_ksy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "951754230548011"
      },
      "created_time": "2026-03-25T09:49:18+0900",
      "updated_time": "2026-03-25T13:24:12+0900"
    },
    {
      "id": "120244048046330034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "260325_FB_CL_CLAG_PUR_TCPA_NEW_V_100won_husband_mat-sale_mangojuice_ksy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "887301337672821"
      },
      "created_time": "2026-03-25T09:55:32+0900",
      "updated_time": "2026-03-25T13:24:08+0900"
    },
    {
      "id": "120244048782060034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "260323_FB_CL_CLAG_PUR_TCPA_NEW_I_100won_aggro_benefit-urgency_newhere_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1916723458950968"
      },
      "created_time": "2026-03-25T10:27:30+0900",
      "updated_time": "2026-03-25T13:24:06+0900"
    },
    {
      "id": "120244048823960034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "260324_FB_CL_CLAG_PUR_TCPA_NEW_I_100won_aggro_benefit-new_see1002_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2020049508867073"
      },
      "created_time": "2026-03-25T10:30:11+0900",
      "updated_time": "2026-03-25T13:23:58+0900"
    },
    {
      "id": "120244049007030034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "260325_FB_CL_CLAG_PUR_TCPA_NEW_I_100won_promo_new-fruit_mango100_psh",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1701616264540403"
      },
      "created_time": "2026-03-25T10:39:53+0900",
      "updated_time": "2026-03-25T13:23:54+0900"
    },
    {
      "id": "120244048816780034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "260324_FB_CL_CLAG_PUR_TCPA_NEW_V_100won_usp_fizz-mat_wall_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1291933692858817"
      },
      "created_time": "2026-03-25T10:29:20+0900",
      "updated_time": "2026-03-25T13:23:13+0900"
    },
    {
      "id": "120244047762660034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "260325_FB_CL_CLAG_PUR_TCPA_NEW_I_regular_fruit_mat-sale_newmango_ksy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1791345268492789"
      },
      "created_time": "2026-03-25T09:35:44+0900",
      "updated_time": "2026-03-25T13:21:20+0900"
    },
    {
      "id": "120244048998630034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "260325_FB_CL_CLAC_PUR_TCPA_NEW_V_regular_usp_new-mat_matzip_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "25207333332276426"
      },
      "created_time": "2026-03-25T10:38:46+0900",
      "updated_time": "2026-03-25T13:21:17+0900"
    },
    {
      "id": "120244047926390034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "260325_FB_CL_CLAG_PUR_TCPA_NEW_V_regular_fruit_reaction-mat_mangocrazy_ksy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "934282282902882"
      },
      "created_time": "2026-03-25T09:47:25+0900",
      "updated_time": "2026-03-25T13:21:16+0900"
    },
    {
      "id": "120244048572960034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "260319_FB_CL_CLAC_PUR_TCPA_NEW_I_regular_usp_diet-snack_rizz_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1819943585365888"
      },
      "created_time": "2026-03-25T10:20:14+0900",
      "updated_time": "2026-03-25T13:21:13+0900"
    },
    {
      "id": "120244048989900034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "260325_FB_CL_CLAG_PUR_TCPA_NEW_V_regular_usp_replacement-zero_jelly_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "914612471423837"
      },
      "created_time": "2026-03-25T10:37:51+0900",
      "updated_time": "2026-03-25T13:21:10+0900"
    },
    {
      "id": "120244048825540034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "260324_FB_CL_CLAC_PUR_TCPA_NEW_V_regular_aggro_diet-snack_fizz_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "961751736537763"
      },
      "created_time": "2026-03-25T10:30:09+0900",
      "updated_time": "2026-03-25T13:21:05+0900"
    },
    {
      "id": "120244048971980034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "260325_FB_CL_CLAG_PUR_TCPA_NEW_I_regular_usp_replacement-sale_mangodissert_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2036859976910696"
      },
      "created_time": "2026-03-25T10:35:53+0900",
      "updated_time": "2026-03-25T13:21:04+0900"
    },
    {
      "id": "120244048791280034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "260324_FB_CL_CLAC_PUR_TCPA_NEW_I_regular_aggro_diet-snack_stomach_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "908743488451439"
      },
      "created_time": "2026-03-25T10:27:45+0900",
      "updated_time": "2026-03-25T13:20:55+0900"
    },
    {
      "id": "120244048442320034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "260319_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_usp_diet-snack_rizz_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1422778786199719"
      },
      "created_time": "2026-03-25T10:19:38+0900",
      "updated_time": "2026-03-25T13:19:46+0900"
    },
    {
      "id": "120244048883610034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "260325_FB_CL_CLAG_PUR_CVMX_ALL_V_regular_usp_replacement-zero_jelly_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "3605646559578401"
      },
      "created_time": "2026-03-25T10:33:56+0900",
      "updated_time": "2026-03-25T13:19:43+0900"
    },
    {
      "id": "120244048914530034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "260325_FB_CL_CLAC_PUR_CVMX_ALL_V_regular_usp_new-mat_matzip_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "4273760052901171"
      },
      "created_time": "2026-03-25T10:34:46+0900",
      "updated_time": "2026-03-25T13:19:42+0900"
    },
    {
      "id": "120244048678310034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "260324_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_aggro_diet-snack_stomach_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1459315275672394"
      },
      "created_time": "2026-03-25T10:27:05+0900",
      "updated_time": "2026-03-25T13:19:39+0900"
    },
    {
      "id": "120244047919280034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "260325_FB_CL_CLAG_PUR_CVMX_ALL_V_regular_fruit_reaction-mat_mangocrazy_ksy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1897458754285360"
      },
      "created_time": "2026-03-25T09:46:35+0900",
      "updated_time": "2026-03-25T13:19:34+0900"
    },
    {
      "id": "120244047704860034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "260325_FB_CL_CLAG_PUR_CVMX_ALL_I_regular_fruit_mat-sale_newmango_ksy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1290693479647306"
      },
      "created_time": "2026-03-25T09:34:13+0900",
      "updated_time": "2026-03-25T13:19:32+0900"
    },
    {
      "id": "120244048850240034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "260325_FB_CL_CLAG_PUR_CVMX_ALL_I_regular_usp_replacement-sale_mangodissert_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1589954138904219"
      },
      "created_time": "2026-03-25T10:31:25+0900",
      "updated_time": "2026-03-25T13:19:28+0900"
    },
    {
      "id": "120244048810800034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "260324_FB_CL_CLAC_PUR_CVMX_ALL_V_regular_aggro_diet-snack_fizz_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1417183776345322"
      },
      "created_time": "2026-03-25T10:29:35+0900",
      "updated_time": "2026-03-25T13:19:19+0900"
    },
    {
      "id": "120244047999200034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "🥭260325_FB_CL_CLAG_PUR_TCPA_NEW_I_100won_magazine_new-promo_best100_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1629541848387209"
      },
      "created_time": "2026-03-25T09:50:47+0900",
      "updated_time": "2026-03-25T12:03:28+0900"
    },
    {
      "id": "120244048029440034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "🥭260325_FB_CL_CLAG_PUR_TCPA_NEW_V_100won_aggro_fruit-branding_mangozikwon_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2320905108320916"
      },
      "created_time": "2026-03-25T09:52:23+0900",
      "updated_time": "2026-03-25T12:03:15+0900"
    },
    {
      "id": "120244047970320034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "🥭260325_FB_CL_CLAG_PUR_CVMX_ALL_I_100won_magazine_new-promo_best100_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "952947240525449"
      },
      "created_time": "2026-03-25T09:50:12+0900",
      "updated_time": "2026-03-25T11:44:08+0900"
    },
    {
      "id": "120244048629000034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "🥭260324_FB_CL_CLAG_PUR_CVMX_ALL_V_100won_fruit_mat-zero_inzung_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "995914750083525"
      },
      "created_time": "2026-03-25T10:21:58+0900",
      "updated_time": "2026-03-25T11:35:28+0900"
    },
    {
      "id": "120244048718960034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_usp_mat-sale_matnextmat_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "931880356470546"
      },
      "created_time": "2026-03-25T10:26:46+0900",
      "updated_time": "2026-03-25T11:29:10+0900"
    },
    {
      "id": "120244048837390034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_voc_new-sale_mangomania_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1639411807398896"
      },
      "created_time": "2026-03-25T10:31:30+0900",
      "updated_time": "2026-03-25T11:27:34+0900"
    },
    {
      "id": "120244048983890034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_CVMX_ALL_I_100won_urgency_usp-sale_now100_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1987683612041266"
      },
      "created_time": "2026-03-25T10:37:22+0900",
      "updated_time": "2026-03-25T11:24:43+0900"
    },
    {
      "id": "120244048810640034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_TCPA_NEW_I_regular_usp_mat-sale_matnextmat_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1719278532391154"
      },
      "created_time": "2026-03-25T10:29:09+0900",
      "updated_time": "2026-03-25T11:21:41+0900"
    },
    {
      "id": "120244048864800034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_TCPA_NEW_I_regular_voc_new-sale_mangomania_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "26834601112793162"
      },
      "created_time": "2026-03-25T10:32:51+0900",
      "updated_time": "2026-03-25T11:20:06+0900"
    },
    {
      "id": "120244048662750034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "🚨260319_FB_CL_CLAC_PUR_TCPA_NEW_I_regular_voc_sour-pregnancy_percent_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1983434949265215"
      },
      "created_time": "2026-03-25T10:23:53+0900",
      "updated_time": "2026-03-25T10:59:37+0900"
    },
    {
      "id": "120244048611050034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "🚨260319_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_voc_sour-pregnancy_percent_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "775463682025014"
      },
      "created_time": "2026-03-25T10:23:00+0900",
      "updated_time": "2026-03-25T10:58:27+0900"
    },
    {
      "id": "120244048807510034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "🥭260324_FB_CL_CLAG_PUR_TCPA_NEW_V_100won_fruit_mat-zero_inzung_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "922054017284196"
      },
      "created_time": "2026-03-25T10:28:29+0900",
      "updated_time": "2026-03-25T10:50:21+0900"
    },
    {
      "id": "120244048742010034",
      "account_id": "1462607070849777",
      "adset_id": "120244025096420034",
      "campaign_id": "120244025096410034",
      "name": "🥭260323_FB_CL_CLAG_PUR_TCPA_NEW_I_100won_new_benefit-fruit_sky_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1970905383520709"
      },
      "created_time": "2026-03-25T10:26:35+0900",
      "updated_time": "2026-03-25T10:50:08+0900"
    },
    {
      "id": "120244048442470034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "🥭260323_FB_CL_CLAG_PUR_CVMX_ALL_I_100won_new_benefit-fruit_sky_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2159961901431637"
      },
      "created_time": "2026-03-25T10:14:41+0900",
      "updated_time": "2026-03-25T10:49:25+0900"
    },
    {
      "id": "120244048982340034",
      "account_id": "1462607070849777",
      "adset_id": "120244022579140034",
      "campaign_id": "120244022579130034",
      "name": "🚨260325_FB_CL_CLAC_PUR_TCPA_NEW_I_regular_usp_zero-new_lowsuger_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1257071133067611"
      },
      "created_time": "2026-03-25T10:36:51+0900",
      "updated_time": "2026-03-25T10:48:57+0900"
    },
    {
      "id": "120244048871780034",
      "account_id": "1462607070849777",
      "adset_id": "120244018711520034",
      "campaign_id": "120244018711530034",
      "name": "🚨260325_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_usp_zero-new_lowsuger_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1977695793176451"
      },
      "created_time": "2026-03-25T10:33:08+0900",
      "updated_time": "2026-03-25T10:48:16+0900"
    },
    {
      "id": "120244047939060034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_ALL_I_regular_promo_new-fruit_mango100_psh - 사본",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1291037839550699"
      },
      "created_time": "2026-03-25T09:55:39+0900",
      "updated_time": "2026-03-25T10:03:33+0900"
    },
    {
      "id": "120244048019860034",
      "account_id": "1462607070849777",
      "adset_id": "120244025452560034",
      "campaign_id": "120244025452570034",
      "name": "🥭260325_FB_CL_CLAG_PUR_CVMX_ALL_V_100won_aggro_fruit-branding_mangozikwon_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1596287171661833"
      },
      "created_time": "2026-03-25T09:51:46+0900",
      "updated_time": "2026-03-25T10:00:11+0900"
    },
    {
      "id": "120244047392020034",
      "account_id": "1462607070849777",
      "adset_id": "120212196796050034",
      "campaign_id": "120212196715260034",
      "name": "🚨260324_FB_CL_CLAM_PUR_ALL_V_100won_induction_aggro-mat_throw2_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "25870117122670492"
      },
      "created_time": "2026-03-25T09:04:04+0900",
      "updated_time": "2026-03-25T09:51:51+0900"
    },
    {
      "id": "120244047905790034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_ALL_I_regular_promo_new-fruit_mango100_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1087262773604971"
      },
      "created_time": "2026-03-25T09:48:13+0900",
      "updated_time": "2026-03-25T09:51:02+0900"
    },
    {
      "id": "120244047784900034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_ALL_I_regular_urgency_usp-sale_now100_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "920611833937450"
      },
      "created_time": "2026-03-25T09:43:38+0900",
      "updated_time": "2026-03-25T09:46:08+0900"
    },
    {
      "id": "120244047755150034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_ALL_I_regular_aggro_mat-use_sorry100_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2027839111449215"
      },
      "created_time": "2026-03-25T09:38:08+0900",
      "updated_time": "2026-03-25T09:40:44+0900"
    },
    {
      "id": "120244047728030034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭 260325_FB_CL_CLAC_PUR_ALL_I_regular_voc_new-sale_mangomania_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1307099354658484"
      },
      "created_time": "2026-03-25T09:33:16+0900",
      "updated_time": "2026-03-25T09:36:53+0900"
    },
    {
      "id": "120244047695140034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭🥭260325_FB_CL_CLAG_PUR_ALL_V_regular_usp_replacement-zero_jelly_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1578908623225416"
      },
      "created_time": "2026-03-25T09:25:22+0900",
      "updated_time": "2026-03-25T09:33:08+0900"
    },
    {
      "id": "120244047440790034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭🥭260325_FB_CL_CLAG_PUR_ALL_I_regular_usp_replacement-sale_mangodissert_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2095901571254891"
      },
      "created_time": "2026-03-25T09:17:42+0900",
      "updated_time": "2026-03-25T09:24:36+0900"
    },
    {
      "id": "120244047340920034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭🥭260324_FB_CL_CLAG_PUR_ALL_V_100won_usp_fizz-mat_wall_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "948772957507883"
      },
      "created_time": "2026-03-25T08:57:30+0900",
      "updated_time": "2026-03-25T09:05:19+0900"
    },
    {
      "id": "120244047207220034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭260324_FB_CL_CLAG_PUR_ALL_V_100won_fruit_mat-zero_inzung_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1679408550175864"
      },
      "created_time": "2026-03-25T08:55:14+0900",
      "updated_time": "2026-03-25T09:03:02+0900"
    },
    {
      "id": "120244047029480034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭260323_FB_CL_CLAG_PUR_ALL_I_100won_new_benefit-fruit_sky_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "920286417525351"
      },
      "created_time": "2026-03-25T08:38:55+0900",
      "updated_time": "2026-03-25T08:42:41+0900"
    },
    {
      "id": "120244046946440034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭🥭260323_FB_CL_CLAG_PUR_ALL_I_100won_aggro_benefit-urgency_newhere_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1723662958795069"
      },
      "created_time": "2026-03-25T08:35:00+0900",
      "updated_time": "2026-03-25T08:37:39+0900"
    },
    {
      "id": "120244014731540034",
      "account_id": "1462607070849777",
      "adset_id": "120212196796050034",
      "campaign_id": "120212196715260034",
      "name": "🚨🚨260324_FB_CL_CLALL_PUR_ALL_V_regular_new_promo-mat_flv8_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "914637151192494"
      },
      "created_time": "2026-03-24T17:13:33+0900",
      "updated_time": "2026-03-24T17:22:31+0900"
    },
    {
      "id": "120244014389170034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭🥭260324_FB_CL_CLAG_PUR_ALL_V_100won_husband_mat-sale_mangojuice_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1621716565750652"
      },
      "created_time": "2026-03-24T17:10:23+0900",
      "updated_time": "2026-03-24T17:18:19+0900"
    },
    {
      "id": "120244014209930034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭260319_FB_CL_CLAG_PUR_ALL_V_100won_aggro_fruit-branding_mangozikwon_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1579613823119090"
      },
      "created_time": "2026-03-24T17:07:28+0900",
      "updated_time": "2026-03-24T17:13:26+0900"
    },
    {
      "id": "120244014128020034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭🥭260318_FB_CL_CLAG_PUR_ALL_V_regular_fruit_reaction-mat_mangocrazy_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "749449661438573"
      },
      "created_time": "2026-03-24T17:02:14+0900",
      "updated_time": "2026-03-24T17:12:52+0900"
    },
    {
      "id": "120244014040480034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭260318_FB_CL_CLAG_PUR_ALL_I_100won_magazine_new-promo_best100_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1937271014333412"
      },
      "created_time": "2026-03-24T17:00:45+0900",
      "updated_time": "2026-03-24T17:03:24+0900"
    },
    {
      "id": "120243775163050034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭🥭260317_FB_CL_CLAG_PUR_ALL_I_regular_fruit_mat-sale_newmango_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1398266225434550"
      },
      "created_time": "2026-03-18T13:49:23+0900",
      "updated_time": "2026-03-24T17:02:00+0900"
    },
    {
      "id": "120244013469960034",
      "account_id": "1462607070849777",
      "adset_id": "120243775134110034",
      "campaign_id": "120212196715260034",
      "name": "🥭🥭260317_FB_CL_CLAG_PUR_ALL_I_100won_fruit_100won-mat_mango100_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "897204026633117"
      },
      "created_time": "2026-03-24T16:56:26+0900",
      "updated_time": "2026-03-24T17:00:07+0900"
    },
    {
      "id": "120243552434280034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260312_FB_CL_CLAF_PUR_ALL_V_APPLE_promo_fiber-benefit_boxpaper_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2261539411043317"
      },
      "created_time": "2026-03-12T18:11:34+0900",
      "updated_time": "2026-03-21T18:09:58+0900"
    },
    {
      "id": "120240169383200034",
      "account_id": "1462607070849777",
      "adset_id": "120232543449840034",
      "campaign_id": "120232543449810034",
      "name": "260223_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_aggro_painpoint-coupang_usp_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2004618707121765"
      },
      "created_time": "2025-12-12T17:21:35+0900",
      "updated_time": "2026-03-20T15:39:50+0900"
    },
    {
      "id": "120243815685060034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "🪙🪙260212_FB_CL_CLAM_PUR_TROAS_ALL_V_100won_reaction_fizz-mat_praise_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1486146813223315"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:34:00+0900"
    },
    {
      "id": "120243815684910034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "🪙🪙260212_FB_CL_CLAM_PUR_TROAS_ALL_V_100won_gif_benefit-bulky_boxtobox_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1415381053948716"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:33:52+0900"
    },
    {
      "id": "120243815684990034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "🪙🪙260211_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_bulky_benefit-urgency_luckyvicky_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2168122914018873"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:33:31+0900"
    },
    {
      "id": "120243815685030034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "🪙🪙260212_FB_CL_CLAM_PUR_TROAS_ALL_V_100won_induction_aggro-man_throw_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "918831964314786"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:33:00+0900"
    },
    {
      "id": "120243815684980034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "260317_FB_CL_CLAC_PUR_TROAS_ALL_I_100won_aggro_benefit-sale_onlyhere_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "910815755165977"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:31:20+0900"
    },
    {
      "id": "120243815685000034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "260212_FB_CL_CLAM_PUR_TROAS_ALL_I_100won_aggro_urgency-benefit_see100_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1134400555423141"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:30:36+0900"
    },
    {
      "id": "120243815685020034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "🪙🪙260318_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_usp_mat-sale_acvs_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1656001595416437"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:30:16+0900"
    },
    {
      "id": "120243815684950034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "260318_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_aggro_benefit-mat_notyet_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "27113954524873586"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:30:03+0900"
    },
    {
      "id": "120243815553560034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "🪙🪙260212_FB_CL_CLAM_PUR_TCPA_ALL_V_100won_reaction_fizz-mat_praise_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1450984310061027"
      },
      "created_time": "2026-03-19T16:59:39+0900",
      "updated_time": "2026-03-19T17:28:51+0900"
    },
    {
      "id": "120243815553600034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "🪙260316_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_gif_timer-benefit_papercut2_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "718031727968266"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:28:38+0900"
    },
    {
      "id": "120243815684940034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "260211_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_aggro_benefit-mat_johnber_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "895596926644022"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:28:06+0900"
    },
    {
      "id": "120243815685070034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "🪙260212_FB_CL_CLAM_PUR_TROAS_ALL_V_100won_urgency_timer-benefit_comelink_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2424027708099442"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:28:04+0900"
    },
    {
      "id": "120243815685010034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "🪙260316_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_gif_timer-benefit_papercut2_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1483076856553495"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:27:04+0900"
    },
    {
      "id": "120243815553650034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "🪙260212_FB_CL_CLAM_PUR_TCPA_ALL_V_100won_urgency_timer-benefit_comelink_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "956119540169854"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:26:57+0900"
    },
    {
      "id": "120243815685040034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "🪙260212_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_urgency_timer-aggro_papercut_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "918503054384666"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:25:47+0900"
    },
    {
      "id": "120243815553670034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "🪙260212_FB_CL_CLAM_PUR_TCPA_ALL_V_100won_induction_aggro-man_throw_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1996160761275182"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:25:38+0900"
    },
    {
      "id": "120243815553580034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "🪙🪙260318_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_usp_mat-sale_acvs_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1294095539288110"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:25:26+0900"
    },
    {
      "id": "120243815684920034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "260211_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_urgency_benefit-bulky_takeaway_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "908799475333979"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:25:03+0900"
    },
    {
      "id": "120243815553530034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "260317_FB_CL_CLAC_PUR_TCPA_ALL_I_100won_bulky_branding-benefit_branindst_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1549807989451550"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:24:20+0900"
    },
    {
      "id": "120243815684970034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "260211_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_meme_benefit-refreshment_seyeon_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2616741122045365"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:24:18+0900"
    },
    {
      "id": "120243815685050034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "260212_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_gif_aggro-benefit_whynow_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1600659327813993"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:24:00+0900"
    },
    {
      "id": "120243815684960034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "260317_FB_CL_CLAC_PUR_TROAS_ALL_I_100won_bulky_branding-benefit_branindst_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "859871180400977"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:23:41+0900"
    },
    {
      "id": "120243815553520034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "260211_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_aggro_benefit-mat_johnber_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1453064992944020"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:23:32+0900"
    },
    {
      "id": "120243815553660034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "🪙260212_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_urgency_timer-aggro_papercut_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1451638146667265"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:23:19+0900"
    },
    {
      "id": "120243815553550034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "🪙🪙260211_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_bulky_benefit-urgency_luckyvicky_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "954634490233722"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:22:40+0900"
    },
    {
      "id": "120243815553630034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "260317_FB_CL_CLAC_PUR_TCPA_ALL_I_100won_aggro_benefit-sale_onlyhere_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1964586447465538"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:22:19+0900"
    },
    {
      "id": "120243815684930034",
      "account_id": "1462607070849777",
      "adset_id": "120243791949610034",
      "campaign_id": "120237810449230034",
      "name": "260211_FB_CL_CLAC_PUR_TROAS_ALL_V_100won_aggro_react-benefit_drinking_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1457304629208841"
      },
      "created_time": "2026-03-19T17:00:35+0900",
      "updated_time": "2026-03-19T17:22:05+0900"
    },
    {
      "id": "120243815553620034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "🪙🪙260212_FB_CL_CLAM_PUR_TCPA_ALL_V_100won_gif_benefit-bulky_boxtobox_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1471413851352334"
      },
      "created_time": "2026-03-19T16:59:39+0900",
      "updated_time": "2026-03-19T17:21:44+0900"
    },
    {
      "id": "120243815553590034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "260212_FB_CL_CLAM_PUR_TCPA_ALL_I_100won_aggro_urgency-benefit_see100_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2758579561157331"
      },
      "created_time": "2026-03-19T16:59:39+0900",
      "updated_time": "2026-03-19T17:21:31+0900"
    },
    {
      "id": "120243815553510034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "260318_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_aggro_benefit-mat_notyet_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "908661425122262"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:21:21+0900"
    },
    {
      "id": "120243815553610034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "260211_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_urgency_benefit-bulky_takeaway_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2141117303348485"
      },
      "created_time": "2026-03-19T16:59:39+0900",
      "updated_time": "2026-03-19T17:20:28+0900"
    },
    {
      "id": "120243815553640034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "260211_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_meme_benefit-refreshment_seyeon_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2227313187672541"
      },
      "created_time": "2026-03-19T16:59:38+0900",
      "updated_time": "2026-03-19T17:19:40+0900"
    },
    {
      "id": "120243815553540034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "260211_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_aggro_react-benefit_drinking_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "26613858364864404"
      },
      "created_time": "2026-03-19T16:59:39+0900",
      "updated_time": "2026-03-19T17:18:04+0900"
    },
    {
      "id": "120243815553570034",
      "account_id": "1462607070849777",
      "adset_id": "120243791870810034",
      "campaign_id": "120237810795460034",
      "name": "260212_FB_CL_CLAC_PUR_TCPA_ALL_V_100won_gif_aggro-benefit_whynow_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "939877225399542"
      },
      "created_time": "2026-03-19T16:59:39+0900",
      "updated_time": "2026-03-19T17:16:39+0900"
    },
    {
      "id": "120242633539940034",
      "account_id": "1462607070849777",
      "adset_id": "120237810795480034",
      "campaign_id": "120237810795460034",
      "name": "260219_FB_CL_CLAC_PUR_TCPA_ALL_I_regular_meme_percent-bulky_newwhere_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "769517799285165"
      },
      "created_time": "2026-02-19T14:32:47+0900",
      "updated_time": "2026-03-19T14:46:51+0900"
    },
    {
      "id": "120241607713430034",
      "account_id": "1462607070849777",
      "adset_id": "120232543449840034",
      "campaign_id": "120232543449810034",
      "name": "260223_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_bulky_box-ppp_applebox_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "824880163204534"
      },
      "created_time": "2026-01-21T11:01:14+0900",
      "updated_time": "2026-03-19T14:44:15+0900"
    },
    {
      "id": "120243809009940034",
      "account_id": "1462607070849777",
      "adset_id": "120232543449840034",
      "campaign_id": "120232543449810034",
      "name": "🚨260319_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_promo_urgency-ppp_inha_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1199407818934837"
      },
      "created_time": "2026-03-19T12:21:45+0900",
      "updated_time": "2026-03-19T14:44:13+0900"
    },
    {
      "id": "120237866317600034",
      "account_id": "1462607070849777",
      "adset_id": "120237810765700034",
      "campaign_id": "120237810449230034",
      "name": "260219_FB_CL_CLAM_PUR_TROAS_ALL_V_regular_husband_react-usp_surprise_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1249793393965846"
      },
      "created_time": "2025-10-28T13:32:49+0900",
      "updated_time": "2026-03-19T14:43:35+0900"
    },
    {
      "id": "120241608360060034",
      "account_id": "1462607070849777",
      "adset_id": "120232543449840034",
      "campaign_id": "120232543449810034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_V_regular_usp_zero-ppp_calories_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2332043767302417"
      },
      "created_time": "2026-01-21T11:31:32+0900",
      "updated_time": "2026-03-19T14:42:45+0900"
    },
    {
      "id": "120242633695480034",
      "account_id": "1462607070849777",
      "adset_id": "120237810765700034",
      "campaign_id": "120237810449230034",
      "name": "260219_FB_CL_CLAC_PUR_TROAS_ALL_I_regular_meme_percent-bulky_newwhere_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1268673511854487"
      },
      "created_time": "2026-02-19T14:38:11+0900",
      "updated_time": "2026-03-19T14:42:44+0900"
    },
    {
      "id": "120237866340690034",
      "account_id": "1462607070849777",
      "adset_id": "120237810765700034",
      "campaign_id": "120237810449230034",
      "name": "260219_FB_CL_CLAC_PUR_TROAS_ALL_I_regular_usp_mat-sale_tok_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1869071147075694"
      },
      "created_time": "2025-10-28T13:44:18+0900",
      "updated_time": "2026-03-19T14:42:32+0900"
    },
    {
      "id": "120242633539950034",
      "account_id": "1462607070849777",
      "adset_id": "120237810795480034",
      "campaign_id": "120237810795460034",
      "name": "260219_FB_CL_CLAC_PUR_TCPA_ALL_V_regular_gif_secret-percent_appleboy63_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1315284033981998"
      },
      "created_time": "2026-02-19T14:33:12+0900",
      "updated_time": "2026-03-19T14:42:20+0900"
    },
    {
      "id": "120237861793810034",
      "account_id": "1462607070849777",
      "adset_id": "120237810795480034",
      "campaign_id": "120237810795460034",
      "name": "260219_FB_CL_CLAC_PUR_TCPA_ALL_I_regular_usp_mat-sale_tok_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1470526764574267"
      },
      "created_time": "2025-10-28T12:24:27+0900",
      "updated_time": "2026-03-19T14:42:18+0900"
    },
    {
      "id": "120242633695460034",
      "account_id": "1462607070849777",
      "adset_id": "120237810765700034",
      "campaign_id": "120237810449230034",
      "name": "260219_FB_CL_CLAC_PUR_TROAS_ALL_V_regular_food_pairing-fizz_husband_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "4490183297973577"
      },
      "created_time": "2026-02-19T14:36:46+0900",
      "updated_time": "2026-03-19T14:42:12+0900"
    },
    {
      "id": "120242633539930034",
      "account_id": "1462607070849777",
      "adset_id": "120237810795480034",
      "campaign_id": "120237810795460034",
      "name": "260219_FB_CL_CLAC_PUR_TCPA_ALL_V_regular_food_pairing-fizz_husband_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1294214272602072"
      },
      "created_time": "2026-02-19T14:32:07+0900",
      "updated_time": "2026-03-19T14:41:17+0900"
    },
    {
      "id": "120241861545830034",
      "account_id": "1462607070849777",
      "adset_id": "120237810765700034",
      "campaign_id": "120237810449230034",
      "name": "260219_FB_CL_CLAM_PUR_TROAS_ALL_V_regular_usp_sugar-mom_momsugar_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "4309816519233459"
      },
      "created_time": "2026-01-28T13:45:28+0900",
      "updated_time": "2026-03-19T14:40:24+0900"
    },
    {
      "id": "120242633695470034",
      "account_id": "1462607070849777",
      "adset_id": "120237810765700034",
      "campaign_id": "120237810449230034",
      "name": "260219_FB_CL_CLAC_PUR_TROAS_ALL_V_regular_gif_secret-percent_appleboy63_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "925702180156502"
      },
      "created_time": "2026-02-19T14:37:14+0900",
      "updated_time": "2026-03-19T14:35:58+0900"
    },
    {
      "id": "120241861475460034",
      "account_id": "1462607070849777",
      "adset_id": "120237810765700034",
      "campaign_id": "120237810449230034",
      "name": "260219_FB_CL_CLAM_PUR_TROAS_ALL_V_regular_usp_fizz-ppp_michoinare_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1622480462216501"
      },
      "created_time": "2026-01-28T13:37:47+0900",
      "updated_time": "2026-03-19T14:32:36+0900"
    },
    {
      "id": "120241907556610034",
      "account_id": "1462607070849777",
      "adset_id": "120241907555160034",
      "campaign_id": "120241907554900034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_V_96pick_nego_react-coupang_asmr_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1578351903472225"
      },
      "created_time": "2026-01-29T13:28:43+0900",
      "updated_time": "2026-03-19T14:30:24+0900"
    },
    {
      "id": "120237869540940034",
      "account_id": "1462607070849777",
      "adset_id": "120237810765700034",
      "campaign_id": "120237810449230034",
      "name": "251028_FB_CLAC_all_promo_sale_750hokyeong_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1193816712733942"
      },
      "created_time": "2025-10-28T15:45:36+0900",
      "updated_time": "2026-03-19T14:28:40+0900"
    },
    {
      "id": "120242145960310034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260319_FB_CL_CLAF_PUR_ALL_I_regular_usp_fiber-simplicity_routine_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2123567491823023"
      },
      "created_time": "2026-02-04T20:22:56+0900",
      "updated_time": "2026-03-19T10:42:09+0900"
    },
    {
      "id": "120243790810300034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260316_FB_CL_CLAF_PUR_ALL_I_regular_promo_ppp-usp_realapple_psh",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "905295965812319"
      },
      "created_time": "2026-03-18T22:11:53+0900",
      "updated_time": "2026-03-19T10:42:01+0900"
    },
    {
      "id": "120243552580640034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260312_FB_CL_CLAF_PUR_ALL_V_APPLE_aggro_benefit-fiber_girlplus_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2123715665112761"
      },
      "created_time": "2026-03-12T18:15:35+0900",
      "updated_time": "2026-03-19T10:41:57+0900"
    },
    {
      "id": "120243790810310034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260316_FB_CL_CLAF_PUR_ALL_V_regular_induction_react-fiber_oncebox_psh",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "789414720892843"
      },
      "created_time": "2026-03-18T22:11:53+0900",
      "updated_time": "2026-03-19T10:41:50+0900"
    },
    {
      "id": "120243448684570034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260223_FB_CL_CLAF_PUR_ALL_I_APPLE_bulky_sale-benefit_boxbottle_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1734063990906221"
      },
      "created_time": "2026-03-10T09:40:33+0900",
      "updated_time": "2026-03-19T10:41:43+0900"
    },
    {
      "id": "120242420595330034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_I_regular_new_function-usp_food_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1637254137543047"
      },
      "created_time": "2026-02-12T17:32:57+0900",
      "updated_time": "2026-03-19T10:41:38+0900"
    },
    {
      "id": "120243791307470034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260318_FB_CL_CLAF_PUR_ALL_V_APPLE_usp_sugar-fizz_nosugar_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "951758907547683"
      },
      "created_time": "2026-03-18T22:33:43+0900",
      "updated_time": "2026-03-19T10:41:31+0900"
    },
    {
      "id": "120243552220690034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260312_FB_CL_CLAF_PUR_ALL_V_APPLE_reaction_fiber-benefit_boyphone_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "928434916438109"
      },
      "created_time": "2026-03-12T18:02:29+0900",
      "updated_time": "2026-03-19T10:41:25+0900"
    },
    {
      "id": "120242420563950034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "🔥 260219_FB_CL_CLAF_PUR_ALL_I_regular_magazine_benefit-original_applebox_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1595740311698351"
      },
      "created_time": "2026-02-12T17:28:57+0900",
      "updated_time": "2026-03-18T23:13:56+0900"
    },
    {
      "id": "120241913382610034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "🔥 260219_FB_CL_CLAF_PUR_ALL_V_regular_fruit_cloop-new_applehouse_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2834597750228571"
      },
      "created_time": "2026-01-29T16:46:39+0900",
      "updated_time": "2026-03-18T22:41:07+0900"
    },
    {
      "id": "120243449003470034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "(X) 260223_FB_CL_CLAF_PUR_ALL_I_APPLE_aggro_sale-benefit_people_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1485822089837333"
      },
      "created_time": "2026-03-10T09:47:59+0900",
      "updated_time": "2026-03-18T22:40:06+0900"
    },
    {
      "id": "120242420494080034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_I_regular_aggro_benefit-usp_bottlebox_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "822073850931168"
      },
      "created_time": "2026-02-12T17:23:52+0900",
      "updated_time": "2026-03-18T22:08:12+0900"
    },
    {
      "id": "120242176572100034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_V_regular_reaction_sound-usp_mukbang_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1222989059985318"
      },
      "created_time": "2026-02-05T14:50:27+0900",
      "updated_time": "2026-03-18T22:07:53+0900"
    },
    {
      "id": "120241608018310034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_I_regular_new_upgrade-percent_newprice_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "941297481793447"
      },
      "created_time": "2026-01-21T11:14:36+0900",
      "updated_time": "2026-03-18T21:47:37+0900"
    },
    {
      "id": "120241608018330034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_I_regular_new_fiber-percent_newprice_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1376223004502699"
      },
      "created_time": "2026-01-21T11:14:36+0900",
      "updated_time": "2026-03-18T21:47:36+0900"
    },
    {
      "id": "120241608018320034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_I_regular_new_upgrade-ppp_newprice_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1265988352127517"
      },
      "created_time": "2026-01-21T11:14:36+0900",
      "updated_time": "2026-03-18T21:47:28+0900"
    },
    {
      "id": "120243708552860034",
      "account_id": "1462607070849777",
      "adset_id": "120241585337860034",
      "campaign_id": "120212196715260034",
      "name": "🔥🔥 260316_FB_CL_CLAF_PUR_ALL_V_APPLE_induction_react-fiber_oncebox_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1438809078041756"
      },
      "created_time": "2026-03-16T17:22:18+0900",
      "updated_time": "2026-03-18T19:41:23+0900"
    },
    {
      "id": "120243773732530034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260318_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_aggro_benefit-mat_notyet_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1275310577859597"
      },
      "created_time": "2026-03-18T11:31:19+0900",
      "updated_time": "2026-03-18T13:45:54+0900"
    },
    {
      "id": "120243774196320034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260211_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_aggro_benefit-mat_johnber_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "34657497600564492"
      },
      "created_time": "2026-03-18T12:25:21+0900",
      "updated_time": "2026-03-18T13:45:51+0900"
    },
    {
      "id": "120243774205050034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260211_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_aggro_react-benefit_drinking_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2717264378635327"
      },
      "created_time": "2026-03-18T12:27:34+0900",
      "updated_time": "2026-03-18T13:45:46+0900"
    },
    {
      "id": "120243741024500034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260317_FB_CL_CLAC_PUR_CVMX_ALL_I_100won_bulky_branding-benefit_branindst_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2562880480781513"
      },
      "created_time": "2026-03-17T15:05:29+0900",
      "updated_time": "2026-03-18T13:45:42+0900"
    },
    {
      "id": "120243774025000034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260211_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_urgency_benefit-bulky_takeaway_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2766862360359095"
      },
      "created_time": "2026-03-18T12:09:18+0900",
      "updated_time": "2026-03-18T13:45:40+0900"
    },
    {
      "id": "120243740997230034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260317_FB_CL_CLAC_PUR_CVMX_ALL_I_100won_aggro_benefit-sale_onlyhere_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1135992115331147"
      },
      "created_time": "2026-03-17T15:03:37+0900",
      "updated_time": "2026-03-18T13:45:37+0900"
    },
    {
      "id": "120243706995470034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260212_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_gif_aggro-benefit_whynow_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "2135289960571897"
      },
      "created_time": "2026-03-16T16:36:14+0900",
      "updated_time": "2026-03-18T13:45:34+0900"
    },
    {
      "id": "120243774170720034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260211_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_meme_benefit-refreshment_seyeon_jjy",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "933751609202151"
      },
      "created_time": "2026-03-18T12:21:13+0900",
      "updated_time": "2026-03-18T13:45:31+0900"
    },
    {
      "id": "120243706116890034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "260212_FB_CL_CLAM_PUR_CVMX_ALL_I_100won_aggro_urgency-benefit_see100_nr",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1161380819301721"
      },
      "created_time": "2026-03-16T15:55:29+0900",
      "updated_time": "2026-03-18T13:45:29+0900"
    },
    {
      "id": "120243774161020034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "🪙🪙260211_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_bulky_benefit-urgency_luckyvicky_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2015298956063002"
      },
      "created_time": "2026-03-18T12:19:24+0900",
      "updated_time": "2026-03-18T12:28:21+0900"
    },
    {
      "id": "120243773806830034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "🪙🪙260318_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_usp_mat-sale_acvs_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "946789424361064"
      },
      "created_time": "2026-03-18T11:44:12+0900",
      "updated_time": "2026-03-18T11:52:58+0900"
    },
    {
      "id": "120241907556580034",
      "account_id": "1462607070849777",
      "adset_id": "120241907555160034",
      "campaign_id": "120241907554900034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_I_96pick_bulky_box-ppp_4box_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "26353535934263499"
      },
      "created_time": "2026-01-29T13:28:43+0900",
      "updated_time": "2026-03-17T17:20:12+0900"
    },
    {
      "id": "120243740937000034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "🪙260316_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_gif_timer-benefit_papercut2_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2130636370806945"
      },
      "created_time": "2026-03-17T15:02:05+0900",
      "updated_time": "2026-03-17T15:10:35+0900"
    },
    {
      "id": "120243708860020034",
      "account_id": "1462607070849777",
      "adset_id": "120241585337860034",
      "campaign_id": "120212196715260034",
      "name": "🔥🔥 260316_FB_CL_CLAF_PUR_ALL_I_APPLE_promo_ppp-usp_realapple_psh",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "783971264781612"
      },
      "created_time": "2026-03-17T11:58:31+0900",
      "updated_time": "2026-03-17T12:02:59+0900"
    },
    {
      "id": "120243706845730034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "🪙260212_FB_CL_CLAM_PUR_CVMX_ALL_V_100won_urgency_timer-benefit_comelink_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1269793658441653"
      },
      "created_time": "2026-03-16T16:29:21+0900",
      "updated_time": "2026-03-16T16:45:29+0900"
    },
    {
      "id": "120243706976200034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "🪙260212_FB_CL_CLAC_PUR_CVMX_ALL_V_100won_urgency_timer-aggro_papercut_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1655273078822806"
      },
      "created_time": "2026-03-16T16:34:29+0900",
      "updated_time": "2026-03-16T16:39:18+0900"
    },
    {
      "id": "120243706194510034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "🪙🪙260212_FB_CL_CLAM_PUR_CVMX_ALL_V_100won_reaction_fizz-mat_praise_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "4282249125367194"
      },
      "created_time": "2026-03-16T15:58:31+0900",
      "updated_time": "2026-03-16T16:39:04+0900"
    },
    {
      "id": "120243706724880034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "🪙🪙260212_FB_CL_CLAM_PUR_CVMX_ALL_V_100won_induction_aggro-man_throw_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "4389533307984234"
      },
      "created_time": "2026-03-16T16:23:48+0900",
      "updated_time": "2026-03-16T16:38:53+0900"
    },
    {
      "id": "120243706750230034",
      "account_id": "1462607070849777",
      "adset_id": "120243703163790034",
      "campaign_id": "120232543449810034",
      "name": "🪙🪙260212_FB_CL_CLAM_PUR_CVMX_ALL_V_100won_gif_benefit-bulky_boxtobox_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1265301465525431"
      },
      "created_time": "2026-03-16T16:25:07+0900",
      "updated_time": "2026-03-16T16:38:44+0900"
    },
    {
      "id": "120241607818680034",
      "account_id": "1462607070849777",
      "adset_id": "120232543449840034",
      "campaign_id": "120232543449810034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_V_regular_usp_mat-box_myeongcheol_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1804809700475984"
      },
      "created_time": "2026-01-21T11:06:51+0900",
      "updated_time": "2026-03-15T16:51:23+0900"
    },
    {
      "id": "120243449088350034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260224_FB_CL_CLAF_PUR_ALL_I_APPLE_bulky_benefit-box_boxdouble_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "789091690428222"
      },
      "created_time": "2026-03-10T09:52:11+0900",
      "updated_time": "2026-03-15T00:23:49+0900"
    },
    {
      "id": "120241607723990034",
      "account_id": "1462607070849777",
      "adset_id": "120232543449840034",
      "campaign_id": "120232543449810034",
      "name": "260223_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_bulky_box-ppp_allflavorbox_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1554996845801657"
      },
      "created_time": "2026-01-21T11:02:24+0900",
      "updated_time": "2026-03-14T15:17:04+0900"
    },
    {
      "id": "120241907556630034",
      "account_id": "1462607070849777",
      "adset_id": "120241907555160034",
      "campaign_id": "120241907554900034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_I_96pick_branding_ppp-coupang_salebranding_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1228463878842478"
      },
      "created_time": "2026-01-29T13:28:43+0900",
      "updated_time": "2026-03-14T15:15:34+0900"
    },
    {
      "id": "120241923641710034",
      "account_id": "1462607070849777",
      "adset_id": "120233627908700034",
      "campaign_id": "120233627908660034",
      "name": "260219_FB_CL_CLAC_PUR_ALL_V_96pick_branding_ppp-compare_blackfri_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1218775563719391"
      },
      "created_time": "2026-01-29T21:49:32+0900",
      "updated_time": "2026-03-13T15:45:28+0900"
    },
    {
      "id": "120243449113520034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260224_FB_CL_CLAF_PUR_ALL_V_APPLE_aggro_benefit-usp_1stsale_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1882110175788563"
      },
      "created_time": "2026-03-10T10:01:59+0900",
      "updated_time": "2026-03-13T12:17:08+0900"
    },
    {
      "id": "120241816365490034",
      "account_id": "1462607070849777",
      "adset_id": "120233627908700034",
      "campaign_id": "120233627908660034",
      "name": "260122_FB_CLAC_ALL_reels_aggro_sale_mat_96pick_1s2800_ks",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "838197492589618"
      },
      "created_time": "2026-01-27T09:39:42+0900",
      "updated_time": "2026-03-13T10:38:53+0900"
    },
    {
      "id": "120238031900320034",
      "account_id": "1462607070849777",
      "adset_id": "120233627908700034",
      "campaign_id": "120233627908660034",
      "name": "251030_FB_CLAC_all_reels_promo_lowest_96pick_coupang_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "825230300230449"
      },
      "created_time": "2025-10-31T11:24:51+0900",
      "updated_time": "2026-03-13T10:38:51+0900"
    },
    {
      "id": "120243009966410034",
      "account_id": "1462607070849777",
      "adset_id": "120239348739610034",
      "campaign_id": "120239348739620034",
      "name": "260227_FB_CL_CLAT_PAY_ALL_I_regular_magazine_mat-percent_jejutasty_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1301762951841121"
      },
      "created_time": "2026-02-27T15:28:10+0900",
      "updated_time": "2026-03-13T00:23:31+0900"
    },
    {
      "id": "120243449174040034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260225_FB_CL_CLAF_PUR_ALL_V_APPLE_aggro_benefit-box_comesale_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "886313364232527"
      },
      "created_time": "2026-03-10T10:06:19+0900",
      "updated_time": "2026-03-12T12:25:50+0900"
    },
    {
      "id": "120241907556590034",
      "account_id": "1462607070849777",
      "adset_id": "120241907555160034",
      "campaign_id": "120241907554900034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_V_96pick_aggro_coupang-urgency_find_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1592295282099329"
      },
      "created_time": "2026-01-29T13:28:43+0900",
      "updated_time": "2026-03-12T12:25:10+0900"
    },
    {
      "id": "120242634393150034",
      "account_id": "1462607070849777",
      "adset_id": "120239348739610034",
      "campaign_id": "120239348739620034",
      "name": "260219_FB_CL_CLAT_PAY_ALL_I_regular_usp_mat-urgency_timetodrink_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "3092342380957446"
      },
      "created_time": "2026-02-19T14:47:09+0900",
      "updated_time": "2026-03-12T12:23:59+0900"
    },
    {
      "id": "120242633636210034",
      "account_id": "1462607070849777",
      "adset_id": "120239348739610034",
      "campaign_id": "120239348739620034",
      "name": "260219_FB_CL_CLAT_PAY_ALL_V_regular_usp_mat-story_nono_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1540024853746350"
      },
      "created_time": "2026-02-19T14:34:48+0900",
      "updated_time": "2026-03-12T00:26:31+0900"
    },
    {
      "id": "120242104112980034",
      "account_id": "1462607070849777",
      "adset_id": "120241907555160034",
      "campaign_id": "120241907554900034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_V_96pick_branding_ppp-compare_blackfri_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "887556033899148"
      },
      "created_time": "2026-02-03T18:09:12+0900",
      "updated_time": "2026-03-11T16:54:47+0900"
    },
    {
      "id": "120242629717260034",
      "account_id": "1462607070849777",
      "adset_id": "120239348739610034",
      "campaign_id": "120239348739620034",
      "name": "260219_FB_CL_CLAT_PAY_ALL_I_regular_voc_urgency-sale_notice_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1469183597976096"
      },
      "created_time": "2026-02-19T10:00:15+0900",
      "updated_time": "2026-03-11T14:52:58+0900"
    },
    {
      "id": "120242146029340034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260204_FB_CL_CLAF_PUR_ALL_V_regular_voc_constipation-fiber_jikone_jjy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1555304358860162"
      },
      "created_time": "2026-02-04T20:26:50+0900",
      "updated_time": "2026-03-10T12:24:03+0900"
    },
    {
      "id": "120241913382620034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_I_regular_fruit_review-mat_sunapple02_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1879992149316292"
      },
      "created_time": "2026-01-29T16:46:39+0900",
      "updated_time": "2026-03-10T12:23:49+0900"
    },
    {
      "id": "120241913382640034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_I_regular_fruit_review-mat_sunapple01_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1622390392216947"
      },
      "created_time": "2026-01-29T16:46:39+0900",
      "updated_time": "2026-03-10T12:23:44+0900"
    },
    {
      "id": "120241608018270034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_V_regular_nego_aggro-mat_applefarm_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1889170505139044"
      },
      "created_time": "2026-01-21T11:14:36+0900",
      "updated_time": "2026-03-10T12:23:31+0900"
    },
    {
      "id": "120241608018220034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_V_regular_nego_painpoint-sugar_nosugar_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "783206874349967"
      },
      "created_time": "2026-01-21T11:14:36+0900",
      "updated_time": "2026-03-10T12:23:22+0900"
    },
    {
      "id": "120243448517370034",
      "account_id": "1462607070849777",
      "adset_id": "120212196796050034",
      "campaign_id": "120212196715260034",
      "name": "🍏🍏260310_FB_CL_CLAC_PUR_ALL_V_APPLE_nego_aggro-benefit_onemoreDH_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1239359121667034"
      },
      "created_time": "2026-03-10T08:58:07+0900",
      "updated_time": "2026-03-10T09:06:46+0900"
    },
    {
      "id": "120242320496970034",
      "account_id": "1462607070849777",
      "adset_id": "120237810587370034",
      "campaign_id": "120237810449230034",
      "name": "260219_FB_CL_CLAC_PUR_TROAS_ALL_V_96pick_nego_react-coupang_asmr_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1829702411000330"
      },
      "created_time": "2026-02-09T15:45:50+0900",
      "updated_time": "2026-03-08T17:11:05+0900"
    },
    {
      "id": "120242962843060034",
      "account_id": "1462607070849777",
      "adset_id": "120232543449840034",
      "campaign_id": "120232543449810034",
      "name": "260226_FB_CL_CLAC_PUR_CVMX_ALL_V_regular_reaction_family-ppp_familysteel_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1439459871238875"
      },
      "created_time": "2026-02-26T13:56:04+0900",
      "updated_time": "2026-03-08T17:10:28+0900"
    },
    {
      "id": "120243010052230034",
      "account_id": "1462607070849777",
      "adset_id": "120239348739610034",
      "campaign_id": "120239348739620034",
      "name": "260227_FB_CL_CLAT_PAY_ALL_V_regular_reaction_husband-percent_drinking_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1254233033342672"
      },
      "created_time": "2026-02-27T15:31:18+0900",
      "updated_time": "2026-03-08T17:10:08+0900"
    },
    {
      "id": "120243009023630034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260227_FB_CL_CLAF_PUR_ALL_V_regular_voc_mom-story_momstory_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "917831857501094"
      },
      "created_time": "2026-02-27T14:43:35+0900",
      "updated_time": "2026-03-07T00:22:45+0900"
    },
    {
      "id": "120241608018300034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_V_regular_nego_function-fiber_country_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1629752828062671"
      },
      "created_time": "2026-01-21T11:14:36+0900",
      "updated_time": "2026-03-06T18:37:09+0900"
    },
    {
      "id": "120242629894780034",
      "account_id": "1462607070849777",
      "adset_id": "120239348739610034",
      "campaign_id": "120239348739620034",
      "name": "260219_FB_CL_CLAT_PAY_ALL_V_regular_aggro_price-regular_dogsonhae_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1261772369240702"
      },
      "created_time": "2026-02-19T10:19:28+0900",
      "updated_time": "2026-03-06T18:35:22+0900"
    },
    {
      "id": "120241607370260034",
      "account_id": "1462607070849777",
      "adset_id": "120239348739610034",
      "campaign_id": "120239348739620034",
      "name": "260219_FB_CL_CLAT_PAY_ALL_V_regular_husband_mat-sale_hkhwanta_ksy",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "892247406907995"
      },
      "created_time": "2026-01-21T10:22:08+0900",
      "updated_time": "2026-03-04T23:50:22+0900"
    },
    {
      "id": "120241907556600034",
      "account_id": "1462607070849777",
      "adset_id": "120241907555160034",
      "campaign_id": "120241907554900034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_V_96pick_sound_fizz-new_music_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1955392445363538"
      },
      "created_time": "2026-01-29T13:28:43+0900",
      "updated_time": "2026-03-04T15:25:11+0900"
    },
    {
      "id": "120241861528620034",
      "account_id": "1462607070849777",
      "adset_id": "120237810795480034",
      "campaign_id": "120237810795460034",
      "name": "260219_FB_CL_CLAM_PUR_TCPA_ALL_V_regular_usp_fizz-ppp_michoinare_nr",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1649118323208234"
      },
      "created_time": "2026-01-28T13:44:25+0900",
      "updated_time": "2026-03-04T15:24:04+0900"
    },
    {
      "id": "120242420383360034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_V_regular_employee_timer-benefit_box4_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "2151742408978613"
      },
      "created_time": "2026-02-12T17:20:30+0900",
      "updated_time": "2026-03-04T15:23:21+0900"
    },
    {
      "id": "120243009144830034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260227_FB_CL_CLAF_PUR_ALL_V_regular_voc_fiber-sale_endsalebox_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "832358976562083"
      },
      "created_time": "2026-02-27T14:49:18+0900",
      "updated_time": "2026-03-04T00:23:52+0900"
    },
    {
      "id": "120242176572090034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_V_regular_reaction_fiber-easy_novoice_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1402303421190497"
      },
      "created_time": "2026-02-05T14:50:27+0900",
      "updated_time": "2026-03-03T12:03:38+0900"
    },
    {
      "id": "120242407950770034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_V_regular_reaction_mat-ppp_sister_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1415852849597112"
      },
      "created_time": "2026-02-12T09:42:01+0900",
      "updated_time": "2026-02-28T15:23:58+0900"
    },
    {
      "id": "120242407767660034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_V_regular_aggro_mat-benefit_big_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "992156416807899"
      },
      "created_time": "2026-02-12T09:36:44+0900",
      "updated_time": "2026-02-28T15:23:38+0900"
    },
    {
      "id": "120242176572110034",
      "account_id": "1462607070849777",
      "adset_id": "120241575359460034",
      "campaign_id": "120241575359450034",
      "name": "260219_FB_CL_CLAF_PUR_ALL_V_regular_reaction_fiber-easy_voice_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "26139701245716245"
      },
      "created_time": "2026-02-05T14:50:27+0900",
      "updated_time": "2026-02-27T18:01:55+0900"
    },
    {
      "id": "120241609059400034",
      "account_id": "1462607070849777",
      "adset_id": "120241581800990034",
      "campaign_id": "120241575529700034",
      "name": "260219_FB_CL_CLAF_PUR_CVMX_ALL_I_regular_new_fiber-ppp_newprice_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "901283942752315"
      },
      "created_time": "2026-01-21T12:03:55+0900",
      "updated_time": "2026-02-27T18:01:25+0900"
    },
    {
      "id": "120242631186900034",
      "account_id": "1462607070849777",
      "adset_id": "120232543449840034",
      "campaign_id": "120232543449810034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_V_regular_aggro_6900-box_crazybuy_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "1618180955979653"
      },
      "created_time": "2026-02-19T12:20:14+0900",
      "updated_time": "2026-02-27T00:24:17+0900"
    },
    {
      "id": "120241607744760034",
      "account_id": "1462607070849777",
      "adset_id": "120232543449840034",
      "campaign_id": "120232543449810034",
      "name": "260219_FB_CL_CLAC_PUR_CVMX_ALL_V_regular_aggro_husband-mat_stealhokyeong700_mj",
      "status": "PAUSED",
      "effective_status": "PAUSED",
      "creative": {
        "id": "878672588336064"
      },
      "created_time": "2026-01-21T11:04:02+0900",
      "updated_time": "2026-02-27T00:24:17+0900"
    },
    {
      "id": "120233628420970034",
      "account_id": "1462607070849777",
      "adset_id": "120233627908700034",
      "campaign_id": "120233627908660034",
      "name": "260219_FB_CL_CLAC_PUR_ALL_I_96pick_bulky_box-ppp_4box_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "908148595362411"
      },
      "created_time": "2025-08-11T14:03:27+0900",
      "updated_time": "2026-02-26T14:35:12+0900"
    },
    {
      "id": "120239936165690034",
      "account_id": "1462607070849777",
      "adset_id": "120233627908700034",
      "campaign_id": "120233627908660034",
      "name": "260219_FB_CL_CLAC_PUR_ALL_V_96pick_sound_fizz-new_music_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1653323482331662"
      },
      "created_time": "2025-12-08T12:23:02+0900",
      "updated_time": "2026-02-26T14:33:39+0900"
    },
    {
      "id": "120233628420930034",
      "account_id": "1462607070849777",
      "adset_id": "120233627908700034",
      "campaign_id": "120233627908660034",
      "name": "260219_FB_CL_CLAC_PUR_ALL_I_96pick_branding_sale-percent_lowprice_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1424509295182482"
      },
      "created_time": "2025-08-11T14:03:27+0900",
      "updated_time": "2026-02-26T14:29:22+0900"
    },
    {
      "id": "120234038194190034",
      "account_id": "1462607070849777",
      "adset_id": "120233627908700034",
      "campaign_id": "120233627908660034",
      "name": "260219_FB_CL_CLAC_PUR_ALL_V_96pick_gif_flavor-sale_rotation_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "952398743908350"
      },
      "created_time": "2025-08-18T17:12:41+0900",
      "updated_time": "2026-02-26T14:28:56+0900"
    },
    {
      "id": "120240153216770034",
      "account_id": "1462607070849777",
      "adset_id": "120233627908700034",
      "campaign_id": "120233627908660034",
      "name": "260219_FB_CL_CLAC_PUR_ALL_V_96pick_nego_react-coupang_asmr_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1234608575468134"
      },
      "created_time": "2025-12-12T11:13:37+0900",
      "updated_time": "2026-02-26T14:23:09+0900"
    },
    {
      "id": "120240152947970034",
      "account_id": "1462607070849777",
      "adset_id": "120233627908700034",
      "campaign_id": "120233627908660034",
      "name": "260219_FB_CL_CLAC_PUR_ALL_V_96pick_aggro_coupang-urgency_find_mj",
      "status": "ACTIVE",
      "effective_status": "ACTIVE",
      "creative": {
        "id": "1950193189205800"
      },
      "created_time": "2025-12-12T09:59:30+0900",
      "updated_time": "2026-02-26T14:21:42+0900"
    }
  ],
  "paging": {
    "cursors": {
      "before": "QVFIU2FubnJZAcDdKVFZASckJwZAVNQWmhsTG10X3NmejJDOUpaS2M1bkxrTkJZATWZAEaHh1WnRmMmxUS0NjdGZAvYk5pM0kZD",
      "after": "QVFIU2tKdHFvVW56OENWeVVpeDR1ZA0NZAaVpuZAm9CTFhvOGFwdVBDMXNmMkYzODRIc2hKYmw0d3VhNnF4ckZAkblAxY3YZD"
    },
    "next": "https://graph.facebook.com/v25.0/act_1462607070849777/ads?fields=id,account_id,adset_id,campaign_id,name,status,effective_status,creative{id},created_time,updated_time&filtering=[{%22field%22:%22effective_status%22,%22operator%22:%22IN%22,%22value%22:[%22ACTIVE%22,%22PAUSED%22]}]&limit=200&access_token=EAAQiYuvXOQ4BRMjGFKZCDC0MEjjkSmwn0eKq4uvFyQ7WD1lEWFgX6yf8AQpD1AvWBMpDlPjvqiD3P0ewVtvY9rJiASwcOADaZCV1yPUnvtlcuEXA7P8KSsXZCSr7kM8thl7h7c0B7ZALNnXy6TAiyZBb1xK7H7PZBNZCYtQQKzEGweyUGxkm4Y43niVw2y17QZDZD&after=QVFIU2tKdHFvVW56OENWeVVpeDR1ZA0NZAaVpuZAm9CTFhvOGFwdVBDMXNmMkYzODRIc2hKYmw0d3VhNnF4ckZAkblAxY3YZD"
  }
}
```

## 6-b. Creative 개별 조회 (6-a 응답의 creative.id로 호출)

https://graph.facebook.com/v25.0/{CREATIVE_ID}?fields=id,name,body,title,image_url,image_hash,thumbnail_url,link_url,call_to_action_type,object_story_id,effective_object_story_id,actor_id&access_token={TOKEN}

```json
{
  "id": "1987683612041266",
  "name": "[6개입 100원] 딱! 지금입니다🔥 2026-03-24-cde9ab76f0415b16b136e9b7bd6ede6d",
  "body": "한 박스만 사도! 100원에 드립니다.\n단, 기간 한정 수량 한정이니 지금이 기회예요🙏",
  "title": "[6개입 100원] 딱! 지금입니다🔥",
  "image_url": "https://scontent-ssn1-1.xx.fbcdn.net/v/t45.1600-4/657190100_122104340301026757_5391064136138450697_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=d5bd00&_nc_ohc=wCF3hESk80cQ7kNvwEoutq3&_nc_oc=AdqG8nlEh5VOFGYMICjPy32JRDQwRN8GqiWbo9yjqpArUh4klJJM3EJxTcDOK4SyG7k&_nc_zt=1&_nc_ht=scontent-ssn1-1.xx&edm=AAT1rw8EAAAA&_nc_gid=pUKzzgq38_b1To_-Iep54g&_nc_tpa=Q5bMBQG-lsgKPI7A7vfabzh2x9-CiFIQuZFjAuNIbAJzF3LQC5gmE902IKJdH1095KuKwgQyKj9oDq-kng&oh=00_AfxBdLbXd4nZy8U01agQyq49FtQGZgCMtX9gwfNPuEcDgQ&oe=69C93199",
  "image_hash": "6fc8705269d832bc405afc169d2ea219",
  "thumbnail_url": "https://external-ssn1-1.xx.fbcdn.net/emg1/v/t13/8233894568493695682?url=https%3A%2F%2Fwww.facebook.com%2Fads%2Fimage%2F%3Fd%3DAQJBXL6YQNZ9JmnliD8KsRkF42f9hRbANinkToy8Jhahu5MaTZYna32CzlgQbaRzw4frb15tESglMdasnEx8yA1h0Qp6K05Fj28esZ723K2nBslWLokKn0eImQlrIbqNnnpIy6IMwr-DmHrEQg_pPNT1&fb_obo=1&utld=facebook.com&stp=c0.5000x0.5000f_dst-emg0_p64x64_q75_tt6&edm=AAT1rw8EAAAA&_nc_gid=pUKzzgq38_b1To_-Iep54g&_nc_oc=AdqL5hwzz7n1QJfvs73kl6uLPtKk9yspovhFvjQMG7dFgJEVYtDgFyDhYE89agJcSyI&ccb=13-1&oh=06_Q3-9ASK-r_CnX2sWns0dpSpgW48Lbh6w4M_fKJ2wAPW3x3bv&oe=69C55811&_nc_sid=58080a",
  "call_to_action_type": "SHOP_NOW",
  "effective_object_story_id": "112262015125579_910874365283534",
  "actor_id": "112262015125579"
}
```

## 7. 인사이트 조회 (insights-fetch) — campaign, adset, ad 각 레벨

https://graph.facebook.com/v25.0/act_1462607070849777/insights?fields=account_id,account_name,campaign_id,campaign_name,adset_id,adset_name,ad_id,ad_name,impressions,reach,frequency,clicks,inline_link_clicks,outbound_clicks,spend,cpc,cpm,cpp,ctr,inline_link_click_ctr,cost_per_inline_link_click,cost_per_unique_click,actions,action_values,conversions,conversion_values,cost_per_action_type,cost_per_unique_action_type,purchase_roas,website_purchase_roas,video_play_actions,video_p25_watched_actions,video_p50_watched_actions,video_p75_watched_actions,video_p95_watched_actions,video_p100_watched_actions,video_avg_time_watched_actions,cost_per_thruplay,inline_post_engagement,objective,optimization_goal&level=campaign&time_range={"since":"2026-03-23","until":"2026-03-24"}&time_increment=1&use_unified_attribution_setting=true&limit=500&access_token={TOKEN}

```json
{
  "data": [
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120232543449810034",
      "campaign_name": "FB_애사비소다_미끼_구매_전환값최대화",
      "impressions": "169116",
      "reach": "142355",
      "frequency": "1.187988",
      "clicks": "1691",
      "inline_link_clicks": "1590",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "1590"
        }
      ],
      "spend": "1656165",
      "cpc": "979.399763",
      "cpm": "9793.071028",
      "cpp": "11634.048681",
      "ctr": "0.999905",
      "inline_link_click_ctr": "0.940183",
      "cost_per_inline_link_click": "1041.613208",
      "cost_per_unique_click": "1067.116624",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "45"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "73"
        },
        {
          "action_type": "omni_purchase",
          "value": "73"
        },
        {
          "action_type": "link_click",
          "value": "1590"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "45"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "161"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "115"
        },
        {
          "action_type": "page_engagement",
          "value": "19460"
        },
        {
          "action_type": "purchase",
          "value": "73"
        },
        {
          "action_type": "click_to_call_native_call_placed",
          "value": "3"
        },
        {
          "action_type": "landing_page_view",
          "value": "1418"
        },
        {
          "action_type": "add_to_cart",
          "value": "161"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1418"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1685"
        },
        {
          "action_type": "complete_registration",
          "value": "45"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "161"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "75"
        },
        {
          "action_type": "comment",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "73"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "78"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "73"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1685"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "523"
        },
        {
          "action_type": "post",
          "value": "35"
        },
        {
          "action_type": "view_content",
          "value": "1685"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "9"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "73"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "161"
        },
        {
          "action_type": "post_engagement",
          "value": "19460"
        },
        {
          "action_type": "onsite_conversion.post_unlike",
          "value": "13"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "20"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "115"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "9"
        },
        {
          "action_type": "lead",
          "value": "523"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1685"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "73"
        },
        {
          "action_type": "add_payment_info",
          "value": "75"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "523"
        },
        {
          "action_type": "video_view",
          "value": "17792"
        },
        {
          "action_type": "click_to_call_call_confirm",
          "value": "4"
        },
        {
          "action_type": "call_confirm_grouped",
          "value": "4"
        },
        {
          "action_type": "omni_view_content",
          "value": "1685"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1685"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "161"
        },
        {
          "action_type": "post_reaction",
          "value": "33"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "45"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "115"
        },
        {
          "action_type": "initiate_checkout",
          "value": "115"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "4338297"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "6426100"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "7029000"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "7029000"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "53628100"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "43383"
        },
        {
          "action_type": "omni_view_content",
          "value": "53628100"
        },
        {
          "action_type": "add_to_cart",
          "value": "6426100"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "4338297"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "6426100"
        },
        {
          "action_type": "purchase",
          "value": "4338297"
        },
        {
          "action_type": "view_content",
          "value": "53628100"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "7029000"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "53628100"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "53628100"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "4338297"
        },
        {
          "action_type": "initiate_checkout",
          "value": "7029000"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "6426100"
        },
        {
          "action_type": "omni_purchase",
          "value": "4338297"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "4338297"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "6426100"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "22687.191781"
        },
        {
          "action_type": "omni_purchase",
          "value": "22687.191781"
        },
        {
          "action_type": "initiate_checkout",
          "value": "14401.434783"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "36803.666667"
        },
        {
          "action_type": "omni_view_content",
          "value": "982.88724"
        },
        {
          "action_type": "call_confirm_grouped",
          "value": "414041.25"
        },
        {
          "action_type": "click_to_call_call_confirm",
          "value": "414041.25"
        },
        {
          "action_type": "video_view",
          "value": "93.084813"
        },
        {
          "action_type": "link_click",
          "value": "1041.613208"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "21232.884615"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "3166.66348"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "36803.666667"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "14401.434783"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "22687.191781"
        },
        {
          "action_type": "view_content",
          "value": "982.88724"
        },
        {
          "action_type": "lead",
          "value": "3166.66348"
        },
        {
          "action_type": "post_engagement",
          "value": "85.106115"
        },
        {
          "action_type": "complete_registration",
          "value": "36803.666667"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "982.88724"
        },
        {
          "action_type": "landing_page_view",
          "value": "1167.958392"
        },
        {
          "action_type": "purchase",
          "value": "22687.191781"
        },
        {
          "action_type": "page_engagement",
          "value": "85.106115"
        },
        {
          "action_type": "click_to_call_native_call_placed",
          "value": "552055"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1167.958392"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "14401.434783"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "10286.73913"
        },
        {
          "action_type": "add_to_cart",
          "value": "10286.73913"
        },
        {
          "action_type": "add_payment_info",
          "value": "22082.2"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "link_click",
          "value": "1150.114583"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "2.619484"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "2.619484"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "126630"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "10272"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "5714"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3169"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2157"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1997"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "515.297138"
        }
      ],
      "inline_post_engagement": "19460",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "RETURN_ON_AD_SPEND",
      "date_start": "2026-03-23",
      "date_stop": "2026-03-23"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120233627908660034",
      "campaign_name": "FB_애사비소다_구매_전환수최대화_골라담기",
      "impressions": "140462",
      "reach": "100487",
      "frequency": "1.397813",
      "clicks": "2165",
      "inline_link_clicks": "2277",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "2277"
        }
      ],
      "spend": "1496600",
      "cpc": "691.270208",
      "cpm": "10654.839031",
      "cpp": "14893.468807",
      "ctr": "1.541342",
      "inline_link_click_ctr": "1.621079",
      "cost_per_inline_link_click": "657.268336",
      "cost_per_unique_click": "850.340909",
      "actions": [
        {
          "action_type": "onsite_conversion.total_messaging_connection",
          "value": "1"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "63"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "100"
        },
        {
          "action_type": "omni_purchase",
          "value": "100"
        },
        {
          "action_type": "link_click",
          "value": "2277"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "63"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "190"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "184"
        },
        {
          "action_type": "page_engagement",
          "value": "23202"
        },
        {
          "action_type": "purchase",
          "value": "100"
        },
        {
          "action_type": "landing_page_view",
          "value": "1916"
        },
        {
          "action_type": "add_to_cart",
          "value": "190"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1916"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2730"
        },
        {
          "action_type": "complete_registration",
          "value": "63"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "190"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "63"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "100"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "64"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "100"
        },
        {
          "action_type": "onsite_conversion.messaging_user_depth_2_message_send",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2730"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "499"
        },
        {
          "action_type": "post",
          "value": "24"
        },
        {
          "action_type": "onsite_conversion.post_unsave",
          "value": "3"
        },
        {
          "action_type": "view_content",
          "value": "2730"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "13"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "100"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "190"
        },
        {
          "action_type": "post_engagement",
          "value": "23202"
        },
        {
          "action_type": "onsite_conversion.post_unlike",
          "value": "11"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "16"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "184"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "10"
        },
        {
          "action_type": "lead",
          "value": "499"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2730"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "100"
        },
        {
          "action_type": "onsite_conversion.messaging_conversation_started_7d",
          "value": "1"
        },
        {
          "action_type": "add_payment_info",
          "value": "63"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "499"
        },
        {
          "action_type": "video_view",
          "value": "20861"
        },
        {
          "action_type": "omni_view_content",
          "value": "2730"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2730"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "190"
        },
        {
          "action_type": "post_reaction",
          "value": "27"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "63"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "184"
        },
        {
          "action_type": "initiate_checkout",
          "value": "184"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "5585722"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "7027624"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "10599978"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "10599978"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "72860523"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "55857"
        },
        {
          "action_type": "omni_view_content",
          "value": "72860523"
        },
        {
          "action_type": "add_to_cart",
          "value": "7027624"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "5585722"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "7027624"
        },
        {
          "action_type": "purchase",
          "value": "5585722"
        },
        {
          "action_type": "view_content",
          "value": "72860523"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "10599978"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "72860523"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "72860523"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "5585722"
        },
        {
          "action_type": "initiate_checkout",
          "value": "10599978"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "7027624"
        },
        {
          "action_type": "omni_purchase",
          "value": "5585722"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "5585722"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "7027624"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "onsite_conversion.total_messaging_connection",
          "value": "1496600"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "14966"
        },
        {
          "action_type": "omni_purchase",
          "value": "14966"
        },
        {
          "action_type": "initiate_checkout",
          "value": "8133.695652"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "23755.555556"
        },
        {
          "action_type": "omni_view_content",
          "value": "548.205128"
        },
        {
          "action_type": "video_view",
          "value": "71.741527"
        },
        {
          "action_type": "link_click",
          "value": "657.268336"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "23384.375"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2999.198397"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "23755.555556"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "8133.695652"
        },
        {
          "action_type": "onsite_conversion.messaging_user_depth_2_message_send",
          "value": "1496600"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "14966"
        },
        {
          "action_type": "view_content",
          "value": "548.205128"
        },
        {
          "action_type": "lead",
          "value": "2999.198397"
        },
        {
          "action_type": "post_engagement",
          "value": "64.50306"
        },
        {
          "action_type": "complete_registration",
          "value": "23755.555556"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "548.205128"
        },
        {
          "action_type": "landing_page_view",
          "value": "781.106472"
        },
        {
          "action_type": "purchase",
          "value": "14966"
        },
        {
          "action_type": "page_engagement",
          "value": "64.50306"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "781.106472"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "8133.695652"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "7876.842105"
        },
        {
          "action_type": "onsite_conversion.messaging_conversation_started_7d",
          "value": "1496600"
        },
        {
          "action_type": "add_to_cart",
          "value": "7876.842105"
        },
        {
          "action_type": "add_payment_info",
          "value": "23755.555556"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "onsite_conversion.total_messaging_connection",
          "value": "1496600"
        },
        {
          "action_type": "link_click",
          "value": "878.286385"
        },
        {
          "action_type": "onsite_conversion.returning_messaging_connection",
          "value": "1496600"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "3.732274"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "3.732274"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "127154"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "13204"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "8641"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "4916"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3840"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3661"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "267.728086"
        }
      ],
      "inline_post_engagement": "23202",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "date_start": "2026-03-23",
      "date_stop": "2026-03-23"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120237810449230034",
      "campaign_name": "FB_애사비소다_구매_전환수최대화_TROAS",
      "impressions": "28817",
      "reach": "22519",
      "frequency": "1.279675",
      "clicks": "432",
      "inline_link_clicks": "431",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "431"
        }
      ],
      "spend": "424184",
      "cpc": "981.907407",
      "cpm": "14719.922268",
      "cpp": "18836.715662",
      "ctr": "1.499115",
      "inline_link_click_ctr": "1.495645",
      "cost_per_inline_link_click": "984.185615",
      "cost_per_unique_click": "1158.972678",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "21"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "31"
        },
        {
          "action_type": "omni_purchase",
          "value": "31"
        },
        {
          "action_type": "link_click",
          "value": "431"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "21"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "69"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "64"
        },
        {
          "action_type": "page_engagement",
          "value": "4770"
        },
        {
          "action_type": "purchase",
          "value": "31"
        },
        {
          "action_type": "landing_page_view",
          "value": "378"
        },
        {
          "action_type": "add_to_cart",
          "value": "69"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "378"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "596"
        },
        {
          "action_type": "complete_registration",
          "value": "21"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "69"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "22"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "31"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "18"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "31"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "596"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "185"
        },
        {
          "action_type": "post",
          "value": "9"
        },
        {
          "action_type": "view_content",
          "value": "596"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "1"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "31"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "69"
        },
        {
          "action_type": "post_engagement",
          "value": "4770"
        },
        {
          "action_type": "onsite_conversion.post_unlike",
          "value": "2"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "6"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "64"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "1"
        },
        {
          "action_type": "lead",
          "value": "185"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "596"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "31"
        },
        {
          "action_type": "add_payment_info",
          "value": "22"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "185"
        },
        {
          "action_type": "video_view",
          "value": "4321"
        },
        {
          "action_type": "click_to_call_call_confirm",
          "value": "1"
        },
        {
          "action_type": "call_confirm_grouped",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "596"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "596"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "69"
        },
        {
          "action_type": "post_reaction",
          "value": "8"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "21"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "64"
        },
        {
          "action_type": "initiate_checkout",
          "value": "64"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "2062439"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "2678400"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "5023100"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "5023100"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "17393400"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "20624"
        },
        {
          "action_type": "omni_view_content",
          "value": "17393400"
        },
        {
          "action_type": "add_to_cart",
          "value": "2678400"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "2062439"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "2678400"
        },
        {
          "action_type": "purchase",
          "value": "2062439"
        },
        {
          "action_type": "view_content",
          "value": "17393400"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "5023100"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "17393400"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "17393400"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "2062439"
        },
        {
          "action_type": "initiate_checkout",
          "value": "5023100"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "2678400"
        },
        {
          "action_type": "omni_purchase",
          "value": "2062439"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "2062439"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "2678400"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "13683.354839"
        },
        {
          "action_type": "omni_purchase",
          "value": "13683.354839"
        },
        {
          "action_type": "initiate_checkout",
          "value": "6627.875"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "20199.238095"
        },
        {
          "action_type": "omni_view_content",
          "value": "711.718121"
        },
        {
          "action_type": "call_confirm_grouped",
          "value": "424184"
        },
        {
          "action_type": "click_to_call_call_confirm",
          "value": "424184"
        },
        {
          "action_type": "video_view",
          "value": "98.168017"
        },
        {
          "action_type": "link_click",
          "value": "984.185615"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "23565.777778"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2292.886486"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "20199.238095"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "6627.875"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "13683.354839"
        },
        {
          "action_type": "view_content",
          "value": "711.718121"
        },
        {
          "action_type": "lead",
          "value": "2292.886486"
        },
        {
          "action_type": "post_engagement",
          "value": "88.927463"
        },
        {
          "action_type": "complete_registration",
          "value": "20199.238095"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "711.718121"
        },
        {
          "action_type": "landing_page_view",
          "value": "1122.179894"
        },
        {
          "action_type": "purchase",
          "value": "13683.354839"
        },
        {
          "action_type": "page_engagement",
          "value": "88.927463"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1122.179894"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "6627.875"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "6147.594203"
        },
        {
          "action_type": "add_to_cart",
          "value": "6147.594203"
        },
        {
          "action_type": "add_payment_info",
          "value": "19281.090909"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "link_click",
          "value": "1222.432277"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "4.862133"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "4.862133"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "23960"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2991"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1709"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1060"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "826"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "789"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "419.984158"
        }
      ],
      "inline_post_engagement": "4770",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "RETURN_ON_AD_SPEND",
      "date_start": "2026-03-23",
      "date_stop": "2026-03-23"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120237810795460034",
      "campaign_name": "FB_애사비소다_구매_전환수최대화_TCPA",
      "impressions": "57132",
      "reach": "44458",
      "frequency": "1.285078",
      "clicks": "590",
      "inline_link_clicks": "593",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "593"
        }
      ],
      "spend": "486122",
      "cpc": "823.935593",
      "cpm": "8508.751663",
      "cpp": "10934.410005",
      "ctr": "1.032696",
      "inline_link_click_ctr": "1.037947",
      "cost_per_inline_link_click": "819.767285",
      "cost_per_unique_click": "940.274662",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "15"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "29"
        },
        {
          "action_type": "omni_purchase",
          "value": "29"
        },
        {
          "action_type": "link_click",
          "value": "593"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "15"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "60"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "44"
        },
        {
          "action_type": "page_engagement",
          "value": "10061"
        },
        {
          "action_type": "purchase",
          "value": "29"
        },
        {
          "action_type": "landing_page_view",
          "value": "535"
        },
        {
          "action_type": "add_to_cart",
          "value": "60"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "535"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "756"
        },
        {
          "action_type": "complete_registration",
          "value": "15"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "60"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "27"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "29"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "17"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "29"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "756"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "163"
        },
        {
          "action_type": "post",
          "value": "9"
        },
        {
          "action_type": "onsite_conversion.post_unsave",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "756"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "3"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "29"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "60"
        },
        {
          "action_type": "post_engagement",
          "value": "10061"
        },
        {
          "action_type": "onsite_conversion.post_unlike",
          "value": "2"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "3"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "44"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "2"
        },
        {
          "action_type": "lead",
          "value": "163"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "756"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "29"
        },
        {
          "action_type": "add_payment_info",
          "value": "27"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "163"
        },
        {
          "action_type": "video_view",
          "value": "9451"
        },
        {
          "action_type": "omni_view_content",
          "value": "756"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "756"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "60"
        },
        {
          "action_type": "post_reaction",
          "value": "5"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "15"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "44"
        },
        {
          "action_type": "initiate_checkout",
          "value": "44"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "1634271"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "2220300"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "2513500"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "2513500"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "21603127"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "16343"
        },
        {
          "action_type": "omni_view_content",
          "value": "21603127"
        },
        {
          "action_type": "add_to_cart",
          "value": "2220300"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "1634271"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "2220300"
        },
        {
          "action_type": "purchase",
          "value": "1634271"
        },
        {
          "action_type": "view_content",
          "value": "21603127"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "2513500"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "21603127"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "21603127"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "1634271"
        },
        {
          "action_type": "initiate_checkout",
          "value": "2513500"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "2220300"
        },
        {
          "action_type": "omni_purchase",
          "value": "1634271"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "1634271"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "2220300"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "16762.827586"
        },
        {
          "action_type": "omni_purchase",
          "value": "16762.827586"
        },
        {
          "action_type": "initiate_checkout",
          "value": "11048.227273"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "32408.133333"
        },
        {
          "action_type": "omni_view_content",
          "value": "643.018519"
        },
        {
          "action_type": "video_view",
          "value": "51.436039"
        },
        {
          "action_type": "link_click",
          "value": "819.767285"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "28595.411765"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2982.343558"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "32408.133333"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "11048.227273"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "16762.827586"
        },
        {
          "action_type": "view_content",
          "value": "643.018519"
        },
        {
          "action_type": "lead",
          "value": "2982.343558"
        },
        {
          "action_type": "post_engagement",
          "value": "48.317463"
        },
        {
          "action_type": "complete_registration",
          "value": "32408.133333"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "643.018519"
        },
        {
          "action_type": "landing_page_view",
          "value": "908.639252"
        },
        {
          "action_type": "purchase",
          "value": "16762.827586"
        },
        {
          "action_type": "page_engagement",
          "value": "48.317463"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "908.639252"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "11048.227273"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "8102.033333"
        },
        {
          "action_type": "add_to_cart",
          "value": "8102.033333"
        },
        {
          "action_type": "add_payment_info",
          "value": "18004.518519"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "link_click",
          "value": "992.085714"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "3.361854"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "3.361854"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "52041"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "6688"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3282"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1972"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1485"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1429"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "291.789916"
        }
      ],
      "inline_post_engagement": "10061",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "date_start": "2026-03-23",
      "date_stop": "2026-03-23"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120241575359450034",
      "campaign_name": "FB_화이바_구매_전환수최대화",
      "impressions": "21277",
      "reach": "17720",
      "frequency": "1.200734",
      "clicks": "191",
      "inline_link_clicks": "184",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "184"
        }
      ],
      "spend": "284323",
      "cpc": "1488.602094",
      "cpm": "13362.927104",
      "cpp": "16045.316027",
      "ctr": "0.897683",
      "inline_link_click_ctr": "0.864784",
      "cost_per_inline_link_click": "1545.233696",
      "cost_per_unique_click": "1579.572222",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "4"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "16"
        },
        {
          "action_type": "omni_purchase",
          "value": "16"
        },
        {
          "action_type": "link_click",
          "value": "184"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "4"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "34"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "27"
        },
        {
          "action_type": "page_engagement",
          "value": "3559"
        },
        {
          "action_type": "purchase",
          "value": "16"
        },
        {
          "action_type": "landing_page_view",
          "value": "163"
        },
        {
          "action_type": "add_to_cart",
          "value": "34"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "163"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "294"
        },
        {
          "action_type": "complete_registration",
          "value": "4"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "34"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "13"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "16"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "11"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "16"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "294"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "66"
        },
        {
          "action_type": "post",
          "value": "2"
        },
        {
          "action_type": "onsite_conversion.post_unsave",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "294"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "4"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "16"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "34"
        },
        {
          "action_type": "post_engagement",
          "value": "3559"
        },
        {
          "action_type": "onsite_conversion.post_unlike",
          "value": "1"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "4"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "27"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "3"
        },
        {
          "action_type": "lead",
          "value": "66"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "294"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "16"
        },
        {
          "action_type": "add_payment_info",
          "value": "13"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "66"
        },
        {
          "action_type": "video_view",
          "value": "3364"
        },
        {
          "action_type": "omni_view_content",
          "value": "294"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "294"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "34"
        },
        {
          "action_type": "post_reaction",
          "value": "5"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "4"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "27"
        },
        {
          "action_type": "initiate_checkout",
          "value": "27"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "752348"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1104500"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1657423"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1657423"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "7949068"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "7523"
        },
        {
          "action_type": "omni_view_content",
          "value": "7949068"
        },
        {
          "action_type": "add_to_cart",
          "value": "1104500"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "752348"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1104500"
        },
        {
          "action_type": "purchase",
          "value": "752348"
        },
        {
          "action_type": "view_content",
          "value": "7949068"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1657423"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "7949068"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "7949068"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "752348"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1657423"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1104500"
        },
        {
          "action_type": "omni_purchase",
          "value": "752348"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "752348"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1104500"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "17770.1875"
        },
        {
          "action_type": "omni_purchase",
          "value": "17770.1875"
        },
        {
          "action_type": "initiate_checkout",
          "value": "10530.481481"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "71080.75"
        },
        {
          "action_type": "omni_view_content",
          "value": "967.085034"
        },
        {
          "action_type": "video_view",
          "value": "84.519322"
        },
        {
          "action_type": "link_click",
          "value": "1545.233696"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "25847.545455"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "4307.924242"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "71080.75"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "10530.481481"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "17770.1875"
        },
        {
          "action_type": "view_content",
          "value": "967.085034"
        },
        {
          "action_type": "lead",
          "value": "4307.924242"
        },
        {
          "action_type": "post_engagement",
          "value": "79.888452"
        },
        {
          "action_type": "complete_registration",
          "value": "71080.75"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "967.085034"
        },
        {
          "action_type": "landing_page_view",
          "value": "1744.312883"
        },
        {
          "action_type": "purchase",
          "value": "17770.1875"
        },
        {
          "action_type": "page_engagement",
          "value": "79.888452"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1744.312883"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "10530.481481"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "8362.441176"
        },
        {
          "action_type": "add_to_cart",
          "value": "8362.441176"
        },
        {
          "action_type": "add_payment_info",
          "value": "21871"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "link_click",
          "value": "1662.707602"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "2.646103"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "2.646103"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "19641"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2213"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1330"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "733"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "533"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "510"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "477.853782"
        }
      ],
      "inline_post_engagement": "3559",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "date_start": "2026-03-23",
      "date_stop": "2026-03-23"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120241907554900034",
      "campaign_name": "FB_애사비소다_구매_전환값최대화_골라담기",
      "impressions": "0",
      "reach": "0",
      "frequency": "0",
      "clicks": "0",
      "inline_link_clicks": "0",
      "spend": "0",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "3"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "2"
        },
        {
          "action_type": "omni_purchase",
          "value": "2"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "3"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "2"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1"
        },
        {
          "action_type": "purchase",
          "value": "2"
        },
        {
          "action_type": "add_to_cart",
          "value": "2"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "42"
        },
        {
          "action_type": "complete_registration",
          "value": "3"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "42"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "4"
        },
        {
          "action_type": "view_content",
          "value": "42"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "2"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "lead",
          "value": "4"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "42"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "4"
        },
        {
          "action_type": "omni_view_content",
          "value": "42"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "42"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "3"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "186900"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "66800"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "90900"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "90900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1167800"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "1869"
        },
        {
          "action_type": "omni_view_content",
          "value": "1167800"
        },
        {
          "action_type": "add_to_cart",
          "value": "66800"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "186900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "66800"
        },
        {
          "action_type": "purchase",
          "value": "186900"
        },
        {
          "action_type": "view_content",
          "value": "1167800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "90900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1167800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1167800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "186900"
        },
        {
          "action_type": "initiate_checkout",
          "value": "90900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "66800"
        },
        {
          "action_type": "omni_purchase",
          "value": "186900"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "186900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "66800"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "0"
        },
        {
          "action_type": "omni_purchase",
          "value": "0"
        },
        {
          "action_type": "initiate_checkout",
          "value": "0"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "0"
        },
        {
          "action_type": "omni_view_content",
          "value": "0"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "0"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "0"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "0"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "0"
        },
        {
          "action_type": "view_content",
          "value": "0"
        },
        {
          "action_type": "lead",
          "value": "0"
        },
        {
          "action_type": "complete_registration",
          "value": "0"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "0"
        },
        {
          "action_type": "purchase",
          "value": "0"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "0"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "0"
        },
        {
          "action_type": "add_to_cart",
          "value": "0"
        }
      ],
      "objective": "OUTCOME_SALES",
      "optimization_goal": "RETURN_ON_AD_SPEND",
      "date_start": "2026-03-23",
      "date_stop": "2026-03-23"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120232543449810034",
      "campaign_name": "FB_애사비소다_미끼_구매_전환값최대화",
      "impressions": "151227",
      "reach": "121449",
      "frequency": "1.245189",
      "clicks": "1693",
      "inline_link_clicks": "1634",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "1634"
        }
      ],
      "spend": "1609274",
      "cpc": "950.545777",
      "cpm": "10641.446303",
      "cpp": "13250.615485",
      "ctr": "1.119509",
      "inline_link_click_ctr": "1.080495",
      "cost_per_inline_link_click": "984.867809",
      "cost_per_unique_click": "1042.951393",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "61"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "78"
        },
        {
          "action_type": "omni_purchase",
          "value": "78"
        },
        {
          "action_type": "link_click",
          "value": "1634"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "61"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "181"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "142"
        },
        {
          "action_type": "page_engagement",
          "value": "17312"
        },
        {
          "action_type": "purchase",
          "value": "78"
        },
        {
          "action_type": "click_to_call_native_call_placed",
          "value": "2"
        },
        {
          "action_type": "landing_page_view",
          "value": "1420"
        },
        {
          "action_type": "add_to_cart",
          "value": "181"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1420"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1785"
        },
        {
          "action_type": "complete_registration",
          "value": "61"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "181"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "57"
        },
        {
          "action_type": "comment",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "78"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "65"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "78"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1785"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "593"
        },
        {
          "action_type": "post",
          "value": "26"
        },
        {
          "action_type": "view_content",
          "value": "1785"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "11"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "78"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "181"
        },
        {
          "action_type": "post_engagement",
          "value": "17312"
        },
        {
          "action_type": "onsite_conversion.post_unlike",
          "value": "11"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "16"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "142"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "11"
        },
        {
          "action_type": "lead",
          "value": "593"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1785"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "78"
        },
        {
          "action_type": "add_payment_info",
          "value": "57"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "593"
        },
        {
          "action_type": "video_view",
          "value": "15613"
        },
        {
          "action_type": "click_to_call_call_confirm",
          "value": "2"
        },
        {
          "action_type": "call_confirm_grouped",
          "value": "2"
        },
        {
          "action_type": "omni_view_content",
          "value": "1785"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1785"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "181"
        },
        {
          "action_type": "post_reaction",
          "value": "27"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "61"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "142"
        },
        {
          "action_type": "initiate_checkout",
          "value": "142"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "4455135"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "6890000"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "8111400"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "8111400"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "56280300"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "44551"
        },
        {
          "action_type": "omni_view_content",
          "value": "56280300"
        },
        {
          "action_type": "add_to_cart",
          "value": "6890000"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "4455135"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "6890000"
        },
        {
          "action_type": "purchase",
          "value": "4455135"
        },
        {
          "action_type": "view_content",
          "value": "56280300"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "8111400"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "56280300"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "56280300"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "4455135"
        },
        {
          "action_type": "initiate_checkout",
          "value": "8111400"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "6890000"
        },
        {
          "action_type": "omni_purchase",
          "value": "4455135"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "4455135"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "6890000"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "20631.717949"
        },
        {
          "action_type": "omni_purchase",
          "value": "20631.717949"
        },
        {
          "action_type": "initiate_checkout",
          "value": "11332.915493"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "26381.540984"
        },
        {
          "action_type": "omni_view_content",
          "value": "901.554062"
        },
        {
          "action_type": "call_confirm_grouped",
          "value": "804637"
        },
        {
          "action_type": "click_to_call_call_confirm",
          "value": "804637"
        },
        {
          "action_type": "video_view",
          "value": "103.072696"
        },
        {
          "action_type": "link_click",
          "value": "984.867809"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "24758.061538"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2713.784148"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "26381.540984"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "11332.915493"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "20631.717949"
        },
        {
          "action_type": "view_content",
          "value": "901.554062"
        },
        {
          "action_type": "lead",
          "value": "2713.784148"
        },
        {
          "action_type": "post_engagement",
          "value": "92.95714"
        },
        {
          "action_type": "complete_registration",
          "value": "26381.540984"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "901.554062"
        },
        {
          "action_type": "landing_page_view",
          "value": "1133.291549"
        },
        {
          "action_type": "purchase",
          "value": "20631.717949"
        },
        {
          "action_type": "page_engagement",
          "value": "92.95714"
        },
        {
          "action_type": "click_to_call_native_call_placed",
          "value": "804637"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1133.291549"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "11332.915493"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "8891.016575"
        },
        {
          "action_type": "add_to_cart",
          "value": "8891.016575"
        },
        {
          "action_type": "add_payment_info",
          "value": "28232.877193"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "link_click",
          "value": "1105.270604"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "2.768413"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "2.768413"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "101435"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "9570"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "5563"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3230"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2201"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2080"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "494.400614"
        }
      ],
      "inline_post_engagement": "17312",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "RETURN_ON_AD_SPEND",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120233627908660034",
      "campaign_name": "FB_애사비소다_구매_전환수최대화_골라담기",
      "impressions": "123087",
      "reach": "85721",
      "frequency": "1.435903",
      "clicks": "2088",
      "inline_link_clicks": "2203",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "2203"
        }
      ],
      "spend": "1528677",
      "cpc": "732.125",
      "cpm": "12419.48378",
      "cpp": "17833.168069",
      "ctr": "1.696361",
      "inline_link_click_ctr": "1.789791",
      "cost_per_inline_link_click": "693.906945",
      "cost_per_unique_click": "938.990786",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "54"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "79"
        },
        {
          "action_type": "omni_purchase",
          "value": "79"
        },
        {
          "action_type": "link_click",
          "value": "2203"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "54"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "198"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "168"
        },
        {
          "action_type": "page_engagement",
          "value": "21117"
        },
        {
          "action_type": "purchase",
          "value": "79"
        },
        {
          "action_type": "landing_page_view",
          "value": "1795"
        },
        {
          "action_type": "add_to_cart",
          "value": "198"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1795"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2578"
        },
        {
          "action_type": "complete_registration",
          "value": "54"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "198"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "90"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "79"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "60"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "79"
        },
        {
          "action_type": "onsite_conversion.messaging_first_reply",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2578"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "477"
        },
        {
          "action_type": "post",
          "value": "25"
        },
        {
          "action_type": "onsite_conversion.post_unsave",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "2578"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "13"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "79"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "198"
        },
        {
          "action_type": "post_engagement",
          "value": "21117"
        },
        {
          "action_type": "onsite_conversion.post_unlike",
          "value": "8"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "14"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "168"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "12"
        },
        {
          "action_type": "lead",
          "value": "477"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2578"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "79"
        },
        {
          "action_type": "onsite_conversion.messaging_conversation_started_7d",
          "value": "1"
        },
        {
          "action_type": "add_payment_info",
          "value": "90"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "477"
        },
        {
          "action_type": "video_view",
          "value": "18854"
        },
        {
          "action_type": "omni_view_content",
          "value": "2578"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2578"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "198"
        },
        {
          "action_type": "post_reaction",
          "value": "22"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "54"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "168"
        },
        {
          "action_type": "initiate_checkout",
          "value": "168"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "4591604"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "6640817"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "9999718"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "9999718"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "68688901"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "45916"
        },
        {
          "action_type": "omni_view_content",
          "value": "68688901"
        },
        {
          "action_type": "add_to_cart",
          "value": "6640817"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "4591604"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "6640817"
        },
        {
          "action_type": "purchase",
          "value": "4591604"
        },
        {
          "action_type": "view_content",
          "value": "68688901"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "9999718"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "68688901"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "68688901"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "4591604"
        },
        {
          "action_type": "initiate_checkout",
          "value": "9999718"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "6640817"
        },
        {
          "action_type": "omni_purchase",
          "value": "4591604"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "4591604"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "6640817"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "19350.341772"
        },
        {
          "action_type": "omni_purchase",
          "value": "19350.341772"
        },
        {
          "action_type": "initiate_checkout",
          "value": "9099.267857"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "28308.833333"
        },
        {
          "action_type": "omni_view_content",
          "value": "592.970132"
        },
        {
          "action_type": "video_view",
          "value": "81.079718"
        },
        {
          "action_type": "link_click",
          "value": "693.906945"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "25477.95"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "3204.773585"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "28308.833333"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "9099.267857"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "19350.341772"
        },
        {
          "action_type": "view_content",
          "value": "592.970132"
        },
        {
          "action_type": "lead",
          "value": "3204.773585"
        },
        {
          "action_type": "post_engagement",
          "value": "72.390823"
        },
        {
          "action_type": "complete_registration",
          "value": "28308.833333"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "592.970132"
        },
        {
          "action_type": "landing_page_view",
          "value": "851.630641"
        },
        {
          "action_type": "purchase",
          "value": "19350.341772"
        },
        {
          "action_type": "page_engagement",
          "value": "72.390823"
        },
        {
          "action_type": "onsite_conversion.messaging_first_reply",
          "value": "1528677"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "851.630641"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "9099.267857"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "7720.590909"
        },
        {
          "action_type": "onsite_conversion.messaging_conversation_started_7d",
          "value": "1528677"
        },
        {
          "action_type": "add_to_cart",
          "value": "7720.590909"
        },
        {
          "action_type": "add_payment_info",
          "value": "16985.3"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "link_click",
          "value": "975.543714"
        },
        {
          "action_type": "onsite_conversion.returning_messaging_connection",
          "value": "0"
        },
        {
          "action_type": "onsite_conversion.messaging_first_reply",
          "value": "1528677"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "3.003646"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "3.003646"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "109549"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "11500"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "7537"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "4455"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3433"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3230"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "305.552069"
        }
      ],
      "inline_post_engagement": "21117",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120237810449230034",
      "campaign_name": "FB_애사비소다_구매_전환수최대화_TROAS",
      "impressions": "20369",
      "reach": "16615",
      "frequency": "1.22594",
      "clicks": "317",
      "inline_link_clicks": "303",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "303"
        }
      ],
      "spend": "308568",
      "cpc": "973.400631",
      "cpm": "15148.902744",
      "cpp": "18571.652122",
      "ctr": "1.556287",
      "inline_link_click_ctr": "1.487555",
      "cost_per_inline_link_click": "1018.376238",
      "cost_per_unique_click": "1078.909091",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "10"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "21"
        },
        {
          "action_type": "omni_purchase",
          "value": "21"
        },
        {
          "action_type": "link_click",
          "value": "303"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "10"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "35"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "31"
        },
        {
          "action_type": "page_engagement",
          "value": "3623"
        },
        {
          "action_type": "purchase",
          "value": "21"
        },
        {
          "action_type": "landing_page_view",
          "value": "272"
        },
        {
          "action_type": "add_to_cart",
          "value": "35"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "272"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "382"
        },
        {
          "action_type": "complete_registration",
          "value": "10"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "35"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "16"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "21"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "10"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "21"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "382"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "110"
        },
        {
          "action_type": "post",
          "value": "3"
        },
        {
          "action_type": "view_content",
          "value": "382"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "3"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "21"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "35"
        },
        {
          "action_type": "post_engagement",
          "value": "3623"
        },
        {
          "action_type": "onsite_conversion.post_unlike",
          "value": "1"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "3"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "31"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "3"
        },
        {
          "action_type": "lead",
          "value": "110"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "382"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "21"
        },
        {
          "action_type": "add_payment_info",
          "value": "16"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "110"
        },
        {
          "action_type": "video_view",
          "value": "3310"
        },
        {
          "action_type": "omni_view_content",
          "value": "382"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "382"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "35"
        },
        {
          "action_type": "post_reaction",
          "value": "4"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "10"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "31"
        },
        {
          "action_type": "initiate_checkout",
          "value": "31"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "1079883"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1203900"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1712900"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1712900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "11457400"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "10799"
        },
        {
          "action_type": "omni_view_content",
          "value": "11457400"
        },
        {
          "action_type": "add_to_cart",
          "value": "1203900"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "1079883"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1203900"
        },
        {
          "action_type": "purchase",
          "value": "1079883"
        },
        {
          "action_type": "view_content",
          "value": "11457400"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1712900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "11457400"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "11457400"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "1079883"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1712900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1203900"
        },
        {
          "action_type": "omni_purchase",
          "value": "1079883"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "1079883"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1203900"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "14693.714286"
        },
        {
          "action_type": "omni_purchase",
          "value": "14693.714286"
        },
        {
          "action_type": "initiate_checkout",
          "value": "9953.806452"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "30856.8"
        },
        {
          "action_type": "omni_view_content",
          "value": "807.769634"
        },
        {
          "action_type": "video_view",
          "value": "93.222961"
        },
        {
          "action_type": "link_click",
          "value": "1018.376238"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "30856.8"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2805.163636"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "30856.8"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "9953.806452"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "14693.714286"
        },
        {
          "action_type": "view_content",
          "value": "807.769634"
        },
        {
          "action_type": "lead",
          "value": "2805.163636"
        },
        {
          "action_type": "post_engagement",
          "value": "85.169197"
        },
        {
          "action_type": "complete_registration",
          "value": "30856.8"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "807.769634"
        },
        {
          "action_type": "landing_page_view",
          "value": "1134.441176"
        },
        {
          "action_type": "purchase",
          "value": "14693.714286"
        },
        {
          "action_type": "page_engagement",
          "value": "85.169197"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1134.441176"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "9953.806452"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "8816.228571"
        },
        {
          "action_type": "add_to_cart",
          "value": "8816.228571"
        },
        {
          "action_type": "add_payment_info",
          "value": "19285.5"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "link_click",
          "value": "1138.627306"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "3.49966"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "3.49966"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "17763"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2350"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1383"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "820"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "595"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "575"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "370.875"
        }
      ],
      "inline_post_engagement": "3623",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "RETURN_ON_AD_SPEND",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120237810795460034",
      "campaign_name": "FB_애사비소다_구매_전환수최대화_TCPA",
      "impressions": "18291",
      "reach": "16171",
      "frequency": "1.131099",
      "clicks": "223",
      "inline_link_clicks": "211",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "211"
        }
      ],
      "spend": "217593",
      "cpc": "975.753363",
      "cpm": "11896.178448",
      "cpp": "13455.754128",
      "ctr": "1.219179",
      "inline_link_click_ctr": "1.153573",
      "cost_per_inline_link_click": "1031.246446",
      "cost_per_unique_click": "1056.276699",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "12"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "14"
        },
        {
          "action_type": "omni_purchase",
          "value": "14"
        },
        {
          "action_type": "link_click",
          "value": "211"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "12"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "24"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "24"
        },
        {
          "action_type": "page_engagement",
          "value": "3183"
        },
        {
          "action_type": "purchase",
          "value": "14"
        },
        {
          "action_type": "landing_page_view",
          "value": "204"
        },
        {
          "action_type": "add_to_cart",
          "value": "24"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "204"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "305"
        },
        {
          "action_type": "complete_registration",
          "value": "12"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "24"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "5"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "14"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "11"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "14"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "305"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "83"
        },
        {
          "action_type": "post",
          "value": "5"
        },
        {
          "action_type": "view_content",
          "value": "305"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "2"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "14"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "24"
        },
        {
          "action_type": "post_engagement",
          "value": "3183"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "4"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "24"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "2"
        },
        {
          "action_type": "lead",
          "value": "83"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "305"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "14"
        },
        {
          "action_type": "add_payment_info",
          "value": "5"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "83"
        },
        {
          "action_type": "video_view",
          "value": "2961"
        },
        {
          "action_type": "omni_view_content",
          "value": "305"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "305"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "24"
        },
        {
          "action_type": "post_reaction",
          "value": "4"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "12"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "24"
        },
        {
          "action_type": "initiate_checkout",
          "value": "24"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "742501"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "790700"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1319771"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1319771"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "9441664"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "7425"
        },
        {
          "action_type": "omni_view_content",
          "value": "9441664"
        },
        {
          "action_type": "add_to_cart",
          "value": "790700"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "742501"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "790700"
        },
        {
          "action_type": "purchase",
          "value": "742501"
        },
        {
          "action_type": "view_content",
          "value": "9441664"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1319771"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "9441664"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "9441664"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "742501"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1319771"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "790700"
        },
        {
          "action_type": "omni_purchase",
          "value": "742501"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "742501"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "790700"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "15542.357143"
        },
        {
          "action_type": "omni_purchase",
          "value": "15542.357143"
        },
        {
          "action_type": "initiate_checkout",
          "value": "9066.375"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "18132.75"
        },
        {
          "action_type": "omni_view_content",
          "value": "713.419672"
        },
        {
          "action_type": "video_view",
          "value": "73.486322"
        },
        {
          "action_type": "link_click",
          "value": "1031.246446"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "19781.181818"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2621.60241"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "18132.75"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "9066.375"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "15542.357143"
        },
        {
          "action_type": "view_content",
          "value": "713.419672"
        },
        {
          "action_type": "lead",
          "value": "2621.60241"
        },
        {
          "action_type": "post_engagement",
          "value": "68.36098"
        },
        {
          "action_type": "complete_registration",
          "value": "18132.75"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "713.419672"
        },
        {
          "action_type": "landing_page_view",
          "value": "1066.632353"
        },
        {
          "action_type": "purchase",
          "value": "15542.357143"
        },
        {
          "action_type": "page_engagement",
          "value": "68.36098"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1066.632353"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "9066.375"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "9066.375"
        },
        {
          "action_type": "add_to_cart",
          "value": "9066.375"
        },
        {
          "action_type": "add_payment_info",
          "value": "43518.6"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "link_click",
          "value": "1139.230366"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "3.412339"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "3.412339"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "12998"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1315"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "723"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "388"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "271"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "254"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "475.093886"
        }
      ],
      "inline_post_engagement": "3183",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120241575359450034",
      "campaign_name": "FB_화이바_구매_전환수최대화",
      "impressions": "21141",
      "reach": "16947",
      "frequency": "1.247477",
      "clicks": "293",
      "inline_link_clicks": "297",
      "outbound_clicks": [
        {
          "action_type": "outbound_click",
          "value": "297"
        }
      ],
      "spend": "307770",
      "cpc": "1050.409556",
      "cpm": "14557.96793",
      "cpp": "18160.736414",
      "ctr": "1.385933",
      "inline_link_click_ctr": "1.404853",
      "cost_per_inline_link_click": "1036.262626",
      "cost_per_unique_click": "1236.024096",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "8"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "18"
        },
        {
          "action_type": "omni_purchase",
          "value": "18"
        },
        {
          "action_type": "link_click",
          "value": "297"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "8"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "28"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "30"
        },
        {
          "action_type": "page_engagement",
          "value": "3810"
        },
        {
          "action_type": "purchase",
          "value": "18"
        },
        {
          "action_type": "landing_page_view",
          "value": "248"
        },
        {
          "action_type": "add_to_cart",
          "value": "28"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "248"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "398"
        },
        {
          "action_type": "complete_registration",
          "value": "8"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "28"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "10"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "18"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "12"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "18"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "398"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "66"
        },
        {
          "action_type": "post",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "398"
        },
        {
          "action_type": "onsite_conversion.post_save",
          "value": "6"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "18"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "28"
        },
        {
          "action_type": "post_engagement",
          "value": "3810"
        },
        {
          "action_type": "onsite_conversion.post_unlike",
          "value": "1"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "3"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "30"
        },
        {
          "action_type": "onsite_conversion.post_net_save",
          "value": "6"
        },
        {
          "action_type": "lead",
          "value": "66"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "398"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "18"
        },
        {
          "action_type": "add_payment_info",
          "value": "10"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "66"
        },
        {
          "action_type": "video_view",
          "value": "3501"
        },
        {
          "action_type": "omni_view_content",
          "value": "398"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "398"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "28"
        },
        {
          "action_type": "post_reaction",
          "value": "4"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "8"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "30"
        },
        {
          "action_type": "initiate_checkout",
          "value": "30"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "1065736"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "934200"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1574491"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1574491"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "10687200"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "10657"
        },
        {
          "action_type": "omni_view_content",
          "value": "10687200"
        },
        {
          "action_type": "add_to_cart",
          "value": "934200"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "1065736"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "934200"
        },
        {
          "action_type": "purchase",
          "value": "1065736"
        },
        {
          "action_type": "view_content",
          "value": "10687200"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1574491"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "10687200"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "10687200"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "1065736"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1574491"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "934200"
        },
        {
          "action_type": "omni_purchase",
          "value": "1065736"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "1065736"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "934200"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "17098.333333"
        },
        {
          "action_type": "omni_purchase",
          "value": "17098.333333"
        },
        {
          "action_type": "initiate_checkout",
          "value": "10259"
        },
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "38471.25"
        },
        {
          "action_type": "omni_view_content",
          "value": "773.291457"
        },
        {
          "action_type": "video_view",
          "value": "87.909169"
        },
        {
          "action_type": "link_click",
          "value": "1036.262626"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "25647.5"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "4663.181818"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "38471.25"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "10259"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "17098.333333"
        },
        {
          "action_type": "view_content",
          "value": "773.291457"
        },
        {
          "action_type": "lead",
          "value": "4663.181818"
        },
        {
          "action_type": "post_engagement",
          "value": "80.779528"
        },
        {
          "action_type": "complete_registration",
          "value": "38471.25"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "773.291457"
        },
        {
          "action_type": "landing_page_view",
          "value": "1241.008065"
        },
        {
          "action_type": "purchase",
          "value": "17098.333333"
        },
        {
          "action_type": "page_engagement",
          "value": "80.779528"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1241.008065"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "10259"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "10991.785714"
        },
        {
          "action_type": "add_to_cart",
          "value": "10991.785714"
        },
        {
          "action_type": "add_payment_info",
          "value": "30777"
        }
      ],
      "cost_per_unique_action_type": [
        {
          "action_type": "link_click",
          "value": "1293.151261"
        }
      ],
      "purchase_roas": [
        {
          "action_type": "omni_purchase",
          "value": "3.462768"
        }
      ],
      "website_purchase_roas": [
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "3.462768"
        }
      ],
      "video_play_actions": [
        {
          "action_type": "video_view",
          "value": "18734"
        }
      ],
      "video_p25_watched_actions": [
        {
          "action_type": "video_view",
          "value": "2430"
        }
      ],
      "video_p50_watched_actions": [
        {
          "action_type": "video_view",
          "value": "1564"
        }
      ],
      "video_p75_watched_actions": [
        {
          "action_type": "video_view",
          "value": "961"
        }
      ],
      "video_p95_watched_actions": [
        {
          "action_type": "video_view",
          "value": "729"
        }
      ],
      "video_p100_watched_actions": [
        {
          "action_type": "video_view",
          "value": "693"
        }
      ],
      "video_avg_time_watched_actions": [
        {
          "action_type": "video_view",
          "value": "3"
        }
      ],
      "cost_per_thruplay": [
        {
          "action_type": "video_view",
          "value": "379.962963"
        }
      ],
      "inline_post_engagement": "3810",
      "objective": "OUTCOME_SALES",
      "optimization_goal": "OFFSITE_CONVERSIONS",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24"
    },
    {
      "account_id": "1462607070849777",
      "account_name": "[음료] 클룹 애사비 광고계정",
      "campaign_id": "120241907554900034",
      "campaign_name": "FB_애사비소다_구매_전환값최대화_골라담기",
      "impressions": "0",
      "reach": "0",
      "frequency": "0",
      "clicks": "0",
      "inline_link_clicks": "0",
      "spend": "0",
      "actions": [
        {
          "action_type": "web_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "omni_purchase",
          "value": "1"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1"
        },
        {
          "action_type": "purchase",
          "value": "1"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "22"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "22"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "22"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "lead",
          "value": "2"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "22"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "1"
        },
        {
          "action_type": "add_payment_info",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "2"
        },
        {
          "action_type": "omni_view_content",
          "value": "22"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "22"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "90900"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "90900"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "90900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "614800"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "909"
        },
        {
          "action_type": "omni_view_content",
          "value": "614800"
        },
        {
          "action_type": "add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "90900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "purchase",
          "value": "90900"
        },
        {
          "action_type": "view_content",
          "value": "614800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "90900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "614800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "614800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "90900"
        },
        {
          "action_type": "initiate_checkout",
          "value": "90900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "omni_purchase",
          "value": "90900"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "90900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "25900"
        }
      ],
      "cost_per_action_type": [
        {
          "action_type": "web_in_store_purchase",
          "value": "0"
        },
        {
          "action_type": "omni_purchase",
          "value": "0"
        },
        {
          "action_type": "initiate_checkout",
          "value": "0"
        },
        {
          "action_type": "omni_view_content",
          "value": "0"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "0"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "0"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "0"
        },
        {
          "action_type": "view_content",
          "value": "0"
        },
        {
          "action_type": "lead",
          "value": "0"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "0"
        },
        {
          "action_type": "purchase",
          "value": "0"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "0"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "0"
        },
        {
          "action_type": "add_to_cart",
          "value": "0"
        },
        {
          "action_type": "add_payment_info",
          "value": "0"
        }
      ],
      "objective": "OUTCOME_SALES",
      "optimization_goal": "RETURN_ON_AD_SPEND",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24"
    }
  ],
  "paging": {
    "cursors": {
      "before": "MAZDZD",
      "after": "MTEZD"
    }
  }
}
```

## 8. Breakdown 조회 (breakdowns-fetch) — 4개 조합

https://graph.facebook.com/v25.0/act_1462607070849777/insights?fields=account_id,campaign_id,adset_id,ad_id,impressions,reach,clicks,spend,cpc,cpm,ctr,actions,action_values&level=ad&time_range={"since":"2026-03-24","until":"2026-03-24"}&time_increment=1&breakdowns=age,gender&limit=100&access_token={TOKEN}

```json
{
  "data": [
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420930034",
      "impressions": "14",
      "reach": "13",
      "clicks": "0",
      "spend": "116",
      "cpm": "8285.714286",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420930034",
      "impressions": "6",
      "reach": "6",
      "clicks": "0",
      "spend": "36",
      "cpm": "6000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420930034",
      "impressions": "52",
      "reach": "46",
      "clicks": "0",
      "spend": "666",
      "cpm": "12807.692308",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420930034",
      "impressions": "22",
      "reach": "20",
      "clicks": "0",
      "spend": "148",
      "cpm": "6727.272727",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420930034",
      "impressions": "14",
      "reach": "13",
      "clicks": "0",
      "spend": "227",
      "cpm": "16214.285714",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420930034",
      "impressions": "11",
      "reach": "10",
      "clicks": "0",
      "spend": "172",
      "cpm": "15636.363636",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420930034",
      "impressions": "5",
      "reach": "4",
      "clicks": "0",
      "spend": "31",
      "cpm": "6200",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420930034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "84",
      "cpm": "42000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420930034",
      "impressions": "2",
      "reach": "1",
      "clicks": "0",
      "spend": "26",
      "cpm": "13000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "300",
      "reach": "261",
      "clicks": "2",
      "spend": "2469",
      "cpc": "1234.5",
      "cpm": "8230",
      "ctr": "0.666667",
      "actions": [
        {
          "action_type": "link_click",
          "value": "2"
        },
        {
          "action_type": "page_engagement",
          "value": "2"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "2"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "46900"
        },
        {
          "action_type": "omni_view_content",
          "value": "46900"
        },
        {
          "action_type": "view_content",
          "value": "46900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "46900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "46900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "106",
      "reach": "87",
      "clicks": "2",
      "spend": "722",
      "cpc": "361",
      "cpm": "6811.320755",
      "ctr": "1.886792",
      "actions": [
        {
          "action_type": "link_click",
          "value": "3"
        },
        {
          "action_type": "page_engagement",
          "value": "3"
        },
        {
          "action_type": "landing_page_view",
          "value": "3"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "3"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "3"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "3"
        },
        {
          "action_type": "view_content",
          "value": "3"
        },
        {
          "action_type": "post_engagement",
          "value": "3"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "3"
        },
        {
          "action_type": "omni_view_content",
          "value": "3"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "3"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "77700"
        },
        {
          "action_type": "omni_view_content",
          "value": "77700"
        },
        {
          "action_type": "view_content",
          "value": "77700"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "77700"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "77700"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "24",
      "cpm": "12000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "1330",
      "reach": "1117",
      "clicks": "16",
      "spend": "13473",
      "cpc": "842.0625",
      "cpm": "10130.075188",
      "ctr": "1.203008",
      "actions": [
        {
          "action_type": "link_click",
          "value": "17"
        },
        {
          "action_type": "page_engagement",
          "value": "19"
        },
        {
          "action_type": "landing_page_view",
          "value": "14"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "14"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "19"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "19"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "6"
        },
        {
          "action_type": "view_content",
          "value": "19"
        },
        {
          "action_type": "post_engagement",
          "value": "19"
        },
        {
          "action_type": "lead",
          "value": "6"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "19"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "6"
        },
        {
          "action_type": "video_view",
          "value": "2"
        },
        {
          "action_type": "omni_view_content",
          "value": "19"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "19"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "502100"
        },
        {
          "action_type": "omni_view_content",
          "value": "502100"
        },
        {
          "action_type": "view_content",
          "value": "502100"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "502100"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "502100"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "623",
      "reach": "543",
      "clicks": "5",
      "spend": "4483",
      "cpc": "896.6",
      "cpm": "7195.826645",
      "ctr": "0.802568",
      "actions": [
        {
          "action_type": "link_click",
          "value": "5"
        },
        {
          "action_type": "page_engagement",
          "value": "6"
        },
        {
          "action_type": "landing_page_view",
          "value": "5"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "5"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "9"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "9"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "9"
        },
        {
          "action_type": "post_engagement",
          "value": "6"
        },
        {
          "action_type": "lead",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "9"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "9"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "9"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "239100"
        },
        {
          "action_type": "omni_view_content",
          "value": "239100"
        },
        {
          "action_type": "view_content",
          "value": "239100"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "239100"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "239100"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "8",
      "reach": "6",
      "clicks": "0",
      "spend": "71",
      "cpm": "8875",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "572",
      "reach": "485",
      "clicks": "12",
      "spend": "8573",
      "cpc": "714.416667",
      "cpm": "14987.762238",
      "ctr": "2.097902",
      "actions": [
        {
          "action_type": "link_click",
          "value": "14"
        },
        {
          "action_type": "page_engagement",
          "value": "15"
        },
        {
          "action_type": "landing_page_view",
          "value": "13"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "13"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "13"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "13"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "3"
        },
        {
          "action_type": "view_content",
          "value": "13"
        },
        {
          "action_type": "post_engagement",
          "value": "15"
        },
        {
          "action_type": "lead",
          "value": "3"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "13"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "3"
        },
        {
          "action_type": "video_view",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "13"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "13"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "343700"
        },
        {
          "action_type": "omni_view_content",
          "value": "343700"
        },
        {
          "action_type": "view_content",
          "value": "343700"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "343700"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "343700"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "555",
      "reach": "492",
      "clicks": "5",
      "spend": "6827",
      "cpc": "1365.4",
      "cpm": "12300.900901",
      "ctr": "0.900901",
      "actions": [
        {
          "action_type": "link_click",
          "value": "5"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "5"
        },
        {
          "action_type": "landing_page_view",
          "value": "6"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "6"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "6"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "6"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "3"
        },
        {
          "action_type": "view_content",
          "value": "6"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "5"
        },
        {
          "action_type": "lead",
          "value": "3"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "6"
        },
        {
          "action_type": "add_payment_info",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "3"
        },
        {
          "action_type": "omni_view_content",
          "value": "6"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "6"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "155400"
        },
        {
          "action_type": "omni_view_content",
          "value": "155400"
        },
        {
          "action_type": "add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "155400"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "155400"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "155400"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "3",
      "reach": "3",
      "clicks": "0",
      "spend": "87",
      "cpm": "29000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "189",
      "reach": "145",
      "clicks": "10",
      "spend": "4076",
      "cpc": "407.6",
      "cpm": "21566.137566",
      "ctr": "5.291005",
      "actions": [
        {
          "action_type": "link_click",
          "value": "11"
        },
        {
          "action_type": "page_engagement",
          "value": "11"
        },
        {
          "action_type": "landing_page_view",
          "value": "11"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "11"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "10"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "10"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "10"
        },
        {
          "action_type": "post_engagement",
          "value": "11"
        },
        {
          "action_type": "lead",
          "value": "2"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "10"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "2"
        },
        {
          "action_type": "omni_view_content",
          "value": "10"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "10"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "266000"
        },
        {
          "action_type": "omni_view_content",
          "value": "266000"
        },
        {
          "action_type": "view_content",
          "value": "266000"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "266000"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "266000"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "278",
      "reach": "216",
      "clicks": "10",
      "spend": "3942",
      "cpc": "394.2",
      "cpm": "14179.856115",
      "ctr": "3.597122",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "omni_purchase",
          "value": "1"
        },
        {
          "action_type": "link_click",
          "value": "10"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "2"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "3"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "2"
        },
        {
          "action_type": "page_engagement",
          "value": "10"
        },
        {
          "action_type": "purchase",
          "value": "1"
        },
        {
          "action_type": "landing_page_view",
          "value": "10"
        },
        {
          "action_type": "add_to_cart",
          "value": "3"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "10"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "18"
        },
        {
          "action_type": "complete_registration",
          "value": "2"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "3"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "18"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "4"
        },
        {
          "action_type": "view_content",
          "value": "18"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "3"
        },
        {
          "action_type": "post_engagement",
          "value": "10"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "2"
        },
        {
          "action_type": "lead",
          "value": "4"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "18"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "1"
        },
        {
          "action_type": "add_payment_info",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "4"
        },
        {
          "action_type": "omni_view_content",
          "value": "18"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "18"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "3"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "2"
        },
        {
          "action_type": "initiate_checkout",
          "value": "2"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "48900"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "142700"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "97800"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "97800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "479200"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "489"
        },
        {
          "action_type": "omni_view_content",
          "value": "479200"
        },
        {
          "action_type": "add_to_cart",
          "value": "142700"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "48900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "142700"
        },
        {
          "action_type": "purchase",
          "value": "48900"
        },
        {
          "action_type": "view_content",
          "value": "479200"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "97800"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "479200"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "479200"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "48900"
        },
        {
          "action_type": "initiate_checkout",
          "value": "97800"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "142700"
        },
        {
          "action_type": "omni_purchase",
          "value": "48900"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "48900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "142700"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "31",
      "reach": "24",
      "clicks": "1",
      "spend": "1055",
      "cpc": "1055",
      "cpm": "34032.258065",
      "ctr": "3.225806",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "1"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "25900"
        },
        {
          "action_type": "omni_view_content",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "60",
      "reach": "47",
      "clicks": "2",
      "spend": "2076",
      "cpc": "1038",
      "cpm": "34600",
      "ctr": "3.333333",
      "actions": [
        {
          "action_type": "web_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "omni_purchase",
          "value": "1"
        },
        {
          "action_type": "link_click",
          "value": "2"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "2"
        },
        {
          "action_type": "purchase",
          "value": "1"
        },
        {
          "action_type": "landing_page_view",
          "value": "2"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "2"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "3"
        },
        {
          "action_type": "view_content",
          "value": "2"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "2"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "lead",
          "value": "3"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "1"
        },
        {
          "action_type": "add_payment_info",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "3"
        },
        {
          "action_type": "omni_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "28900"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "28900"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "28900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "52800"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "289"
        },
        {
          "action_type": "omni_view_content",
          "value": "52800"
        },
        {
          "action_type": "add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "28900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "purchase",
          "value": "28900"
        },
        {
          "action_type": "view_content",
          "value": "52800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "28900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "52800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "52800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "28900"
        },
        {
          "action_type": "initiate_checkout",
          "value": "28900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "omni_purchase",
          "value": "28900"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "28900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "1",
      "reach": "1",
      "clicks": "0",
      "spend": "0",
      "cpm": "0",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "4",
      "reach": "3",
      "clicks": "0",
      "spend": "34",
      "cpm": "8500",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "65+",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "4",
      "reach": "4",
      "clicks": "0",
      "spend": "59",
      "cpm": "14750",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "65+",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120233628420970034",
      "impressions": "1",
      "reach": "1",
      "clicks": "0",
      "spend": "28",
      "cpm": "28000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "Unknown",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "204",
      "reach": "167",
      "clicks": "2",
      "spend": "2160",
      "cpc": "1080",
      "cpm": "10588.235294",
      "ctr": "0.980392",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "3"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "2"
        },
        {
          "action_type": "post_engagement",
          "value": "3"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "video_view",
          "value": "2"
        },
        {
          "action_type": "omni_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "51800"
        },
        {
          "action_type": "omni_view_content",
          "value": "51800"
        },
        {
          "action_type": "view_content",
          "value": "51800"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "51800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "51800"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "33",
      "reach": "32",
      "clicks": "0",
      "spend": "242",
      "cpm": "7333.333333",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "845",
      "reach": "661",
      "clicks": "15",
      "spend": "13174",
      "cpc": "878.266667",
      "cpm": "15590.532544",
      "ctr": "1.775148",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "3"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "2"
        },
        {
          "action_type": "omni_purchase",
          "value": "2"
        },
        {
          "action_type": "link_click",
          "value": "14"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "3"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "2"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "3"
        },
        {
          "action_type": "page_engagement",
          "value": "14"
        },
        {
          "action_type": "purchase",
          "value": "2"
        },
        {
          "action_type": "landing_page_view",
          "value": "14"
        },
        {
          "action_type": "add_to_cart",
          "value": "2"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "14"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "19"
        },
        {
          "action_type": "complete_registration",
          "value": "3"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "19"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "7"
        },
        {
          "action_type": "view_content",
          "value": "19"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "2"
        },
        {
          "action_type": "post_engagement",
          "value": "14"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "3"
        },
        {
          "action_type": "lead",
          "value": "7"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "19"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "2"
        },
        {
          "action_type": "add_payment_info",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "7"
        },
        {
          "action_type": "omni_view_content",
          "value": "19"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "19"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "3"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "3"
        },
        {
          "action_type": "initiate_checkout",
          "value": "3"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "96591"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "68800"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "128400"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "128400"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "500100"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "966"
        },
        {
          "action_type": "omni_view_content",
          "value": "500100"
        },
        {
          "action_type": "add_to_cart",
          "value": "68800"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "96591"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "68800"
        },
        {
          "action_type": "purchase",
          "value": "96591"
        },
        {
          "action_type": "view_content",
          "value": "500100"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "128400"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "500100"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "500100"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "96591"
        },
        {
          "action_type": "initiate_checkout",
          "value": "128400"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "68800"
        },
        {
          "action_type": "omni_purchase",
          "value": "96591"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "96591"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "68800"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "143",
      "reach": "126",
      "clicks": "0",
      "spend": "1766",
      "cpm": "12349.65035",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "27",
      "cpm": "13500",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "385",
      "reach": "322",
      "clicks": "6",
      "spend": "9235",
      "cpc": "1539.166667",
      "cpm": "23987.012987",
      "ctr": "1.558442",
      "actions": [
        {
          "action_type": "link_click",
          "value": "5"
        },
        {
          "action_type": "page_engagement",
          "value": "7"
        },
        {
          "action_type": "landing_page_view",
          "value": "3"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "3"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "3"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "3"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "3"
        },
        {
          "action_type": "post_engagement",
          "value": "7"
        },
        {
          "action_type": "lead",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "3"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "2"
        },
        {
          "action_type": "omni_view_content",
          "value": "3"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "3"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "77700"
        },
        {
          "action_type": "omni_view_content",
          "value": "77700"
        },
        {
          "action_type": "view_content",
          "value": "77700"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "77700"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "77700"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "163",
      "reach": "117",
      "clicks": "4",
      "spend": "2912",
      "cpc": "728",
      "cpm": "17865.030675",
      "ctr": "2.453988",
      "actions": [
        {
          "action_type": "web_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "omni_purchase",
          "value": "1"
        },
        {
          "action_type": "link_click",
          "value": "4"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "4"
        },
        {
          "action_type": "purchase",
          "value": "1"
        },
        {
          "action_type": "landing_page_view",
          "value": "4"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "4"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "5"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "5"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "5"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "4"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "lead",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "5"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "1"
        },
        {
          "action_type": "add_payment_info",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "5"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "5"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "90900"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "90900"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "90900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "129500"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "909"
        },
        {
          "action_type": "omni_view_content",
          "value": "129500"
        },
        {
          "action_type": "add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "90900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "purchase",
          "value": "90900"
        },
        {
          "action_type": "view_content",
          "value": "129500"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "90900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "129500"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "129500"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "90900"
        },
        {
          "action_type": "initiate_checkout",
          "value": "90900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "omni_purchase",
          "value": "90900"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "90900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "6",
      "cpm": "3000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "63",
      "reach": "42",
      "clicks": "3",
      "spend": "1773",
      "cpc": "591",
      "cpm": "28142.857143",
      "ctr": "4.761905",
      "actions": [
        {
          "action_type": "link_click",
          "value": "3"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "3"
        },
        {
          "action_type": "landing_page_view",
          "value": "3"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "3"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "5"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "5"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "5"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "3"
        },
        {
          "action_type": "lead",
          "value": "2"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "5"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "2"
        },
        {
          "action_type": "omni_view_content",
          "value": "5"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "5"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "129500"
        },
        {
          "action_type": "omni_view_content",
          "value": "129500"
        },
        {
          "action_type": "add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "129500"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "129500"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "129500"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "70",
      "reach": "48",
      "clicks": "2",
      "spend": "1194",
      "cpc": "597",
      "cpm": "17057.142857",
      "ctr": "2.857143",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "1"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "25900"
        },
        {
          "action_type": "omni_view_content",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "33",
      "cpm": "16500",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "6",
      "reach": "6",
      "clicks": "0",
      "spend": "422",
      "cpm": "70333.333333",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "7",
      "reach": "7",
      "clicks": "0",
      "spend": "211",
      "cpm": "30142.857143",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "4",
      "reach": "3",
      "clicks": "0",
      "spend": "92",
      "cpm": "23000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "65+",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194180034",
      "impressions": "1",
      "reach": "1",
      "clicks": "0",
      "spend": "34",
      "cpm": "34000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "65+",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "388",
      "reach": "333",
      "clicks": "0",
      "spend": "3063",
      "cpm": "7894.329897",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "46"
        },
        {
          "action_type": "post_engagement",
          "value": "46"
        },
        {
          "action_type": "video_view",
          "value": "46"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "77",
      "reach": "72",
      "clicks": "0",
      "spend": "618",
      "cpm": "8025.974026",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "6"
        },
        {
          "action_type": "post_engagement",
          "value": "6"
        },
        {
          "action_type": "video_view",
          "value": "6"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "4",
      "reach": "3",
      "clicks": "0",
      "spend": "31",
      "cpm": "7750",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "1028",
      "reach": "889",
      "clicks": "5",
      "spend": "11241",
      "cpc": "2248.2",
      "cpm": "10934.824903",
      "ctr": "0.486381",
      "actions": [
        {
          "action_type": "web_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "omni_purchase",
          "value": "1"
        },
        {
          "action_type": "link_click",
          "value": "4"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "3"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "3"
        },
        {
          "action_type": "page_engagement",
          "value": "169"
        },
        {
          "action_type": "purchase",
          "value": "1"
        },
        {
          "action_type": "landing_page_view",
          "value": "3"
        },
        {
          "action_type": "add_to_cart",
          "value": "3"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "3"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "11"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "3"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "3"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "11"
        },
        {
          "action_type": "view_content",
          "value": "11"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "3"
        },
        {
          "action_type": "post_engagement",
          "value": "169"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "3"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "11"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "1"
        },
        {
          "action_type": "add_payment_info",
          "value": "3"
        },
        {
          "action_type": "video_view",
          "value": "165"
        },
        {
          "action_type": "omni_view_content",
          "value": "11"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "11"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "3"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "3"
        },
        {
          "action_type": "initiate_checkout",
          "value": "3"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "71800"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "98700"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "129600"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "129600"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "306900"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "718"
        },
        {
          "action_type": "omni_view_content",
          "value": "306900"
        },
        {
          "action_type": "add_to_cart",
          "value": "98700"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "71800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "98700"
        },
        {
          "action_type": "purchase",
          "value": "71800"
        },
        {
          "action_type": "view_content",
          "value": "306900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "129600"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "306900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "306900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "71800"
        },
        {
          "action_type": "initiate_checkout",
          "value": "129600"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "98700"
        },
        {
          "action_type": "omni_purchase",
          "value": "71800"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "71800"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "98700"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "220",
      "reach": "201",
      "clicks": "1",
      "spend": "1862",
      "cpc": "1862",
      "cpm": "8463.636364",
      "ctr": "0.454545",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "40"
        },
        {
          "action_type": "post_engagement",
          "value": "40"
        },
        {
          "action_type": "video_view",
          "value": "39"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "297",
      "reach": "273",
      "clicks": "4",
      "spend": "5166",
      "cpc": "1291.5",
      "cpm": "17393.939394",
      "ctr": "1.346801",
      "actions": [
        {
          "action_type": "link_click",
          "value": "3"
        },
        {
          "action_type": "page_engagement",
          "value": "55"
        },
        {
          "action_type": "landing_page_view",
          "value": "2"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "2"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "2"
        },
        {
          "action_type": "post_engagement",
          "value": "55"
        },
        {
          "action_type": "lead",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "52"
        },
        {
          "action_type": "omni_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "51800"
        },
        {
          "action_type": "omni_view_content",
          "value": "51800"
        },
        {
          "action_type": "view_content",
          "value": "51800"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "51800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "51800"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "112",
      "reach": "106",
      "clicks": "0",
      "spend": "984",
      "cpm": "8785.714286",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "17"
        },
        {
          "action_type": "post_interaction_gross",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "17"
        },
        {
          "action_type": "onsite_conversion.post_net_like",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "16"
        },
        {
          "action_type": "post_reaction",
          "value": "1"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "1",
      "reach": "1",
      "clicks": "0",
      "spend": "2",
      "cpm": "2000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "66",
      "reach": "60",
      "clicks": "1",
      "spend": "1408",
      "cpc": "1408",
      "cpm": "21333.333333",
      "ctr": "1.515152",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "15"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "15"
        },
        {
          "action_type": "lead",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "add_payment_info",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "14"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "25900"
        },
        {
          "action_type": "omni_view_content",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "45",
      "reach": "42",
      "clicks": "1",
      "spend": "587",
      "cpc": "587",
      "cpm": "13044.444444",
      "ctr": "2.222222",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "11"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "11"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "10"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "25900"
        },
        {
          "action_type": "omni_view_content",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "7",
      "reach": "7",
      "clicks": "0",
      "spend": "175",
      "cpm": "25000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "6",
      "reach": "5",
      "clicks": "0",
      "spend": "66",
      "cpm": "11000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120234038194190034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "5",
      "cpm": "2500",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "1"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "65+",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "151",
      "reach": "134",
      "clicks": "1",
      "spend": "1597",
      "cpc": "1597",
      "cpm": "10576.15894",
      "ctr": "0.662252",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "29"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "29"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "28"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "25900"
        },
        {
          "action_type": "omni_view_content",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "44",
      "reach": "36",
      "clicks": "1",
      "spend": "425",
      "cpc": "425",
      "cpm": "9659.090909",
      "ctr": "2.272727",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "15"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "15"
        },
        {
          "action_type": "video_view",
          "value": "14"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "649",
      "reach": "525",
      "clicks": "22",
      "spend": "10006",
      "cpc": "454.818182",
      "cpm": "15417.565485",
      "ctr": "3.389831",
      "actions": [
        {
          "action_type": "link_click",
          "value": "23"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "203"
        },
        {
          "action_type": "landing_page_view",
          "value": "13"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "13"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "18"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "18"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "3"
        },
        {
          "action_type": "view_content",
          "value": "18"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "203"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "lead",
          "value": "3"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "18"
        },
        {
          "action_type": "add_payment_info",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "3"
        },
        {
          "action_type": "video_view",
          "value": "180"
        },
        {
          "action_type": "omni_view_content",
          "value": "18"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "18"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "48900"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "48900"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "48900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "522200"
        },
        {
          "action_type": "omni_view_content",
          "value": "522200"
        },
        {
          "action_type": "add_to_cart",
          "value": "48900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "48900"
        },
        {
          "action_type": "view_content",
          "value": "522200"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "48900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "522200"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "522200"
        },
        {
          "action_type": "initiate_checkout",
          "value": "48900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "48900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "48900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "283",
      "reach": "239",
      "clicks": "9",
      "spend": "3755",
      "cpc": "417.222222",
      "cpm": "13268.551237",
      "ctr": "3.180212",
      "actions": [
        {
          "action_type": "link_click",
          "value": "9"
        },
        {
          "action_type": "page_engagement",
          "value": "77"
        },
        {
          "action_type": "landing_page_view",
          "value": "7"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "7"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "13"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "13"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "13"
        },
        {
          "action_type": "post_engagement",
          "value": "77"
        },
        {
          "action_type": "lead",
          "value": "2"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "13"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "2"
        },
        {
          "action_type": "video_view",
          "value": "68"
        },
        {
          "action_type": "omni_view_content",
          "value": "13"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "13"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "350700"
        },
        {
          "action_type": "omni_view_content",
          "value": "350700"
        },
        {
          "action_type": "view_content",
          "value": "350700"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "350700"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "350700"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "1",
      "reach": "1",
      "clicks": "0",
      "spend": "7",
      "cpm": "7000",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "1"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "308",
      "reach": "280",
      "clicks": "11",
      "spend": "8082",
      "cpc": "734.727273",
      "cpm": "26240.25974",
      "ctr": "3.571429",
      "actions": [
        {
          "action_type": "link_click",
          "value": "11"
        },
        {
          "action_type": "page_engagement",
          "value": "103"
        },
        {
          "action_type": "landing_page_view",
          "value": "10"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "10"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "10"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "10"
        },
        {
          "action_type": "view_content",
          "value": "10"
        },
        {
          "action_type": "post_engagement",
          "value": "103"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "10"
        },
        {
          "action_type": "video_view",
          "value": "92"
        },
        {
          "action_type": "omni_view_content",
          "value": "10"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "10"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "259000"
        },
        {
          "action_type": "omni_view_content",
          "value": "259000"
        },
        {
          "action_type": "view_content",
          "value": "259000"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "259000"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "259000"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "210",
      "reach": "154",
      "clicks": "5",
      "spend": "3725",
      "cpc": "745",
      "cpm": "17738.095238",
      "ctr": "2.380952",
      "actions": [
        {
          "action_type": "link_click",
          "value": "6"
        },
        {
          "action_type": "page_engagement",
          "value": "72"
        },
        {
          "action_type": "landing_page_view",
          "value": "4"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "4"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "8"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "8"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "8"
        },
        {
          "action_type": "post_engagement",
          "value": "72"
        },
        {
          "action_type": "lead",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "8"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "66"
        },
        {
          "action_type": "omni_view_content",
          "value": "8"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "8"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "202200"
        },
        {
          "action_type": "omni_view_content",
          "value": "202200"
        },
        {
          "action_type": "view_content",
          "value": "202200"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "202200"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "202200"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "1",
      "reach": "1",
      "clicks": "0",
      "spend": "4",
      "cpm": "4000",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "1"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "114",
      "reach": "77",
      "clicks": "6",
      "spend": "3689",
      "cpc": "614.833333",
      "cpm": "32359.649123",
      "ctr": "5.263158",
      "actions": [
        {
          "action_type": "link_click",
          "value": "9"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "71"
        },
        {
          "action_type": "landing_page_view",
          "value": "8"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "8"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "11"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "11"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "11"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "71"
        },
        {
          "action_type": "lead",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "11"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "62"
        },
        {
          "action_type": "omni_view_content",
          "value": "11"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "11"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "70800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "279900"
        },
        {
          "action_type": "omni_view_content",
          "value": "279900"
        },
        {
          "action_type": "add_to_cart",
          "value": "70800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "70800"
        },
        {
          "action_type": "view_content",
          "value": "279900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "279900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "279900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "70800"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "70800"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "105",
      "reach": "64",
      "clicks": "2",
      "spend": "1817",
      "cpc": "908.5",
      "cpm": "17304.761905",
      "ctr": "1.904762",
      "actions": [
        {
          "action_type": "link_click",
          "value": "2"
        },
        {
          "action_type": "page_engagement",
          "value": "33"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "2"
        },
        {
          "action_type": "post_engagement",
          "value": "33"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "video_view",
          "value": "31"
        },
        {
          "action_type": "omni_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "65800"
        },
        {
          "action_type": "omni_view_content",
          "value": "65800"
        },
        {
          "action_type": "view_content",
          "value": "65800"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "65800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "65800"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "184",
      "cpm": "92000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "7",
      "reach": "7",
      "clicks": "0",
      "spend": "466",
      "cpm": "66571.428571",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "4"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "2"
        },
        {
          "action_type": "post_engagement",
          "value": "4"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "video_view",
          "value": "4"
        },
        {
          "action_type": "omni_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "65800"
        },
        {
          "action_type": "omni_view_content",
          "value": "65800"
        },
        {
          "action_type": "view_content",
          "value": "65800"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "65800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "65800"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "21",
      "reach": "13",
      "clicks": "4",
      "spend": "208",
      "cpc": "52",
      "cpm": "9904.761905",
      "ctr": "19.047619",
      "actions": [
        {
          "action_type": "link_click",
          "value": "5"
        },
        {
          "action_type": "page_engagement",
          "value": "18"
        },
        {
          "action_type": "landing_page_view",
          "value": "4"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "4"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "5"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "5"
        },
        {
          "action_type": "view_content",
          "value": "5"
        },
        {
          "action_type": "post_engagement",
          "value": "18"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "5"
        },
        {
          "action_type": "video_view",
          "value": "13"
        },
        {
          "action_type": "omni_view_content",
          "value": "5"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "5"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "136500"
        },
        {
          "action_type": "omni_view_content",
          "value": "136500"
        },
        {
          "action_type": "view_content",
          "value": "136500"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "136500"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "136500"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120233627908660034",
      "adset_id": "120233627908700034",
      "ad_id": "120235258650450034",
      "impressions": "1",
      "reach": "1",
      "clicks": "0",
      "spend": "4",
      "cpm": "4000",
      "ctr": "0",
      "actions": [
        {
          "action_type": "onsite_web_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "omni_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "46800"
        },
        {
          "action_type": "omni_view_content",
          "value": "46800"
        },
        {
          "action_type": "view_content",
          "value": "46800"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "46800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "46800"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "65+",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "9",
      "reach": "9",
      "clicks": "0",
      "spend": "99",
      "cpm": "11000",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "1"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "8",
      "reach": "8",
      "clicks": "0",
      "spend": "193",
      "cpm": "24125",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "1"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "49",
      "reach": "40",
      "clicks": "0",
      "spend": "1561",
      "cpm": "31857.142857",
      "ctr": "0",
      "actions": [
        {
          "action_type": "offsite_complete_registration_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "omni_complete_registration",
          "value": "1"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "12"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2"
        },
        {
          "action_type": "complete_registration",
          "value": "1"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "12"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "lead",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "12"
        },
        {
          "action_type": "omni_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_complete_registration",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "21900"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "83900"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "83900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "41800"
        },
        {
          "action_type": "omni_view_content",
          "value": "41800"
        },
        {
          "action_type": "add_to_cart",
          "value": "21900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "21900"
        },
        {
          "action_type": "view_content",
          "value": "41800"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "83900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "41800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "41800"
        },
        {
          "action_type": "initiate_checkout",
          "value": "83900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "21900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "21900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "62",
      "reach": "52",
      "clicks": "1",
      "spend": "955",
      "cpc": "955",
      "cpm": "15403.225806",
      "ctr": "1.612903",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "17"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "17"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "16"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "25900"
        },
        {
          "action_type": "omni_view_content",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "1",
      "reach": "1",
      "clicks": "0",
      "spend": "3",
      "cpm": "3000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "unknown"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "59",
      "reach": "55",
      "clicks": "0",
      "spend": "2488",
      "cpm": "42169.491525",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "9"
        },
        {
          "action_type": "post_engagement",
          "value": "9"
        },
        {
          "action_type": "video_view",
          "value": "9"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "43",
      "reach": "42",
      "clicks": "1",
      "spend": "603",
      "cpc": "603",
      "cpm": "14023.255814",
      "ctr": "2.325581",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "6"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "2"
        },
        {
          "action_type": "post_engagement",
          "value": "6"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "video_view",
          "value": "5"
        },
        {
          "action_type": "omni_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "58800"
        },
        {
          "action_type": "omni_view_content",
          "value": "58800"
        },
        {
          "action_type": "view_content",
          "value": "58800"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "58800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "58800"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "15",
      "reach": "11",
      "clicks": "1",
      "spend": "385",
      "cpc": "385",
      "cpm": "25666.666667",
      "ctr": "6.666667",
      "actions": [
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "8"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "8"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "7"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "25900"
        },
        {
          "action_type": "omni_view_content",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "18",
      "reach": "13",
      "clicks": "0",
      "spend": "365",
      "cpm": "20277.777778",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "5"
        },
        {
          "action_type": "post_engagement",
          "value": "5"
        },
        {
          "action_type": "video_view",
          "value": "5"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "1",
      "reach": "1",
      "clicks": "0",
      "spend": "25",
      "cpm": "25000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120232543449810034",
      "adset_id": "120232543449840034",
      "ad_id": "120237027737880034",
      "impressions": "6",
      "reach": "1",
      "clicks": "0",
      "spend": "13",
      "cpm": "2166.666667",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "6"
        },
        {
          "action_type": "post_engagement",
          "value": "6"
        },
        {
          "action_type": "video_view",
          "value": "6"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795480034",
      "ad_id": "120237861793810034",
      "impressions": "33",
      "reach": "24",
      "clicks": "0",
      "spend": "259",
      "cpm": "7848.484848",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795480034",
      "ad_id": "120237861793810034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "13",
      "cpm": "6500",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795480034",
      "ad_id": "120237861793810034",
      "impressions": "59",
      "reach": "55",
      "clicks": "1",
      "spend": "629",
      "cpc": "629",
      "cpm": "10661.016949",
      "ctr": "1.694915",
      "actions": [
        {
          "action_type": "web_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "omni_purchase",
          "value": "1"
        },
        {
          "action_type": "link_click",
          "value": "1"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "1"
        },
        {
          "action_type": "page_engagement",
          "value": "2"
        },
        {
          "action_type": "purchase",
          "value": "1"
        },
        {
          "action_type": "landing_page_view",
          "value": "1"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "6"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_payment_info",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_purchase",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "6"
        },
        {
          "action_type": "onsite_web_lead",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "6"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "2"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "lead",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "6"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "1"
        },
        {
          "action_type": "add_payment_info",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_lead",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "6"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "6"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "1"
        },
        {
          "action_type": "initiate_checkout",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_purchase",
          "value": "86900"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "46900"
        },
        {
          "action_type": "onsite_web_initiate_checkout",
          "value": "86900"
        },
        {
          "action_type": "omni_initiated_checkout",
          "value": "86900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "228400"
        },
        {
          "action_type": "web_app_in_store_purchase",
          "value": "869"
        },
        {
          "action_type": "omni_view_content",
          "value": "228400"
        },
        {
          "action_type": "add_to_cart",
          "value": "46900"
        },
        {
          "action_type": "onsite_web_purchase",
          "value": "86900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "46900"
        },
        {
          "action_type": "purchase",
          "value": "86900"
        },
        {
          "action_type": "view_content",
          "value": "228400"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_initiate_checkout",
          "value": "86900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "228400"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "228400"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_purchase",
          "value": "86900"
        },
        {
          "action_type": "initiate_checkout",
          "value": "86900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "46900"
        },
        {
          "action_type": "omni_purchase",
          "value": "86900"
        },
        {
          "action_type": "web_in_store_purchase",
          "value": "86900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "46900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795480034",
      "ad_id": "120237861793810034",
      "impressions": "9",
      "reach": "8",
      "clicks": "0",
      "spend": "103",
      "cpm": "11444.444444",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795480034",
      "ad_id": "120237861793810034",
      "impressions": "21",
      "reach": "18",
      "clicks": "0",
      "spend": "602",
      "cpm": "28666.666667",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795480034",
      "ad_id": "120237861793810034",
      "impressions": "7",
      "reach": "7",
      "clicks": "0",
      "spend": "238",
      "cpm": "34000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795480034",
      "ad_id": "120237861793810034",
      "impressions": "8",
      "reach": "8",
      "clicks": "0",
      "spend": "124",
      "cpm": "15500",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795480034",
      "ad_id": "120237861793810034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "6",
      "cpm": "3000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866317600034",
      "impressions": "3",
      "reach": "3",
      "clicks": "0",
      "spend": "41",
      "cpm": "13666.666667",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866317600034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "11",
      "cpm": "5500",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866317600034",
      "impressions": "3",
      "reach": "3",
      "clicks": "0",
      "spend": "45",
      "cpm": "15000",
      "ctr": "0",
      "actions": [
        {
          "action_type": "page_engagement",
          "value": "1"
        },
        {
          "action_type": "post_engagement",
          "value": "1"
        },
        {
          "action_type": "video_view",
          "value": "1"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866340690034",
      "impressions": "6",
      "reach": "6",
      "clicks": "0",
      "spend": "26",
      "cpm": "4333.333333",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866340690034",
      "impressions": "2",
      "reach": "2",
      "clicks": "0",
      "spend": "10",
      "cpm": "5000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "18-24",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866340690034",
      "impressions": "27",
      "reach": "25",
      "clicks": "2",
      "spend": "197",
      "cpc": "98.5",
      "cpm": "7296.296296",
      "ctr": "7.407407",
      "actions": [
        {
          "action_type": "link_click",
          "value": "2"
        },
        {
          "action_type": "page_engagement",
          "value": "2"
        },
        {
          "action_type": "landing_page_view",
          "value": "2"
        },
        {
          "action_type": "omni_landing_page_view",
          "value": "2"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "2"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "2"
        },
        {
          "action_type": "view_content",
          "value": "2"
        },
        {
          "action_type": "post_engagement",
          "value": "2"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "2"
        },
        {
          "action_type": "omni_view_content",
          "value": "2"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "2"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "51800"
        },
        {
          "action_type": "omni_view_content",
          "value": "51800"
        },
        {
          "action_type": "view_content",
          "value": "51800"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "51800"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "51800"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866340690034",
      "impressions": "9",
      "reach": "7",
      "clicks": "0",
      "spend": "62",
      "cpm": "6888.888889",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866340690034",
      "impressions": "7",
      "reach": "7",
      "clicks": "0",
      "spend": "73",
      "cpm": "10428.571429",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866340690034",
      "impressions": "4",
      "reach": "4",
      "clicks": "0",
      "spend": "108",
      "cpm": "27000",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "35-44",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810449230034",
      "adset_id": "120237810765700034",
      "ad_id": "120237866340690034",
      "impressions": "3",
      "reach": "3",
      "clicks": "0",
      "spend": "49",
      "cpm": "16333.333333",
      "ctr": "0",
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "45-54",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795450034",
      "ad_id": "120237866702820034",
      "impressions": "0",
      "reach": "0",
      "clicks": "0",
      "spend": "0",
      "actions": [
        {
          "action_type": "omni_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "add_to_cart",
          "value": "1"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "onsite_web_app_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "25900"
        },
        {
          "action_type": "omni_view_content",
          "value": "25900"
        },
        {
          "action_type": "add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "25900"
        },
        {
          "action_type": "omni_add_to_cart",
          "value": "25900"
        },
        {
          "action_type": "onsite_web_add_to_cart",
          "value": "25900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "female"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795450034",
      "ad_id": "120237866702820034",
      "impressions": "0",
      "reach": "0",
      "clicks": "0",
      "spend": "0",
      "actions": [
        {
          "action_type": "onsite_web_view_content",
          "value": "1"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "1"
        },
        {
          "action_type": "view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "1"
        },
        {
          "action_type": "omni_view_content",
          "value": "1"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "1"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "32900"
        },
        {
          "action_type": "omni_view_content",
          "value": "32900"
        },
        {
          "action_type": "view_content",
          "value": "32900"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "32900"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "32900"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "25-34",
      "gender": "male"
    },
    {
      "account_id": "1462607070849777",
      "campaign_id": "120237810795460034",
      "adset_id": "120237810795450034",
      "ad_id": "120237866702820034",
      "impressions": "0",
      "reach": "0",
      "clicks": "0",
      "spend": "0",
      "actions": [
        {
          "action_type": "onsite_web_view_content",
          "value": "4"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "4"
        },
        {
          "action_type": "view_content",
          "value": "4"
        },
        {
          "action_type": "offsite_content_view_add_meta_leads",
          "value": "4"
        },
        {
          "action_type": "omni_view_content",
          "value": "4"
        },
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "4"
        }
      ],
      "action_values": [
        {
          "action_type": "offsite_conversion.fb_pixel_view_content",
          "value": "110600"
        },
        {
          "action_type": "omni_view_content",
          "value": "110600"
        },
        {
          "action_type": "view_content",
          "value": "110600"
        },
        {
          "action_type": "onsite_web_view_content",
          "value": "110600"
        },
        {
          "action_type": "onsite_web_app_view_content",
          "value": "110600"
        }
      ],
      "date_start": "2026-03-24",
      "date_stop": "2026-03-24",
      "age": "55-64",
      "gender": "female"
    }
  ],
  "paging": {
    "cursors": {
      "after": "NDE2NjExODI3NzEz"
    },
    "next": "https://graph.facebook.com/v25.0/act_1462607070849777/insights?fields=account_id,campaign_id,adset_id,ad_id,impressions,reach,clicks,spend,cpc,cpm,ctr,actions,action_values&level=ad&time_range={%22since%22:%222026-03-24%22,%22until%22:%222026-03-24%22}&time_increment=1&breakdowns=age,gender&limit=100&access_token=EAAQiYuvXOQ4BRMjGFKZCDC0MEjjkSmwn0eKq4uvFyQ7WD1lEWFgX6yf8AQpD1AvWBMpDlPjvqiD3P0ewVtvY9rJiASwcOADaZCV1yPUnvtlcuEXA7P8KSsXZCSr7kM8thl7h7c0B7ZALNnXy6TAiyZBb1xK7H7PZBNZCYtQQKzEGweyUGxkm4Y43niVw2y17QZDZD&after=NDE2NjExODI3NzEz"
  }
}
```

## 9. 당일 지출 (today-spend)

https://graph.facebook.com/v25.0/act_1462607070849777/insights?fields=campaign_id,campaign_name,spend,impressions,clicks&level=campaign&time_range={"since":"2026-03-25","until":"2026-03-25"}&limit=500&access_token={TOKEN}

```json
{
  "data": [
    {
      "campaign_id": "120232543449810034",
      "campaign_name": "FB_애사비소다_미끼_구매_전환값최대화",
      "spend": "623840",
      "impressions": "57683",
      "clicks": "606",
      "date_start": "2026-03-25",
      "date_stop": "2026-03-25"
    },
    {
      "campaign_id": "120233627908660034",
      "campaign_name": "FB_애사비소다_구매_전환수최대화_골라담기",
      "spend": "534446",
      "impressions": "37637",
      "clicks": "694",
      "date_start": "2026-03-25",
      "date_stop": "2026-03-25"
    },
    {
      "campaign_id": "120237810449230034",
      "campaign_name": "FB_애사비소다_구매_전환수최대화_TROAS",
      "spend": "129469",
      "impressions": "8641",
      "clicks": "112",
      "date_start": "2026-03-25",
      "date_stop": "2026-03-25"
    },
    {
      "campaign_id": "120237810795460034",
      "campaign_name": "FB_애사비소다_구매_전환수최대화_TCPA",
      "spend": "61165",
      "impressions": "4946",
      "clicks": "64",
      "date_start": "2026-03-25",
      "date_stop": "2026-03-25"
    },
    {
      "campaign_id": "120241575359450034",
      "campaign_name": "FB_화이바_구매_전환수최대화",
      "spend": "90862",
      "impressions": "5221",
      "clicks": "93",
      "date_start": "2026-03-25",
      "date_stop": "2026-03-25"
    },
    {
      "campaign_id": "120244018711530034",
      "campaign_name": "FB_망사비소다_구매_전환값최대화",
      "spend": "16185",
      "impressions": "930",
      "clicks": "28",
      "date_start": "2026-03-25",
      "date_stop": "2026-03-25"
    },
    {
      "campaign_id": "120244025452570034",
      "campaign_name": "FB_망사비소다_미끼_구매_전환값최대화",
      "spend": "9338",
      "impressions": "703",
      "clicks": "8",
      "date_start": "2026-03-25",
      "date_stop": "2026-03-25"
    }
  ],
  "paging": {
    "cursors": {
      "before": "MAZDZD",
      "after": "NgZDZD"
    }
  }
}
```

# 영상 소스

https://graph.facebook.com/v25.0/act_1462607070849777/advideos?fields=id,title,length,source,picture&limit=10&access_token={TOKEN}

```json
{
  "data": [
    {
      "id": "973154728442792",
      "title": "Auto_Cropped_AR_4_X_5_DCO_260324_FB_CL_CLAC_PUR_CVMX_ALL_V_regular_aggro_diet-snack_fizz_jjy.mp4",
      "length": 27.117,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQNNTgs9Gld2LLodDllyyaXQswIECUqjnJ9-TJ7tyLSWOFC6kDqxV1t-bRIKZvsKnUczGcTktFaSy6s1yDraMyqtZ59HDIM975sXprHMcNzr3w.mp4?_nc_cat=105&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=w1Y3znGgQloQ7kNvwEyq25N&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjE0MjEyMDE4MTk3NTQ0NzYsImFzc2V0X2FnZV9kYXlzIjowLCJ2aV91c2VjYXNlX2lkIjoxMDEzOSwiZHVyYXRpb25fcyI6MjcsInVybGdlbl9zb3VyY2UiOiJ3d3cifQ%3D%3D&ccb=17-1&vs=90e53f61734f66af&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC9BODRGNzcwNzFFMUNBNkQzNTAwRUUxNzAzMDUwOUZCMV9tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50LzQzNDFFMTYxOUQxMjlEMTkyRjM3OUQ4REY2RkZGNzk1X2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACbY__bZ6qSGBRUCKAJDMywXQDsiDEm6XjUYGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZbaeAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQHFCW5pS4KGf50OOZ82Q_qFq542iY5enOhS2eiYt1aQP4Ozw2jVxRKPSBAO1TlQmWb88pv5E2QGFg&oh=00_Afx12LiYxE_wGZdmvcIcRIVD4zYB7woOM9qff2tHAzQSnQ&oe=69C95487&bitrate=1100996&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/657243124_1942509483030139_9045477322420995777_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=103&ccb=1-7&_nc_sid=200999&_nc_ohc=nJ_JIdwb7CUQ7kNvwEuBqfB&_nc_oc=AdqUcJddpBiuT-eL5czI0Xh0tOEuQgdowJjttw8m21XXHnMmeU068cHLwNj5BSvQhjw&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQEL16NeiISjOEX8acCUvyYGg1ARZfdpr3Fc9HmFtw65juyuY1sE0lQxsY7CH3Gm0oTQKVCIN4RLyg&oh=00_Afw-Z-Yu5JvwLX_hZr8asDujmx5d8l_qNfyiZ27HkgEKPw&oe=69C94AC0"
    },
    {
      "id": "877939325266405",
      "title": "Auto_Cropped_AR_4_X_5_DCO_260324_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_aggro_diet-snack_stomach_jjy.mp4",
      "length": 26.117,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQM36_lGNfOIaZaOPBNPhFKevxwzEJ4YhfVpudEKkpkQvxJFDmR8URGX9mkZ8SLx0C7IN2_LQ5E-rewALG6wBp84nbUnXOupp-mI2Oct6BWLUw.mp4?_nc_cat=107&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=KwQhe0nPPh8Q7kNvwGsd2Ec&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjE2MjkwOTU1OTE0NjIwNDEsImFzc2V0X2FnZV9kYXlzIjowLCJ2aV91c2VjYXNlX2lkIjoxMDEzOSwiZHVyYXRpb25fcyI6MjYsInVybGdlbl9zb3VyY2UiOiJ3d3cifQ%3D%3D&ccb=17-1&vs=3ee85cb5cd58af36&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC8yQTQwRTcxRjc0MkM5NDBBMzExMkY0RjRBOUNFNTc4MF9tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50L0I4NDlEQUJFQzBFMjA5MjJENTM4MTY2MUM5NkFGMjk4X2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACayksaA7OnkBRUCKAJDMywXQDoiDEm6XjUYGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZbaeAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQEceXdMsCJodtUAMhBeS5o_gyYz5sqks6skeJCAghFJJLEb-52mk0lT5398d1Im4rEZIsRUll3WYg&oh=00_AfwFgxnwM8FOBKSGulPY4XbvODs2dshm4ucdKwHLkt2k_A&oe=69C9628D&bitrate=1435424&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/658784604_786467404147587_2019383790028569545_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=100&ccb=1-7&_nc_sid=200999&_nc_ohc=T6RaBEFDvGkQ7kNvwHxjKYk&_nc_oc=AdovJJmQsZaCwndiL18xewKojahG0zzN2mJWrmKK50wpr3LAu5AKZ8eQNhTrAO3yCnY&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQEJNbPXeH5MQ9g5gNVuIYhPC4fHIt__dOAAvJbP8rQjn2flajnqTgYjIt1sKlv0khxSb3paG4ZQlg&oh=00_Afx6X8WozS0tWuZ9fUjdBGe9tL7Tkd8sm8gejrgZliLLTw&oe=69C96A0F"
    },
    {
      "id": "2110304993099523",
      "title": "260324_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_aggro_diet-snack_stomach_jjy.mp4",
      "length": 26.117,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQPtIeKYsYHajpHwzSmnfSR4UzSrB0peuM7DYrTxZ7_TPhNE-uy1i-W719lNSPqqK-UcmZd9a9TAaxcMXdZ5SjvbMxneRmMtrJCFUZV1_H_r6A.mp4?_nc_cat=110&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=0mCFaEkhsXEQ7kNvwGx1ldS&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjgxNDY2OTUzNTAxNDc5MiwiYXNzZXRfYWdlX2RheXMiOjAsInZpX3VzZWNhc2VfaWQiOjEwNzk5LCJkdXJhdGlvbl9zIjoyNiwidXJsZ2VuX3NvdXJjZSI6Ind3dyJ9&ccb=17-1&vs=6d86a4993de8ebc8&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC9FMzQwMTI0RTg2QUQ0OEMwRDY5N0M4NURCRTMzNzI4Rl9tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50LzA0NDQzNTQ1NzI5OTJCNTNCRDhGNjQ2RTMxNUJDQUFBX2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACaQvvODgbzyAhUCKAJDMywXQDoiDEm6XjUYGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZd6oAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQErSoeG0kX0CJIuT5tKMFx4sBqHXEv-xbnOX0uqaWQPjVckojPS3AqVsQ4-u7qgN65g8JH2iWXHwg&oh=00_AfwzEdlB7dKXvHrs_KeRj9Sn7VIL6TXEeNjLpI099kjPNQ&oe=69C94ED2&bitrate=2286799&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/656977879_1432485727995835_444675119182495626_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=110&ccb=1-7&_nc_sid=200999&_nc_ohc=sdmzkBgsEp4Q7kNvwEYTqv1&_nc_oc=AdrhoOmEhAuusn7UsHxUgiSpDCAaWh2gOFrpuX7FprFtswpqsb9bJF-oiohffld0KXw&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQHEqmLAkCHn8kALZK8OaXSTfsvxCHTyncaotBd7KyAQJcyCZtf56jo_dTryBkE6JBJzsHf01n3Qhw&oh=00_AfwW76lX2e_VbLVMUd8ic_0b-txDKGWhTwql7hYy_A3VhA&oe=69C952F3"
    },
    {
      "id": "2987441618119737",
      "title": "260324_FB_CL_CLAC_PUR_CVMX_ALL_V_regular_aggro_diet-snack_fizz_jjy.mp4",
      "length": 27.117,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQNryks31TQn2KiAQXHVy34gA6JWI8uCYGNIaLcS11Q8SGJp2-x9rELBMED4XV2kfAEP22Z8FhVxo1P2QOaiin5ATiu_Ci09VPr6eye2z-iAHA.mp4?_nc_cat=103&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=YaPOdYq1oZwQ7kNvwF5vvKz&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjgwNzIyMjAzODU1MTE5MCwiYXNzZXRfYWdlX2RheXMiOjAsInZpX3VzZWNhc2VfaWQiOjEwNzk5LCJkdXJhdGlvbl9zIjoyNywidXJsZ2VuX3NvdXJjZSI6Ind3dyJ9&ccb=17-1&vs=20964c0d7efccccc&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC84NzRCNjJCRTcwMzRFMTQ5QjE4NzQ1MTZCNDFCNDk4N19tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50LzBFNEE1REMxM0M0RTAzNTRFNkFEMkJEOEUyQ0NDQ0EyX2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACas6ubtwIrvAhUCKAJDMywXQDsiDEm6XjUYGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZd6oAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQFg-y-gUy85Za-hfADtKKYNIak8II_-r0D40ErYkoxCwPqJ6Ml-j30g176KofefndaQCsMLuCTGfQ&oh=00_AfzbnYZQ9hGX8upHXQuamELZPoXFHRbii6XSm5oL2wf3sw&oe=69C96431&bitrate=1744495&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/657478616_883397068078791_1140148655385380847_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=108&ccb=1-7&_nc_sid=200999&_nc_ohc=BrcCslZMtC8Q7kNvwFEdk3o&_nc_oc=Ado0fKHapegqVnpUsSAwhYOsC7xk-b0AkxWHxvLfxss7aXHolm4EydB6vYqVJV4exkc&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQHASLIa2Ny-ul_aXWHTPAg7N8IThkj1T6kSdk7W1TaWaZp0MJstS4-4SF5BMxFz1ZnADyOY3MpFCQ&oh=00_AfzHXvr5uo7zrJw7TkBlM9aiv6kJKqxPQJd3POYhusg4gQ&oe=69C94066"
    },
    {
      "id": "1051851667273477",
      "title": "260324_FB_CL_CLAC_PUR_CVMX_ALL_I_regular_aggro_diet-snack_stomach_jjy.mp4",
      "length": 26.117,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQNM-3nfpxqh64lGfEHSyAFc23qFNjROGcOF-6qvemD7UMN1Ovh1QzpxCDdNlwiPwweyvZ2EJd7OAWVU7osKBi-Trf5wIImP_1vn4gguCwmyHw.mp4?_nc_cat=106&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=0bYhk3oknyYQ7kNvwGMEOOX&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjIwMjcxMzQ3ODQ4MTM2MTAsImFzc2V0X2FnZV9kYXlzIjowLCJ2aV91c2VjYXNlX2lkIjoxMDc5OSwiZHVyYXRpb25fcyI6MjYsInVybGdlbl9zb3VyY2UiOiJ3d3cifQ%3D%3D&ccb=17-1&vs=2f86926bbb3a4245&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC82ODRGRDIxMUJCMEUwMTUzN0VFQjg5MjQyMkQ4MzI4NF9tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50LzBFNEZBNTZEM0UyRDIzMEI3ODhDNDlBNjhCMUMzMUEyX2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACbU6JWM4-qZBxUCKAJDMywXQDoiDEm6XjUYGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZd6oAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQHuMOCHT8Gu7688RBhHxVEw43RVO7O22hWiE6TupTvWNbdwlvw3BjQ5Gg2c7cFx7azhlakIeD0ITw&oh=00_Afyy9vED7RwzSM5VmA7Df5NyRWZPUX7OK60lwyauHZNvUg&oe=69C95F86&bitrate=2286799&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/658924880_2078527822993585_2743124977529917050_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=111&ccb=1-7&_nc_sid=200999&_nc_ohc=KitdxBCQGk8Q7kNvwGNuOwZ&_nc_oc=Ador6imIOdZWeW-RhnaC5rKgBTqRvicdqijKjmTUfXZbbjbENJiahPixgg9Yuey1VtI&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQFdTj-VyDzA4ns6eeQR7wQDSHZBgDmQoqC1k_HAP32IiqFN6vrLHwKkvQ2Mu4UWF1GFD3jrFS7Feg&oh=00_AfyXRTGttdKefc0GKR_IWIUQT3-vQo7KBaf9ekJZFlXvmg&oe=69C957E3"
    },
    {
      "id": "1665062294812070",
      "title": "Auto_Cropped_AR_4_X_5_DCO_260325_FB_CL_CLAC_PUR_ALL_V_regular_aggro_usp-sale_real100_psh.mp4",
      "length": 20.788,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQP_N_6Ozzs8Nou2XqwsbxkhaT8B4p0heXBIA-b5AjkC7N6xDpXqsF5EvKjVtCRzNa_yXRV6zlQOXlq5p3trdeDNctZWhPCrvWxEfckOxg1TVA.mp4?_nc_cat=109&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=ksrU1NKhGTMQ7kNvwFNQBFI&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjE2OTI2NDEwMDg3NjE1MTQsImFzc2V0X2FnZV9kYXlzIjowLCJ2aV91c2VjYXNlX2lkIjoxMDEzOSwiZHVyYXRpb25fcyI6MjAsInVybGdlbl9zb3VyY2UiOiJ3d3cifQ%3D%3D&ccb=17-1&vs=d707c4525bd109a7&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC9CRTQyQkExRDc3RjEwQzNDQzRFOTJBQkE1QzM0NDlBN19tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50L0RBNDZCQjUyQ0E4OTM3ODYzMDQ0QUE4RDdFMEQ5QkE2X2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACbU6vmg1tyBBhUCKAJDMywXQDTJeNT987YYGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZbaeAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQEkhZTIp7OZfztAnNuCERe9PiieWICBj_-bAngFVHdzbWPvfokkrPcWY2cq0ypUFGbnf-SwHcdvhQ&oh=00_AfzgNEa1UNY9n7V2zpHnHoi3vxAbnF8AGplARdF1FqiP5Q&oe=69C95F0B&bitrate=1502649&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/657823651_1226671825879723_4906295515309364962_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=111&ccb=1-7&_nc_sid=200999&_nc_ohc=3aLn3mURFK8Q7kNvwGOdJVg&_nc_oc=Adq0QQxVtg1z-PZGlXvY6_Tyf7-ETX1_umNdj3YjqT04vlvQwBiV5APwunbJRGNGK10&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQEDN4b_oLzTSgxdILlmtDuKKWs70HrFp5pmHZVUqDzRsutxBhF_H5gByU8yfBvWrL7f2Br59_2cfA&oh=00_Afw2hJfmLEHQ01hgbBdm91cYWObvS-lb-HAwSWwyrfV1gg&oe=69C96A74"
    },
    {
      "id": "1182998813755675",
      "title": "Auto_Cropped_AR_4_X_5_DCO_260325_FB_CL_CLAC_PUR_ALL_V_regular_usp_new-mat_matzip_nr.mp4",
      "length": 17.233,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQMWEfBz2s51cFUvbXQzmHwjcd_--k179X29TBJkosY8F0kAy9t_BvjW1-CyDcQQoxp0RWedQz2R_x24dywZs7duUTQ6FeRXDMpdocdnwIh4QA.mp4?_nc_cat=101&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=O6vk6GSlFcIQ7kNvwGEwaqR&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjE0NTkxNjQxMTU1ODAzNjMsImFzc2V0X2FnZV9kYXlzIjowLCJ2aV91c2VjYXNlX2lkIjoxMDEzOSwiZHVyYXRpb25fcyI6MTcsInVybGdlbl9zb3VyY2UiOiJ3d3cifQ%3D%3D&ccb=17-1&vs=24a587d94a867b4b&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC81NTQ3RTQ0MTAyNEQxRTAxRDdFN0M2NDRDQjk2ODk4MF9tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50LzE3NDI0RDhDQzI4MTA0OUZCNEI2QzM5MDAxRDc0REJEX2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACaW17nsw8aXBRUCKAJDMywXQDE7peNT988YGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZbaeAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQF-W8YHs34QJ0AJ6UFTI5KUPJJub54PntMhK5g6FPc0V62slNYlOPH2DAgIh5aweTRZXDXaSZJqxA&oh=00_AfxNjnJN1PJjuRYYy3SjGHZKA7d1GLv__7ZXM7LJuXpMEA&oe=69C9529B&bitrate=1490071&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/656635964_1805175117163121_7635711361241686975_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=102&ccb=1-7&_nc_sid=200999&_nc_ohc=wCF3-L3MLi8Q7kNvwFfJfOS&_nc_oc=AdplB_1jbXitz2XJWyh-CvDCA_yUqysh5v4EeSRdmtK-HeujpycRBfRuUYB2sZ8c5C8&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQEnmCFCveifv1MQSHu_pQGMsqrtEmO1oYRECpjBR4nXRLkealM-VY9bgpfslkubqxEcfqOzF5EitQ&oh=00_AfwJxn0ZFVsu9l_Ek8g_5b6us1FZZ0fWOzDJNv7LIFYiUQ&oe=69C95981"
    },
    {
      "id": "958048903224969",
      "title": "260325_FB_CL_CLAC_PUR_ALL_V_regular_aggro_usp-sale_real100_psh.mp4",
      "length": 20.787,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQPJ6b8A9lf4C_BjbZFwgy0MarWgOiEXHLjeAqX796qaaNcmr5gxiDj4a_aUIvzEo2yHllIkdetuCKnCHnOnEtOZxoU4pBot7JUCKsaQ060OQQ.mp4?_nc_cat=107&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=TScVxZUl4B0Q7kNvwGVRUv-&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjE2NTUwODgyMzI1MDk3MjgsImFzc2V0X2FnZV9kYXlzIjowLCJ2aV91c2VjYXNlX2lkIjoxMDc5OSwiZHVyYXRpb25fcyI6MjAsInVybGdlbl9zb3VyY2UiOiJ3d3cifQ%3D%3D&ccb=17-1&vs=82359641c1257be4&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC9DRDRBNEFDQjEyNTg4RDMxQzdBQUUxQTQzQ0UxMEFBOF9tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50LzZFNDcwMzI5NTkzN0NCNzJBMjlFNDVBOUJGMUY4QjlEX2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACbAxN2i6NLwBRUCKAJDMywXQDTJeNT987YYGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZd6oAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQE_3uG9iVMcbrE97_5pg0l4YMWNTMQ00HubiA4R4gu8KCSfr01qcgUYGLSs-LQF_tJGp655BpzIXg&oh=00_AfwX-wIUmtSdUtXuKzryx2F0Sc7dWozMopXDeOh1ZxeUag&oe=69C97189&bitrate=2404841&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/657048414_950125920850005_6880718367071310976_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=101&ccb=1-7&_nc_sid=200999&_nc_ohc=eYodkRmCHdYQ7kNvwGN__G5&_nc_oc=AdraLD1D-7LwmfPKIINt4nHDEviLl-MZu0X6hqshs0O_RF49XHjYp2nFXfYcg2hEgyQ&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQHf-h7zXEHpBifYe320fXZyg1EjdCPmWElhs_dhDLCKA6vOWHeTUkd_9sb7v5wBhSgv9_SA2wBnTg&oh=00_Afym36CuaIsPjq9YhfxHm22B-En_2W_o7B3Vio_0SVTI3Q&oe=69C95B7C"
    },
    {
      "id": "941926994908127",
      "title": "260325_FB_CL_CLAC_PUR_ALL_V_regular_usp_new-mat_matzip_nr.mp4",
      "length": 17.233,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQPC34dpYmprMJnA8-d1JCKwdMCixpN1assheZ9Fv4vVRthc_WGUM9VEvWS-UXJjvF1Gn2sIZNx3EbHBQhMnsq99silQGKUMPfKgYc0oqU8-xw.mp4?_nc_cat=110&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=s05r3mt3G9cQ7kNvwHMicQj&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjI2NDM0OTg0NTE5NDU2MzY1LCJhc3NldF9hZ2VfZGF5cyI6MCwidmlfdXNlY2FzZV9pZCI6MTA3OTksImR1cmF0aW9uX3MiOjE3LCJ1cmxnZW5fc291cmNlIjoid3d3In0%3D&ccb=17-1&vs=e65c30c1e3c30abf&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC83MjQ1MkVCNThERjk0RTkzNDk0ODBGMkIwMTAyRERCMF9tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50LzE2NEE5MkFFRDU1QUVGRTEzQzA2OEQ2Q0I4RUREOTk2X2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACba2ebezp71XRUCKAJDMywXQDE7peNT988YGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZd6oAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQHSRuIGqxI-NT-U1T2Qmx-r5YeeKpIwKQjT1i1E8bNR9hIN09YEKcioYCXHPS7D7Pwry898XVya4A&oh=00_AfyvLCyxZanbHLKSDONUDkR0641GcKfaudQNngZIJkfTnw&oe=69C961D2&bitrate=2328935&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/658986049_1906880216604752_7429136215588059101_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=100&ccb=1-7&_nc_sid=200999&_nc_ohc=TAurwSOjYKkQ7kNvwEcO58H&_nc_oc=AdqwiaEJyWFfN8UIbCKO1GvVbBqcFrmWhwiSdfnYnaS3nvsIxvfFUUqZpR1HsZyyx_Y&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQGTBrluTes2RUFlWhnsugm85hPxU7Yxw8kyfuhdcNi3Jza5m_GuLDeQEfC2n4xYKOq5gpC7K35o2A&oh=00_Afwu1Gve66toybaL_zCcV3EXHHoD1UXMxXMEJDvFNqWxCA&oe=69C9613C"
    },
    {
      "id": "26112626458394139",
      "title": "260324_FB_CL_CLAM_PUR_ALL_V_100won_induction_aggro-mat_throw2_nr.mp4",
      "length": 12.233,
      "source": "https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQPNt2YDSBtbVnD-xTTmFyR-K5b_8Bgbj0r3Ihtgs9eJjOOj9_duKsBNpMCTbFDJ5p75G5kt2QEj-QD68BLtKYog4I675nCIOXgzNfGQlU86cw.mp4?_nc_cat=106&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=A5k2JX0ZX5AQ7kNvwGuJyMz&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5GQUNFQk9PSy4uQzMuNzIwLmRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHAiLCJ4cHZfYXNzZXRfaWQiOjI2ODAwMjI3MTE5NTgyNTM4LCJhc3NldF9hZ2VfZGF5cyI6MCwidmlfdXNlY2FzZV9pZCI6MTA3OTksImR1cmF0aW9uX3MiOjEyLCJ1cmxnZW5fc291cmNlIjoid3d3In0%3D&ccb=17-1&vs=903a2af55f9973de&_nc_vs=HBksFQIYRWZiX2VwaGVtZXJhbC9FMTRGNzY4M0VEN0QzOERGNDMwMkY3ODM3ODQ2RTk5Nl9tdF8xX3ZpZGVvX2Rhc2hpbml0Lm1wNBUAAsgBEgAVAhhAZmJfcGVybWFuZW50LzZGNDM0MUZBM0QxODVCQjlBRkRERTBBNDVGMzExOTkzX2F1ZGlvX2Rhc2hpbml0Lm1wNBUCAsgBEgAoABgAGwKIB3VzZV9vaWwBMRJwcm9ncmVzc2l2ZV9yZWNpcGUBMRUAACaUteaVxKqbXxUCKAJDMywXQCh3S8an754YGWRhc2hfaDI2NC1iYXNpYy1nZW4yXzcyMHARAHUCZd6oAQA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&edm=AM_bLsMEAAAA&_nc_zt=28&_nc_tpa=Q5bMBQHDO_hL2Ic2SU7c8Q-HyWv6R9xhS2O6P229oF94fWO9EJtEvA4qJWdRRfCfMTkJ4zm0_y2NwxbfCQ&oh=00_Afxuj4v9BSlCOi6O5rW6ZPKec9PPDBkLbg1_T_ZxElC6hg&oe=69C93CCE&bitrate=2553125&tag=dash_h264-basic-gen2_720p",
      "picture": "https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/656806991_922224187296417_6324237579267950012_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=111&ccb=1-7&_nc_sid=200999&_nc_ohc=_WidrPuvl5gQ7kNvwE_wWcK&_nc_oc=AdqzSIfY6poAThrCbPCqKd0F8fpda4yyvr5r-CLYem8JpWIoaxFWtaLaBpmdqc-Ev4g&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx&edm=AM_bLsMEAAAA&_nc_gid=U0EHcCgGPzFfQudyXjhj6Q&_nc_tpa=Q5bMBQEEvZC0zLHjHobxVqoLxV7ltpg-gKDBp8gcXG7NtW4O7zhEyRNBKZXN0YSMuMX_jY9XwVzjHzbfQA&oh=00_Afy-smoaYCbkRCZtifK3ta65RUaA6M_b1di8Y6A9t1Ji0g&oe=69C945B3"
    }
  ],
  "paging": {
    "cursors": {
      "before": "QVFIU3liMXRCaFd6bDllamdLNF9MWjdUQnBkOWF0cnB0Y1lPZAk1qdV96QzlINnRNMlROX216UE13Y1VZAZAjdvd2NsbE8xcnd4STNma3VNY3EtVXFybU1RU0dB",
      "after": "QVFIU0VIYzFUdWNGamloemlzY01VMUItenpfaTR5RUNyMW5oNTdCQWtOQVFnVGtVbkoyQS1oSDdJa0JsZAzNka21acGdzaXVvdExGNnZAuZA0xxTDNLQmV5N1h3"
    },
    "next": "https://graph.facebook.com/v25.0/act_1462607070849777/advideos?fields=id,title,length,source,picture&limit=10&access_token=EAAQiYuvXOQ4BRMjGFKZCDC0MEjjkSmwn0eKq4uvFyQ7WD1lEWFgX6yf8AQpD1AvWBMpDlPjvqiD3P0ewVtvY9rJiASwcOADaZCV1yPUnvtlcuEXA7P8KSsXZCSr7kM8thl7h7c0B7ZALNnXy6TAiyZBb1xK7H7PZBNZCYtQQKzEGweyUGxkm4Y43niVw2y17QZDZD&after=QVFIU0VIYzFUdWNGamloemlzY01VMUItenpfaTR5RUNyMW5oNTdCQWtOQVFnVGtVbkoyQS1oSDdJa0JsZAzNka21acGdzaXVvdExGNnZAuZA0xxTDNLQmV5N1h3"
  }
}
```
