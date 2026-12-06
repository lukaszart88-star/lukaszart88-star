// Synthetic demonstration presets; no client data.
export const scenarios = {
  "workflow": [
    {
      "label": "Operations triage",
      "input": [
        {
          "id": "req-001",
          "category": "support",
          "severity": "medium",
          "summary": "Account access issue"
        },
        {
          "id": "req-002",
          "category": "security",
          "severity": "high",
          "summary": "Suspicious sign-in"
        },
        {
          "id": "req-003",
          "category": "billing",
          "severity": "low",
          "summary": "Invoice clarification"
        },
        {
          "id": "req-001",
          "category": "support",
          "severity": "medium",
          "summary": "Account access issue"
        }
      ]
    },
    {
      "label": "Conflicting records & escalation",
      "input": [
        {
          "id": "req-101",
          "category": "sales",
          "severity": "low",
          "summary": "New enterprise inquiry"
        },
        {
          "id": "req-101",
          "category": "sales",
          "severity": "high",
          "summary": "Different inquiry"
        },
        {
          "id": "req-102",
          "category": "support",
          "severity": "critical",
          "summary": "Service disruption"
        },
        {
          "id": "req-103",
          "category": "unknown",
          "severity": "low",
          "summary": "Unclassified request"
        }
      ]
    }
  ],
  "knowledge": [
    {
      "label": "Refund policy lookup",
      "input": {
        "query": "refund requests",
        "documents": [
          {
            "id": "refund-policy",
            "text": "Refund requests are accepted within 30 days of purchase."
          },
          {
            "id": "security-policy",
            "text": "Security incidents require immediate escalation."
          },
          {
            "id": "support-hours",
            "text": "Customer support operates Monday to Friday."
          }
        ],
        "k": 2
      }
    },
    {
      "label": "No matching evidence",
      "input": {
        "query": "international shipping",
        "documents": [
          {
            "id": "refund-policy",
            "text": "Refund requests are accepted within 30 days of purchase."
          },
          {
            "id": "security-policy",
            "text": "Security incidents require immediate escalation."
          }
        ],
        "k": 2
      }
    }
  ],
  "evaluation": [
    {
      "label": "Support answer quality",
      "input": [
        {
          "id": "case-01",
          "response": "Refunds are available within 30 days [refund-policy].",
          "required": [
            "30 days"
          ],
          "forbidden": [
            "guaranteed"
          ],
          "allowedSources": [
            "refund-policy"
          ],
          "requireCitation": true
        },
        {
          "id": "case-02",
          "response": "All refunds are guaranteed [unknown].",
          "required": [
            "30 days"
          ],
          "forbidden": [
            "guaranteed"
          ],
          "allowedSources": [
            "refund-policy"
          ],
          "requireCitation": true
        }
      ]
    },
    {
      "label": "Citation and escalation checks",
      "input": [
        {
          "id": "case-03",
          "response": "Escalate the incident immediately [security-policy].",
          "required": [
            "escalate",
            "immediately"
          ],
          "forbidden": [
            "ignore"
          ],
          "allowedSources": [
            "security-policy"
          ],
          "requireCitation": true
        },
        {
          "id": "case-04",
          "response": "Escalate the incident immediately.",
          "required": [
            "escalate",
            "immediately"
          ],
          "forbidden": [
            "ignore"
          ],
          "allowedSources": [
            "security-policy"
          ],
          "requireCitation": true
        }
      ]
    }
  ]
};

function summarize(mode,result){
  if(mode==="workflow")return [
    {label:"Requests processed",value:result.length},
    {label:"Routed",value:result.filter(x=>x.status==="routed").length},
    {label:"Human review",value:result.filter(x=>x.humanReview===true).length},
    {label:"Suppressed / rejected",value:result.filter(x=>x.status!=="routed").length}
  ];
  if(mode==="knowledge")return [
    {label:"Evidence",value:result.status==="evidence-found"?"Found":"Insufficient"},
    {label:"Sources",value:result.sources.length},
    {label:"Top term coverage",value:result.sources.length?`${Math.round(result.sources[0].coverage*100)}%`:"—"}
  ];
  if(mode==="evaluation")return [
    {label:"Cases",value:result.total},
    {label:"Passed",value:result.passed},
    {label:"Failed",value:result.failed},
    {label:"Pass rate",value:`${Math.round(result.passRate*100)}%`}
  ];
  throw new Error("Unknown demo mode");
}
export { summarize };
