import { oas3_0, oas3_1, oas3_2 } from '@openlint/openlint-formats';
import { enumeration, falsy, length, pattern, schema, truthy } from '@openlint/openlint-functions';

// Every rule cites the section of the OpenEDI 3.0.0 specification it enforces:
// https://github.com/EdiNation/OpenEDI-Specification/blob/main/README.md
// Rules run on the unresolved document (resolved: false): OpenEDI's structure lives in its $refs.
// The formats are every OpenAPI 3 version, not just 3.0, so that openedi-openapi-3-0 can report a 3.1 or 3.2 file.

export { ruleset as default };

const ruleset = {
  documentationUrl: 'https://github.com/openlint/ruleset-openedi#rules',
  formats: [oas3_0, oas3_1, oas3_2],
  "aliases": {
    "Message": [
      "$.components.schemas[?(@ && @['x-openedi-message-id'])]"
    ],
    "Loop": [
      "$.components.schemas[?(@ && @['x-openedi-loop-id'])]"
    ],
    "Group": [
      "$.components.schemas[?(@ && @['x-openedi-group-type'])]"
    ],
    "Segment": [
      "$.components.schemas[?(@ && @['x-openedi-segment-id'])]"
    ],
    "Composite": [
      "$.components.schemas[?(@ && @['x-openedi-composite-id'])]"
    ],
    "ElementHolder": [
      "$.components.schemas[?(@ && (@['x-openedi-segment-id'] || @['x-openedi-composite-id']))]"
    ],
    "DataElement": [
      "#ElementHolder.properties[?(@ && !@['$ref'])]"
    ],
    "StructureMember": [
      "$.components.schemas[?(@ && (@['x-openedi-message-id'] || @['x-openedi-loop-id'] || @['x-openedi-group-type']))].properties[?(@ && !@['x-openedi-custom'])]"
    ],
    "Rule": [
      "#Message['x-openedi-rules'][*]"
    ]
  },
  "rules": {
    "openedi-openapi-3-0": {
      "description": "An OpenEDI file is an OpenAPI 3.0 document.",
      "severity": "error",
      "resolved": false,
      "given": "$",
      "then": {
        "field": "openapi",
        "function": pattern,
        "functionOptions": {
          "match": "^3\\.0\\.\\d+$"
        }
      }
    },
    "openedi-has-message": {
      "description": "The file describes at least one transaction, a schema with x-openedi-message-id.",
      "severity": "error",
      "resolved": false,
      "given": "$.components",
      "then": {
        "field": "schemas",
        "function": schema,
        "functionOptions": {
          "schema": {
            "type": "object",
            "minProperties": 1,
            "not": {
              "additionalProperties": {
                "not": {
                  "type": "object",
                  "required": [
                    "x-openedi-message-id"
                  ]
                }
              }
            }
          }
        }
      }
    },
    "openedi-message-standard": {
      "description": "A transaction states its standard, one of X12, EDIFACT, HL7, SCRIPT, TELCO or VDA.",
      "severity": "error",
      "resolved": false,
      "given": "#Message",
      "then": {
        "field": "x-openedi-message-standard",
        "function": enumeration,
        "functionOptions": {
          "values": [
            "X12",
            "EDIFACT",
            "HL7",
            "SCRIPT",
            "TELCO",
            "VDA"
          ]
        }
      }
    },
    "openedi-message-standard-defined": {
      "description": "x-openedi-message-standard is required on every transaction.",
      "severity": "error",
      "resolved": false,
      "given": "#Message",
      "then": {
        "field": "x-openedi-message-standard",
        "function": truthy
      }
    },
    "openedi-message-version": {
      "description": "Write x-openedi-message-version whenever you know it, even when the file has one transaction.",
      "severity": "warn",
      "resolved": false,
      "given": "#Message",
      "then": {
        "field": "x-openedi-message-version",
        "function": truthy
      }
    },
    "openedi-message-id-case": {
      "description": "IDs are upper case, as the guide writes them.",
      "severity": "error",
      "resolved": false,
      "given": "#Message['x-openedi-message-id']",
      "then": {
        "function": pattern,
        "functionOptions": {
          "match": "^[A-Z0-9]+$"
        }
      }
    },
    "openedi-structure-by-reference": {
      "description": "A transaction, loop or group refers to its segments, loops and groups with $ref, or an array of $ref; it never contains a schema inline.",
      "severity": "error",
      "resolved": false,
      "given": "#StructureMember",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "oneOf": [
              {
                "required": [
                  "$ref"
                ]
              },
              {
                "required": [
                  "type",
                  "items"
                ],
                "properties": {
                  "type": {
                    "const": "array"
                  },
                  "items": {
                    "type": "object",
                    "required": [
                      "$ref"
                    ]
                  }
                }
              }
            ]
          }
        }
      }
    },
    "openedi-loop-id-case": {
      "description": "Loop IDs are upper case, such as N1, PO1 or 2000A.",
      "severity": "error",
      "resolved": false,
      "given": "#Loop['x-openedi-loop-id']",
      "then": {
        "function": pattern,
        "functionOptions": {
          "match": "^[A-Z0-9]+$"
        }
      }
    },
    "openedi-loop-has-required": {
      "description": "The first segment of a loop starts it, so it should be required; a loop with no required list cannot say so.",
      "severity": "warn",
      "resolved": false,
      "given": "#Loop",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "required": [
              "required"
            ],
            "properties": {
              "required": {
                "type": "array",
                "minItems": 1
              }
            }
          }
        }
      }
    },
    "openedi-loop-seq": {
      "description": "x-openedi-loop-seq is the position (from 1) of the data element in the loop's first segment that numbers occurrences.",
      "severity": "error",
      "resolved": false,
      "given": "#Loop['x-openedi-loop-seq']",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "type": "integer",
            "minimum": 1
          }
        }
      }
    },
    "openedi-loop-seq-offset": {
      "description": "x-openedi-loop-seq-offset is a whole number, and only means something next to x-openedi-loop-seq.",
      "severity": "error",
      "resolved": false,
      "given": "$.components.schemas[?(@ && @['x-openedi-loop-seq-offset'] !== undefined)]",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "required": [
              "x-openedi-loop-seq"
            ],
            "properties": {
              "x-openedi-loop-seq-offset": {
                "type": "integer",
                "minimum": 0
              }
            }
          }
        }
      }
    },
    "openedi-group-type": {
      "description": "The group type is written exactly as anyOf, oneOf or seqOf.",
      "severity": "error",
      "resolved": false,
      "given": "#Group",
      "then": {
        "field": "x-openedi-group-type",
        "function": enumeration,
        "functionOptions": {
          "values": [
            "anyOf",
            "oneOf",
            "seqOf"
          ]
        }
      }
    },
    "openedi-segment-id-case": {
      "description": "Segment IDs are upper case, such as BEG or NM1.",
      "severity": "error",
      "resolved": false,
      "given": "#Segment['x-openedi-segment-id']",
      "then": {
        "function": pattern,
        "functionOptions": {
          "match": "^[A-Z0-9]+$"
        }
      }
    },
    "openedi-composite-id-case": {
      "description": "Composite IDs are upper case, such as C040.",
      "severity": "error",
      "resolved": false,
      "given": "#Composite['x-openedi-composite-id']",
      "then": {
        "function": pattern,
        "functionOptions": {
          "match": "^[A-Z0-9]+$"
        }
      }
    },
    "openedi-segment-codes": {
      "description": "x-openedi-segment-codes is an array of up to two code-list schema names, or null; [] means no identifying codes.",
      "severity": "error",
      "resolved": false,
      "given": "#Segment['x-openedi-segment-codes']",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "type": "array",
            "maxItems": 2,
            "items": {
              "type": [
                "string",
                "null"
              ]
            }
          }
        }
      }
    },
    "openedi-syntax-notes": {
      "description": "A syntax note is P, R, E, C or L followed by two or more two-digit positions, such as R0203.",
      "severity": "error",
      "resolved": false,
      "given": "#ElementHolder['x-openedi-syntax'][*]",
      "then": {
        "function": pattern,
        "functionOptions": {
          "match": "^[PRECL](\\d{2}){2,}$"
        }
      }
    },
    "openedi-situational-notes": {
      "description": "A situational note is N or I with positions (N0405), or R or E with two positions and codes after underscores (R0302_1_2).",
      "severity": "error",
      "resolved": false,
      "given": "#ElementHolder['x-openedi-situational'][*]",
      "then": {
        "function": pattern,
        "functionOptions": {
          "match": "^([NI](\\d{2})+|[RE]\\d{4}(_[^_]+)+)$"
        }
      }
    },
    "openedi-element-id": {
      "description": "Every data element of a segment or composite carries x-openedi-element-id, its number in the standard's dictionary.",
      "severity": "error",
      "resolved": false,
      "given": "#DataElement",
      "then": {
        "field": "x-openedi-element-id",
        "function": truthy
      }
    },
    "openedi-element-string": {
      "description": "Every data element is a string, or an array of strings when it repeats; numbers and dates stay strings, as in the EDI.",
      "severity": "error",
      "resolved": false,
      "given": "#DataElement",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "oneOf": [
              {
                "properties": {
                  "type": {
                    "const": "string"
                  }
                },
                "required": [
                  "type"
                ]
              },
              {
                "properties": {
                  "type": {
                    "const": "array"
                  },
                  "items": {
                    "type": "object",
                    "properties": {
                      "type": {
                        "const": "string"
                      }
                    },
                    "required": [
                      "type"
                    ]
                  }
                },
                "required": [
                  "type",
                  "items"
                ]
              }
            ]
          }
        }
      }
    },
    "openedi-element-repeat-max": {
      "description": "A data element that repeats is an array with maxItems, the guide's repeat count.",
      "severity": "warn",
      "resolved": false,
      "given": "#DataElement",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "if": {
              "properties": {
                "type": {
                  "const": "array"
                }
              },
              "required": [
                "type"
              ]
            },
            "then": {
              "required": [
                "maxItems"
              ]
            }
          }
        }
      }
    },
    "openedi-element-min-length": {
      "description": "Write minLength for every data element that is not a code, including 0 when the guide allows an empty value.",
      "severity": "warn",
      "resolved": false,
      "given": "#DataElement",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "if": {
              "properties": {
                "type": {
                  "const": "string"
                }
              },
              "not": {
                "required": [
                  "allOf"
                ]
              }
            },
            "then": {
              "required": [
                "minLength"
              ]
            }
          }
        }
      }
    },
    "openedi-element-max-length": {
      "description": "Write maxLength, the guide's maximum, for every data element that is not a code.",
      "severity": "warn",
      "resolved": false,
      "given": "#DataElement",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "if": {
              "properties": {
                "type": {
                  "const": "string"
                }
              },
              "not": {
                "required": [
                  "allOf"
                ]
              }
            },
            "then": {
              "required": [
                "maxLength"
              ]
            }
          }
        }
      }
    },
    "openedi-element-format": {
      "description": "A data element that is not a code has a format from the OpenEDI data type table (X12_AN, EDIFACT_N2, HL7_DTM, TELCO_D4, VDA_DT ...).",
      "severity": "error",
      "resolved": false,
      "given": "#DataElement",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "if": {
              "properties": {
                "type": {
                  "const": "string"
                }
              },
              "not": {
                "required": [
                  "allOf"
                ]
              }
            },
            "then": {
              "required": [
                "format"
              ],
              "properties": {
                "format": {
                  "pattern": "^(X12_(AN|N[0-7]?|R|DT|TM)|EDIFACT_(AN|A|N[0-7]?)|HL7_(AN|N|DT|TM|DTM)|ANY|NCPDP_(DT|TM)|TELCO_(AN|N[0-3]?|NX|D2|D4|DT|TM)|VDA_(AN|N[0-7]?|DT|TM))$"
                }
              }
            }
          }
        }
      }
    },
    "openedi-code-element-uses-allof": {
      "description": "A data element of type ID has no format of its own; it refers to its code list with allOf.",
      "severity": "error",
      "resolved": false,
      "given": "#DataElement",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "if": {
              "required": [
                "allOf"
              ]
            },
            "then": {
              "not": {
                "required": [
                  "format"
                ]
              }
            }
          }
        }
      }
    },
    "openedi-code-list-has-codes": {
      "description": "A code list (format <STANDARD>_ID_...) lists its codes in enum, or is marked x-openedi-code-list when the guide leaves the codes to the trading partners; otherwise it is read as text.",
      "severity": "error",
      "resolved": false,
      "given": "$.components.schemas[*]",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "if": {
              "required": [
                "format"
              ],
              "properties": {
                "format": {
                  "type": "string",
                  "pattern": "_ID_"
                }
              }
            },
            "then": {
              "oneOf": [
                {
                  "required": [
                    "enum"
                  ]
                },
                {
                  "required": [
                    "x-openedi-code-list"
                  ],
                  "properties": {
                    "x-openedi-code-list": {
                      "const": true
                    }
                  }
                }
              ]
            }
          }
        }
      }
    },
    "openedi-code-list-not-empty": {
      "description": "An empty enum isn't allowed in OpenAPI; use x-openedi-code-list instead.",
      "severity": "error",
      "resolved": false,
      "given": "$.components.schemas[*].enum",
      "then": {
        "function": length,
        "functionOptions": {
          "min": 1
        }
      }
    },
    "openedi-rule-id": {
      "description": "Every rule has an id; its errors are reported with it.",
      "severity": "error",
      "resolved": false,
      "given": "#Rule",
      "then": {
        "field": "id",
        "function": truthy
      }
    },
    "openedi-rule-shape": {
      "description": "Each rule has exactly one of assert, usage, codes, or values/patterns, and usage, codes, values and patterns need a target.",
      "severity": "error",
      "resolved": false,
      "given": "#Rule",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "oneOf": [
              {
                "required": [
                  "assert"
                ],
                "not": {
                  "anyOf": [
                    {
                      "required": [
                        "usage"
                      ]
                    },
                    {
                      "required": [
                        "codes"
                      ]
                    },
                    {
                      "required": [
                        "values"
                      ]
                    },
                    {
                      "required": [
                        "patterns"
                      ]
                    }
                  ]
                }
              },
              {
                "required": [
                  "usage",
                  "target"
                ],
                "not": {
                  "anyOf": [
                    {
                      "required": [
                        "assert"
                      ]
                    },
                    {
                      "required": [
                        "codes"
                      ]
                    },
                    {
                      "required": [
                        "values"
                      ]
                    },
                    {
                      "required": [
                        "patterns"
                      ]
                    }
                  ]
                }
              },
              {
                "required": [
                  "codes",
                  "target"
                ],
                "not": {
                  "anyOf": [
                    {
                      "required": [
                        "assert"
                      ]
                    },
                    {
                      "required": [
                        "usage"
                      ]
                    },
                    {
                      "required": [
                        "values"
                      ]
                    },
                    {
                      "required": [
                        "patterns"
                      ]
                    }
                  ]
                }
              },
              {
                "required": [
                  "target"
                ],
                "anyOf": [
                  {
                    "required": [
                      "values"
                    ]
                  },
                  {
                    "required": [
                      "patterns"
                    ]
                  }
                ],
                "not": {
                  "anyOf": [
                    {
                      "required": [
                        "assert"
                      ]
                    },
                    {
                      "required": [
                        "usage"
                      ]
                    },
                    {
                      "required": [
                        "codes"
                      ]
                    }
                  ]
                }
              }
            ]
          }
        }
      }
    },
    "openedi-rule-values": {
      "description": "usage is required or notused; error is balancing, code or pattern; snip is 1 to 4; enabled is a boolean.",
      "severity": "error",
      "resolved": false,
      "given": "#Rule",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "properties": {
              "usage": {
                "enum": [
                  "required",
                  "notused"
                ]
              },
              "error": {
                "enum": [
                  "balancing",
                  "code",
                  "pattern"
                ]
              },
              "snip": {
                "type": "integer",
                "minimum": 1,
                "maximum": 4
              },
              "enabled": {
                "type": "boolean"
              },
              "codes": {
                "type": "array",
                "minItems": 1
              },
              "values": {
                "type": "array"
              },
              "patterns": {
                "type": "array"
              }
            }
          }
        }
      }
    },
    "openedi-rules-x12-only": {
      "description": "Rules are for X12 only; on another standard they are not checked.",
      "severity": "warn",
      "resolved": false,
      "given": "$.components.schemas[?(@ && @['x-openedi-rules'] && @['x-openedi-message-standard'] !== 'X12')]",
      "then": {
        "field": "x-openedi-message-standard",
        "function": falsy
      }
    },
    "openedi-custom-property": {
      "description": "x-openedi-custom is true, or an object whose source is const, element, sum, count, context or expr; const needs a value and the rest a ref. Its type is string, integer, number or boolean.",
      "severity": "error",
      "resolved": false,
      "given": "$.components.schemas[*].properties[?(@ && @['x-openedi-custom'] !== undefined)]",
      "then": {
        "function": schema,
        "functionOptions": {
          "schema": {
            "properties": {
              "type": {
                "enum": [
                  "string",
                  "integer",
                  "number",
                  "boolean"
                ]
              },
              "x-openedi-custom": {
                "oneOf": [
                  {
                    "const": true
                  },
                  {
                    "type": "object",
                    "required": [
                      "source"
                    ],
                    "properties": {
                      "source": {
                        "enum": [
                          "const",
                          "element",
                          "sum",
                          "count",
                          "context",
                          "expr"
                        ]
                      }
                    },
                    "if": {
                      "properties": {
                        "source": {
                          "const": "const"
                        }
                      }
                    },
                    "then": {
                      "required": [
                        "value"
                      ]
                    },
                    "else": {
                      "required": [
                        "ref"
                      ]
                    }
                  }
                ]
              }
            }
          }
        }
      }
    }
  }
};
