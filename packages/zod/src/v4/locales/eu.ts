import type { $ZodStringFormats } from "../core/checks.js";
import type * as errors from "../core/errors.js";
import * as util from "../core/util.js";

// values go after a colon or in parentheses so basque never inflects them
const error: () => errors.$ZodErrorMap = () => {
  const Sizable: Record<string, { unit: string; verb: string }> = {
    string: { unit: "karaktere", verb: "izan" },
    file: { unit: "byte", verb: "izan" },
    array: { unit: "elementu", verb: "izan" },
    set: { unit: "elementu", verb: "izan" },
    map: { unit: "sarrera", verb: "izan" },
  };

  function getSizing(origin: string): { unit: string; verb: string } | null {
    return Sizable[origin] ?? null;
  }

  // bare noun phrases, followed by "baliogabea"
  const FormatDictionary: {
    [k in $ZodStringFormats | (string & {})]?: string;
  } = {
    regex: "sarrera",
    email: "helbide elektroniko",
    url: "URL",
    emoji: "emoji",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO data eta ordu",
    date: "ISO data",
    time: "ISO ordu",
    duration: "ISO iraupen",
    ipv4: "IPv4 helbide",
    ipv6: "IPv6 helbide",
    mac: "MAC helbide",
    cidrv4: "IPv4 tarte",
    cidrv6: "IPv6 tarte",
    base64: "base64 kodetutako kate",
    base64url: "base64url kodetutako kate",
    json_string: "JSON kate",
    e164: "E.164 zenbaki",
    currency_code: "moneta-kode",
    credit_card: "kreditu-txartel zenbaki",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "sarrera",
  };

  // with the article, as they stand alone
  const TypeDictionary: {
    [k in errors.$ZodInvalidTypeExpected | (string & {})]?: string;
  } = {
    nan: "NaN",
    string: "katea",
    number: "zenbakia",
    boolean: "boolearra",
    array: "array",
    object: "objektua",
    set: "multzoa",
    file: "fitxategia",
    date: "data",
    bigint: "bigint-a",
    symbol: "ikurra",
    undefined: "definitu gabea",
    null: "nulua",
    function: "funtzioa",
    map: "mapa",
    record: "erregistroa",
    tuple: "tupla",
    enum: "enumerazioa",
    union: "batura",
    literal: "literala",
    promise: "promesa",
    void: "hutsa",
    never: "inoiz ez",
    unknown: "ezezaguna",
    any: "edozein",
  };

  function getTypeName(type: errors.$ZodInvalidTypeExpected, input?: unknown): string {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }

  return (issue) => {
    switch (issue.code) {
      case "invalid_type": {
        const expected = getTypeName(issue.expected);
        const receivedType = util.parsedType(issue.input);
        const received = getTypeName(receivedType, issue.input);
        if (/^[A-Z]/.test(issue.expected)) {
          return `Sarrera baliogabea: instanceof ${issue.expected} espero zen, ${received} jaso da`;
        }
        return `Sarrera baliogabea: ${expected} espero zen, ${received} jaso da`;
      }

      case "invalid_value":
        if (issue.values.length === 1)
          return `Sarrera baliogabea: ${util.stringifyPrimitive(issue.values[0])} espero zen`;
        return `Aukera baliogabea: hauetako bat espero zen: ${util.joinValues(issue.values, "|")}`;
      case "too_big": {
        const adj = issue.exact ? "zehazki " : issue.inclusive ? "<=" : "<";
        const sizing = getSizing(issue.origin);
        const origin = TypeDictionary[issue.origin] ?? issue.origin ?? "balioa";
        if (sizing) return `Handiegia (${origin}): ${adj}${issue.maximum.toString()} ${sizing.unit} espero ziren`;
        return `Handiegia (${origin}): ${adj}${issue.maximum.toString()} espero zen`;
      }
      case "too_small": {
        const adj = issue.exact ? "zehazki " : issue.inclusive ? ">=" : ">";
        const sizing = getSizing(issue.origin);
        const origin = TypeDictionary[issue.origin] ?? issue.origin;
        if (sizing) return `Txikiegia (${origin}): ${adj}${issue.minimum.toString()} ${sizing.unit} espero ziren`;
        return `Txikiegia (${origin}): ${adj}${issue.minimum.toString()} espero zen`;
      }
      case "invalid_format": {
        const _issue = issue as errors.$ZodStringFormatIssues;
        if (_issue.format === "starts_with") return `Kate baliogabea: hasiera hau izan behar du: "${_issue.prefix}"`;
        if (_issue.format === "ends_with") return `Kate baliogabea: amaiera hau izan behar du: "${_issue.suffix}"`;
        if (_issue.format === "includes") return `Kate baliogabea: hau eduki behar du: "${_issue.includes}"`;
        if (_issue.format === "regex") return `Kate baliogabea: eredu honekin bat etorri behar du: ${_issue.pattern}`;
        return `${FormatDictionary[_issue.format] ?? issue.format} baliogabea`;
      }
      case "not_multiple_of":
        return `Zenbaki baliogabea: honen multiploa izan behar du: ${issue.divisor}`;
      case "unrecognized_keys":
        return `Gako ezezagun${issue.keys.length > 1 ? "ak" : "a"}: ${util.joinValues(issue.keys, ", ")}`;
      case "invalid_key":
        return `Gako baliogabea (${TypeDictionary[issue.origin] ?? issue.origin})`;
      case "invalid_union":
        if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) {
          const opts = issue.options.map((o) => `'${o}'`).join(" | ");
          return `Bereizle-balio baliogabea. Hauetako bat espero zen: ${opts}`;
        }
        if (issue.inclusive === false) {
          return "Sarrera baliogabea: aukera bat baino gehiago bat dator";
        }
        return "Sarrera baliogabea";
      case "invalid_element":
        return `Balio baliogabea (${TypeDictionary[issue.origin] ?? issue.origin})`;
      default:
        return `Sarrera baliogabea`;
    }
  };
};

export default function (): { localeError: errors.$ZodErrorMap } {
  return {
    localeError: error(),
  };
}
