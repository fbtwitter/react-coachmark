import { api } from "./base";

export default api({
  detailCoachmark: {
    method: "get",
    service: "cita",
    path: "/api/v1/coachmark/:coachmarkId",
  },
  previewCoachmark: {
    method: "get",
    service: "cita",
    path: "/api/v1/coachmark/preview/:coachmarkId",
  },
  detailScenario: {
    method: "get",
    service: "cita",
    path: "/api/v1/coachmark/scenario/:scenarioId",
  },
  completeScenario: {
    method: "post",
    service: "cita",
    path: "/api/v1/coachmark/complete/:scenarioId",
  },
  skipScenario: {
    method: "post",
    service: "cita",
    path: "/api/v1/coachmark/close/:scenarioId",
  },
  listFAQ: {
    method: "get",
    service: "cita",
    path: "/api/v1/faq",
  },
  tsmActionTrigger: {
    method: "post",
    service: "cita",
    path: "/api/v1/action/trigger",
  },
  suggestionFAQ: {
    method: "post",
    service: "cita",
    path: "/api/v1/rating/faq",
  },
  settingFAQ: {
    method: "get",
    service: "cita",
    path: "/api/v1/setting/faq",
  },
});
