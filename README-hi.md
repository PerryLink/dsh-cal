<div align="center">

# dsh-cal

**DSH के लिए CalDAV व ICS कैलेंडर ब्रिज: अंतर्निहित CLDR Windows→IANA टाइमज़ोन मैपिंग, फ्री/बिज़ी क्वेरी और बाहरी प्रतिभागी विलोपन 4-गेट सुरक्षा**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` के लिए निर्मित · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-cal-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## मुख्य विशेषताएँ

- **अंतर्निहित CLDR टाइमज़ोन मैपिंग**: Windows टाइमज़ोन नामों (जैसे `China Standard Time`) को मानक IANA पहचानकर्ताओं (`Asia/Shanghai`) में स्वचालित रूप से परिवर्तित करता है।
- **डिफ़ॉल्ट रीड-ओनली + राइट स्वीकृति**: डिफ़ॉल्ट `readOnly: true` पर केवल 3 रीड-ओनली टूल्स उपलब्ध रहते हैं और `tools/pre-execute` पर राइट्स अवरुद्ध होते हैं; राइट मोड में Fail-Closed `ctx.approval` अनिवार्य है।
- **बाहरी प्रतिभागी विलोपन 4-गेट सुरक्षा**: `cal_delete_event` अद्वितीय UID जाँच, इवेंट सारांश, रद्दीकरण सूचना स्थिति और Fail-Closed `ctx.approval` लागू करता है।
- **ज़ीरो-प्लेनटेक्स्ट प्रमाणीकरण व सीमित सारांश**: `dsh-keyseam` (`perrylinkSecret`) द्वारा होस्ट-साइड CalDAV प्रमाणीकरण और `maxSummaryBytes` (`8192` बाइट्स) सीमा।

## त्वरित शुरुआत

अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-cal
```

डिफ़ॉल्ट रीड-ओनली मोड में `cal_list_calendars`, `cal_query_events` और `cal_free_busy` का तुरंत उपयोग करें।

## अंतर्निहित टूल्स

| टूल | डिफ़ॉल्ट स्थिति (`readOnly: true`) | उद्देश्य |
| --- | --- | --- |
| `cal_list_calendars` | उपलब्ध | कॉन्फ़िगर किए गए CalDAV कैलेंडर व लोकल `.ics` स्रोत सूचीबद्ध करता है। |
| `cal_query_events` | उपलब्ध | मानकीकृत IANA टाइमज़ोन के साथ समय-सीमा में इवेंट खोजता है। |
| `cal_free_busy` | उपलब्ध | कैलेंडरों में खाली/व्यस्त अंतराल की गणना करता है। |
| `cal_create_event` | छिपा हुआ (राइट मोड + स्वीकृति) | Fail-Closed `ctx.approval` के बाद नया इवेंट बनाता है। |
| `cal_update_event` | छिपा हुआ (राइट मोड + स्वीकृति) | Fail-Closed `ctx.approval` के बाद मौजूदा इवेंट अपडेट करता है। |
| `cal_delete_event` | छिपा हुआ (राइट मोड + 4-गेट) | बाहरी प्रतिभागियों के लिए 4-गेट सुरक्षा सहित इवेंट हटाता है। |

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-cal` प्लगइन को सक्षम या अक्षम करता है। |
| `readOnly` | `boolean` | `true` | केवल 3 रीड-ओनली टूल्स दिखाता है और `tools/pre-execute` पर राइट्स रोकता है। |
| `defaultTimeZone` | `string` | `Asia/Shanghai` | लोकल `.ics` या CalDAV क्वेरी के लिए डिफ़ॉल्ट IANA टाइमज़ोन। |
| `maxSummaryBytes` | `number` | `8192` | मॉडल को लौटाए जाने वाले इवेंट सारांश की अधिकतम बाइट सीमा। |

पूर्ण विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## इकोसिस्टम और सुरक्षा सीमा

- **क्रेडेंशियल अलगाव व SSRF सुरक्षा**: `dsh-keyseam` (`perrylinkSecret`) होस्ट-साइड प्रमाणीकरण संभालता है और नेटवर्क आउटबाउंड SSRF-संरक्षित है।
- **Fail-Closed राइट्स**: स्वीकृति न मिलने पर सभी कैलेंडर परिवर्तन तुरंत रुक जाते हैं।

## विकास और लाइसेंस

```bash
pnpm run check
```

टाइपचेक, बिल्ड, यूनिट टेस्ट, `G1–G8` गेट और 11-भाषा README सिंक जाँच चलाता है। [docs/MARKET-en.md](docs/MARKET-en.md) व [LICENSE](LICENSE) देखें।
