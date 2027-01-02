# dsh-research-core

**REP v1 — DeepSeek Harness शोध प्लगइन परिवार के लिए साझा Research Evidence Protocol, कंटेंट-एड्रेस्ड स्टोर और सत्यापनकर्ता।**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-research-core plugin card in DeepSeek Harness Web UI](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

## अवलोकन

`dsh-research-core` DeepSeek Harness शोध प्लगइन परिवार की साझा नींव है। यह **REP v1** (Research Evidence Protocol) को परिभाषित करता है, एक SHA-256 कंटेंट-एड्रेस्ड साक्ष्य स्टोर प्रदान करता है, और एक स्टैंडअलोन `dsh-rep-verify` CLI शामिल करता है ताकि किसी भी शोध आउटपुट की स्वतंत्र रूप से पुनर्गणना और ऑडिट किया जा सके।

प्रत्येक सत्यापन, उद्धरण, सांख्यिकीय और व्यवस्थित-समीक्षा प्लगइन को समान साक्ष्य स्कीमा और छेड़छाड़-रोधी सील देकर, यह बहु-प्लगइन शोध वर्कफ़्लो को एक एकल सत्यापन योग्य ऑडिट ट्रेल में बदल देता है।

## त्वरित शुरुआत

अपने DeepSeek Harness प्रोफ़ाइल में पैकेज इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-research-core
```

माउंट होने के बाद, सहयोगी शोध प्लगइन स्वचालित रूप से `ctx.researchEvidence` सेवा का पता लगाते हैं और साझा `.research-rep` स्टोर में साक्ष्य, स्नैपशॉट और ऑडिट इवेंट लिखते हैं। किसी भी निर्यातित `.rep.json` रिकॉर्ड को ऑफ़लाइन सत्यापित करने के लिए:

```bash
npx dsh-rep-verify path/to/record.rep.json
```

## मुख्य क्षमताएँ

- **REP v1 स्कीमा और प्रकार**: 9 मुख्य इकाइयों — `SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent`, और `ReportManifest` — के लिए JSON Schema और TypeScript प्रकार परिभाषित करता है, जिन्हें पोर्टेबल `.rep.json` `ResearchRecord` में बंडल किया जाता है।
- **कंटेंट-एड्रेस्ड स्नैपशॉट स्टोर**: `objects/<sha256>` के तहत SHA-256 डाइजेस्ट द्वारा स्रोत प्रतिक्रियाओं और आर्टिफैक्ट्स को संग्रहीत करता है ताकि प्रत्येक उद्धरण या मेटाडेटा जाँच अपरिवर्तनीय बाइट्स की ओर संकेत करे।
- **कैनोनिकल मैनिफ़ेस्ट सील और ऑडिट चेन**: रिकॉर्ड मैनिफ़ेस्ट पर एक कैनोनिकल JSON सील की गणना करता है और हैश-चेन्ड ऑडिट इवेंट बनाए रखता है ताकि छेड़छाड़ का तुरंत पता चल सके।
- **SARIF 2.1.0 निर्यात**: CI पाइपलाइनों और कोड-स्कैनिंग व्यूअर के लिए सत्यापन निष्कर्षों को मानक SARIF 2.1.0 रिपोर्ट में सीरियलाइज़ करता है।
- **स्टैंडअलोन ऑफ़लाइन सत्यापनकर्ता**: होस्ट चलाए बिना स्नैपशॉट को फिर से हैश करने, शब्दशः उद्धरण खोजने और मैनिफ़ेस्ट सील की पुनर्गणना करने के लिए `dsh-rep-verify` CLI शामिल है।

## यह कैसे काम करता है

![dsh-research-core REP v1 architecture flow](docs/assets/dsh-research-core-flow-v5-light.svg)

1. शोध प्लगइन स्रोत पंजीकृत करने, अपरिवर्तनीय बाइट स्नैपशॉट संग्रहीत करने, शब्दशः अंश एंकर करने और नियतात्मक जाँच रिकॉर्ड करने के लिए `ctx.researchEvidence` विधियों को कॉल करते हैं।
2. प्रत्येक लेखन सक्रिय कार्यक्षेत्र के `.research-rep` स्टोर में संरचित प्रविष्टियाँ जोड़ता है और क्रमिक रूप से `AuditEvent` हैश को जोड़ता है।
3. जब कोई वर्कफ़्लो `ResearchRecord` (`.rep.json`) को सील करता है, तो `dsh-research-core` एक कैनोनिकल मैनिफ़ेस्ट डाइजेस्ट की गणना करता है और वैकल्पिक रूप से निष्कर्षों को `ctx.researchReport` से जोड़ता है।
4. `dsh-rep-verify` स्वतंत्र रूप से `.rep.json` फ़ाइल पढ़ता है, प्रत्येक स्नैपशॉट हैश और उद्धरण एंकर को सत्यापित करता है, और `verified` की रिपोर्ट करता है या सटीक अखंडता विसंगतियाँ सूचीबद्ध करता है।

## कमांड, टूल और UI

`dsh-research-core` स्टैंडअलोन LLM चैट टूल के बजाय एक साझा रनटाइम सेवा (`ctx.researchEvidence`) और एक CLI सत्यापनकर्ता प्रदान करता है:

| सतह | नाम | उद्देश्य |
| --- | --- | --- |
| सेवा | `ctx.researchEvidence` | सहयोगी प्लगइन्स के लिए साझा REP v1 स्टोर, स्नैपशॉट, एंकर, दावा, जाँच, ऑडिट और सील API |
| ब्रिज | `ctx.researchReport` | सीलबंद REP रिकॉर्ड को शोध रिपोर्ट जनरेशन से जोड़ने वाला वैकल्पिक एकीकरण |
| CLI | `dsh-rep-verify` | ऑफ़लाइन सत्यापनकर्ता जो मैनिफ़ेस्ट सील, स्नैपशॉट SHA-256 हैश और शब्दशः उद्धरण एंकर की पुनर्गणना करता है |

## कॉन्फ़िगरेशन

प्लगइन बिना किसी अनिवार्य कॉन्फ़िगरेशन के तुरंत काम करता है। वैकल्पिक स्टोर पथ, सीलिंग व्यवहार और स्कीमा विकल्प [docs/configuration.md](docs/configuration.md) में प्रलेखित हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-स्थानीय भंडारण**: सक्रिय कार्यक्षेत्र में कॉन्फ़िगर की गई `.research-rep` निर्देशिका के भीतर ही लिखता है; कोई आउटबाउंड नेटवर्क अनुरोध नहीं करता और कोई बाहरी LLM API कॉल नहीं करता।
- **नियतात्मक सत्यापन**: `not_found` या अनुपस्थित साक्ष्य को स्पष्ट रूप से `skipped` या `unchecked` के रूप में दर्ज किया जाता है, कभी भी पास या फेल निर्णय के रूप में नहीं गढ़ा जाता।
- **अखंडता बनाम सत्यता**: मैनिफ़ेस्ट सील साबित करती है कि संग्रहीत स्नैपशॉट और जाँच परिणाम सील होने के बाद से बदले नहीं गए हैं; यह दर्ज की गई जाँच से परे बाहरी वैज्ञानिक वैधता का स्वतंत्र निर्णय नहीं करती।

## संगतता

<!-- automd:compat -->
DeepSeek Harness `>= 0.3.0-rc.4 < 0.4.0-0 || >= 0.4.0-rc.1 < 0.5.0-0` · Node.js `^22.19.0 || >=24.9.0` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **331** (2026-12-21 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-12-21:2026-12-21/dsh-research-core); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## एक्सटेंशन और उन्नत उपयोग

- **REP-संगत प्लगइन बनाना**: `dsh-research-core` से REP v1 TypeScript प्रकार और स्कीमा इम्पोर्ट करें और `researchEvidence` को वैकल्पिक Cordis सेवा के रूप में इंजेक्ट करें ताकि स्टैंडअलोन इंस्टॉल होने पर आपका प्लगइन सुचारू रूप से काम करे।
- **CI/CD ऑडिट गेट्स**: `.rep.json` आर्टिफैक्ट्स को सत्यापित करने और SARIF 2.1.0 निदान निर्यात करने के लिए निरंतर एकीकरण में `dsh-rep-verify` चलाएँ।

## अक्सर पूछे जाने वाले प्रश्न

**यदि मैं `dsh-research-pack` का उपयोग करता हूँ, तो क्या मुझे `dsh-research-core` को मैन्युअल रूप से इंस्टॉल करना होगा?**
नहीं। `dsh-research-pack` 11 सहयोगी शोध प्लगइन्स के साथ `dsh-research-core` को बंडल करता है।

**क्या `dsh-rep-verify` DeepSeek Harness इंस्टॉल हुए बिना चल सकता है?**
हाँ। `dsh-rep-verify` एक स्टैंडअलोन Node.js CLI है जो `.rep.json` रिकॉर्ड पढ़ता है और ऑफ़लाइन हैश, सील तथा एंकर सत्यापित करता है।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-research-core` DeepSeek Harness शोध प्लगइन सुइट (`dsh-cite-verify`, `dsh-claim-verify`, `dsh-doc-anchor`, `dsh-statcheck`, `dsh-retraction-watch`, `dsh-repro-audit`, `dsh-sr-ledger`, `dsh-meta-analysis`, `dsh-manuscript-check`, `dsh-dataset-card`, `dsh-dmp`, आदि) की आधारभूत परत है। [docs/family.md](docs/family.md) में पूरा प्लगइन कैटलॉग देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 लाइसेंस](LICENSE) के तहत लाइसेंस प्राप्त। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।

<!-- automd:footer -->
