# ODK XForms Specification Reference

> Local reference for the ODK XForms specification.
> Official spec: https://getodk.github.io/xforms-spec/

---

## Table of Contents

1. [Document Structure](#1-document-structure)
2. [Namespaces](#2-namespaces)
3. [Model Section](#3-model-section)
4. [Body Section](#4-body-section)
5. [Data Types](#5-data-types)
6. [Binding Attributes](#6-binding-attributes)
7. [Form Controls](#7-form-controls)
8. [Appearances](#8-appearances)
9. [Translations (itext)](#9-translations-itext)
10. [XPath Functions](#10-xpath-functions)
11. [Metadata](#11-metadata)
12. [Common Patterns](#12-common-patterns)
13. [Validation Checklist](#13-validation-checklist)

---

## 1. Document Structure

An XForm document has two main sections within `<h:html>`:

```xml
<?xml version="1.0"?>
<h:html xmlns="http://www.w3.org/2002/xforms"
        xmlns:h="http://www.w3.org/1999/xhtml"
        xmlns:jr="http://openrosa.org/javarosa"
        xmlns:odk="http://www.opendatakit.org/xforms"
        xmlns:orx="http://openrosa.org/xforms"
        xmlns:xsd="http://www.w3.org/2001/XMLSchema">
    <h:head>
        <h:title>Form Title</h:title>
        <model>
            <!-- instances, binds, itext -->
        </model>
    </h:head>
    <h:body>
        <!-- form controls (inputs, selects, groups) -->
    </h:body>
</h:html>
```

### Hierarchy Summary

```
h:html
├── h:head
│   ├── h:title (required)
│   └── model
│       ├── instance (primary, required)
│       ├── instance (secondary, optional, for lookups)
│       ├── bind (one per data node)
│       └── itext (translations, optional)
└── h:body
    ├── input / select1 / select / upload / trigger / range
    └── group / repeat
```

---

## 2. Namespaces

| Prefix | URI | Purpose |
|--------|-----|---------|
| (default) | `http://www.w3.org/2002/xforms` | XForms elements |
| `h` | `http://www.w3.org/1999/xhtml` | XHTML wrapper |
| `jr` | `http://openrosa.org/javarosa` | JavaRosa extensions (preload, constraints) |
| `odk` | `http://www.opendatakit.org/xforms` | ODK-specific extensions |
| `orx` | `http://openrosa.org/xforms` | OpenRosa extensions |
| `xsd` | `http://www.w3.org/2001/XMLSchema` | XML Schema data types |
| `ev` | `http://www.w3.org/2001/xml-events` | XML Events (rarely used) |

---

## 3. Model Section

### Primary Instance (Required)

Defines the data structure for collected records.

```xml
<model odk:xforms-version="1.0.0">
    <instance>
        <data id="form_id" version="1">
            <!-- Form data elements go here -->
            <name/>
            <age/>
            <meta>
                <instanceID/>
            </meta>
        </data>
    </instance>
</model>
```

**Attributes:**
- `id` (required): Unique form identifier
- `version` (recommended): Form version for updates

### Secondary Instances (Optional)

Read-only lookup data for cascading selects, external data, etc.

```xml
<!-- Internal secondary instance -->
<instance id="countries">
    <root>
        <item><name>Kenya</name><code>KE</code></item>
        <item><name>Uganda</name><code>UG</code></item>
    </root>
</instance>

<!-- External CSV/XML reference -->
<instance id="cities" src="jr://file-csv/cities.csv"/>
```

### Binds

Connect data nodes to types, constraints, and logic.

```xml
<bind nodeset="/data/age"
      type="int"
      required="true()"
      constraint=". >= 0 and . <= 150"
      jr:constraintMsg="Age must be between 0 and 150"/>
```

See [Binding Attributes](#6-binding-attributes) for full reference.

---

## 4. Body Section

Contains the visible form controls organized in groups.

```xml
<h:body>
    <group ref="/data/demographics">
        <label>Demographics</label>
        <input ref="/data/demographics/name">
            <label>Name</label>
        </input>
    </group>
</h:body>
```

### Control-to-Data Mapping

- Every control has a `ref` attribute pointing to a data node
- The `ref` path must match a node in the primary instance
- A corresponding `<bind>` should exist for type/validation

---

## 5. Data Types

### Core Types

| Type | Description | Example Value |
|------|-------------|---------------|
| `string` | Text | `"Hello World"` |
| `int` | Integer | `42` |
| `decimal` | Decimal number | `3.14159` |
| `boolean` | True/false | `true`, `false`, `1`, `0` |
| `date` | Date (YYYY-MM-DD) | `2024-01-15` |
| `time` | Time (HH:MM:SS) | `14:30:00` |
| `dateTime` | Date + time with timezone | `2024-01-15T14:30:00.000+03:00` |

### ODK-Specific Types

| Type | Description | Format |
|------|-------------|--------|
| `geopoint` | GPS location | `lat lon altitude accuracy` (space-separated) |
| `geotrace` | Path/line | Semicolon-separated geopoints |
| `geoshape` | Polygon | Semicolon-separated geopoints (closed) |
| `binary` | File/image | URI reference |
| `barcode` | Barcode scan | String |

### Type in Bind

```xml
<bind nodeset="/data/location" type="geopoint"/>
<bind nodeset="/data/photo" type="binary"/>
<bind nodeset="/data/birth_date" type="date"/>
```

---

## 6. Binding Attributes

| Attribute | Type | Description |
|-----------|------|-------------|
| `nodeset` | XPath | Path to data node (required) |
| `type` | string | Data type (see above) |
| `required` | XPath boolean | `true()` or expression |
| `readonly` | XPath boolean | `true()` or expression |
| `relevant` | XPath boolean | Show/hide condition |
| `constraint` | XPath boolean | Validation rule |
| `calculate` | XPath | Auto-calculated value |
| `saveIncomplete` | XPath boolean | Save incomplete if true |

### JavaRosa Extensions (jr: prefix)

| Attribute | Description |
|-----------|-------------|
| `jr:constraintMsg` | Custom validation error message |
| `jr:requiredMsg` | Custom required field message |
| `jr:preload` | Preload type: `timestamp`, `date`, `property`, `uid` |
| `jr:preloadParams` | Preload parameter: `start`, `end`, `today`, `deviceid`, `username` |

### ODK Extensions (odk: prefix)

| Attribute | Description |
|-----------|-------------|
| `odk:length` | Max length for string fields |
| `odk:rows` | Number of rows for multiline input |

### Examples

```xml
<!-- Required field -->
<bind nodeset="/data/name" type="string" required="true()"/>

<!-- Conditional visibility -->
<bind nodeset="/data/spouse_name" type="string"
      relevant="/data/marital_status = 'married'"/>

<!-- Constraint with message -->
<bind nodeset="/data/age" type="int"
      constraint=". >= 18"
      jr:constraintMsg="Must be 18 or older"/>

<!-- Calculated field -->
<bind nodeset="/data/full_name" type="string"
      calculate="concat(/data/first_name, ' ', /data/last_name)"/>

<!-- Preloaded metadata -->
<bind nodeset="/data/start" type="dateTime"
      jr:preload="timestamp" jr:preloadParams="start"/>
```

---

## 7. Form Controls

### Input

For text, numbers, dates, and other typed input.

```xml
<input ref="/data/name">
    <label>What is your name?</label>
    <hint>Enter your full legal name</hint>
</input>
```

### Select1 (Single Choice)

Radio buttons or dropdown for single selection.

```xml
<select1 ref="/data/gender">
    <label>Gender</label>
    <item>
        <label>Male</label>
        <value>male</value>
    </item>
    <item>
        <label>Female</label>
        <value>female</value>
    </item>
</select1>
```

### Select (Multiple Choice)

Checkboxes for multiple selection. Values stored space-separated.

```xml
<select ref="/data/symptoms">
    <label>Select all symptoms</label>
    <item>
        <label>Fever</label>
        <value>fever</value>
    </item>
    <item>
        <label>Cough</label>
        <value>cough</value>
    </item>
</select>
```

### Upload

For capturing images, audio, video, or files.

```xml
<upload ref="/data/photo" mediatype="image/*">
    <label>Take a photo</label>
</upload>

<upload ref="/data/signature" mediatype="image/*" appearance="signature">
    <label>Sign here</label>
</upload>
```

### Trigger

Button that sets a value (often used for notes or acknowledgments).

```xml
<trigger ref="/data/acknowledged">
    <label>I acknowledge the terms</label>
</trigger>
```

### Range

Slider or numeric range input.

```xml
<range ref="/data/rating" start="1" end="10" step="1">
    <label>Rate your experience</label>
</range>
```

### Group

Container for organizing related questions.

```xml
<group ref="/data/contact_info" appearance="field-list">
    <label>Contact Information</label>
    <input ref="/data/contact_info/phone">
        <label>Phone</label>
    </input>
    <input ref="/data/contact_info/email">
        <label>Email</label>
    </input>
</group>
```

### Repeat

Repeating group for multiple entries.

```xml
<repeat nodeset="/data/children" jr:count="/data/num_children">
    <input ref="/data/children/name">
        <label>Child's name</label>
    </input>
    <input ref="/data/children/age">
        <label>Child's age</label>
    </input>
</repeat>
```

**Attributes:**
- `jr:count`: XPath expression for fixed repeat count
- `jr:noAddRemove`: Prevent user from adding/removing repeats

---

## 8. Appearances

Appearances modify how controls are displayed.

### Input Appearances

| Appearance | Effect |
|------------|--------|
| `multiline` | Textarea for long text |
| `numbers` | Numeric keyboard |
| `url` | URL keyboard |
| `ex:*` | External app launch |
| `masked` | Password-style input |

### Select Appearances

| Appearance | Effect |
|------------|--------|
| `minimal` | Dropdown/spinner |
| `compact` | Compact display |
| `compact-n` | n columns |
| `quickcompact` | Auto-advance on select |
| `autocomplete` | Searchable dropdown |
| `search` | Search with filter |
| `image-map` | Clickable image regions |
| `likert` | Likert scale |
| `no-buttons` | Hide radio/checkbox buttons |

### Group Appearances

| Appearance | Effect |
|------------|--------|
| `field-list` | Show all questions on one screen |
| `table-list` | Table-like display |
| `horizontal` | Horizontal layout |

### Usage

```xml
<input ref="/data/notes" appearance="multiline">
    <label>Additional notes</label>
</input>

<select1 ref="/data/country" appearance="search">
    <label>Select country</label>
    <!-- items -->
</select1>

<group ref="/data/section1" appearance="field-list">
    <!-- grouped questions shown together -->
</group>
```

---

## 9. Translations (itext)

Multi-language support using the itext system.

### Structure

```xml
<model>
    <itext>
        <translation lang="en" default="true()">
            <text id="q1_label">
                <value>What is your name?</value>
            </text>
            <text id="q1_hint">
                <value>Enter full name</value>
            </text>
        </translation>
        <translation lang="sw">
            <text id="q1_label">
                <value>Jina lako ni nani?</value>
            </text>
            <text id="q1_hint">
                <value>Ingiza jina kamili</value>
            </text>
        </translation>
    </itext>
</model>
```

### Usage in Controls

```xml
<input ref="/data/name">
    <label ref="jr:itext('q1_label')"/>
    <hint ref="jr:itext('q1_hint')"/>
</input>
```

### Media in itext

```xml
<text id="q1_label">
    <value>What do you see?</value>
    <value form="image">jr://images/picture.jpg</value>
    <value form="audio">jr://audio/question.mp3</value>
    <value form="video">jr://video/demo.mp4</value>
</text>
```

---

## 10. XPath Functions

### Standard XPath 1.0

| Function | Description |
|----------|-------------|
| `concat(a, b, ...)` | Concatenate strings |
| `string-length(s)` | Length of string |
| `substring(s, start, len)` | Extract substring |
| `contains(s, search)` | Check if contains |
| `starts-with(s, prefix)` | Check prefix |
| `normalize-space(s)` | Trim whitespace |
| `translate(s, from, to)` | Character replacement |
| `sum(nodeset)` | Sum numeric values |
| `count(nodeset)` | Count nodes |
| `position()` | Current position in repeat |
| `last()` | Last position in repeat |
| `not(expr)` | Boolean negation |
| `true()` / `false()` | Boolean constants |
| `number(s)` | Convert to number |
| `string(n)` | Convert to string |
| `floor(n)` / `ceiling(n)` | Round down/up |
| `round(n)` | Round to nearest |

### ODK/JavaRosa Extensions

| Function | Description |
|----------|-------------|
| `uuid()` | Generate UUID |
| `now()` | Current datetime |
| `today()` | Current date |
| `date(s)` | Parse date string |
| `format-date(d, fmt)` | Format date |
| `format-date-time(dt, fmt)` | Format datetime |
| `coalesce(a, b)` | Return first non-empty |
| `if(cond, then, else)` | Conditional |
| `selected(multi, val)` | Check if value in multi-select |
| `selected-at(multi, n)` | Get nth selected value |
| `count-selected(multi)` | Count selected values |
| `jr:choice-name(val, ref)` | Get label for value |
| `indexed-repeat(ref, repeat, idx)` | Access repeat by index |
| `distance(gp1, gp2)` | Distance between geopoints |
| `area(geoshape)` | Area of polygon |
| `regex(s, pattern)` | Regex match |
| `int(n)` | Truncate to integer |
| `random()` | Random number 0-1 |
| `once(expr)` | Evaluate only once |
| `pulldata(instance, col, key_col, key)` | Lookup from secondary instance |

### Examples

```xml
<!-- Calculate age from birthdate -->
<bind nodeset="/data/age" type="int"
      calculate="int((today() - /data/birthdate) div 365.25)"/>

<!-- Full name from parts -->
<bind nodeset="/data/full_name" type="string"
      calculate="concat(/data/first, ' ', /data/last)"/>

<!-- Conditional calculation -->
<bind nodeset="/data/discount" type="decimal"
      calculate="if(/data/member = 'yes', /data/price * 0.1, 0)"/>

<!-- Instance ID -->
<bind nodeset="/data/meta/instanceID" type="string" readonly="true()"
      calculate="concat('uuid:', uuid())"/>

<!-- Check multi-select -->
<bind nodeset="/data/show_fever_questions" type="string"
      relevant="selected(/data/symptoms, 'fever')"/>
```

---

## 11. Metadata

Standard metadata fields for form submissions.

### Recommended Structure

```xml
<instance>
    <data id="form_id" version="1">
        <start/>
        <end/>
        <today/>
        <deviceid/>
        <username/>
        <!-- form fields -->
        <meta>
            <instanceID/>
            <instanceName/>
        </meta>
    </data>
</instance>
```

### Standard Binds

```xml
<!-- Timestamps -->
<bind nodeset="/data/start" type="dateTime"
      jr:preload="timestamp" jr:preloadParams="start"/>
<bind nodeset="/data/end" type="dateTime"
      jr:preload="timestamp" jr:preloadParams="end"/>
<bind nodeset="/data/today" type="date"
      jr:preload="date" jr:preloadParams="today"/>

<!-- Device/user info -->
<bind nodeset="/data/deviceid" type="string"
      jr:preload="property" jr:preloadParams="deviceid"/>
<bind nodeset="/data/username" type="string"
      jr:preload="property" jr:preloadParams="username"/>

<!-- Instance ID (required for submissions) -->
<bind nodeset="/data/meta/instanceID" type="string" readonly="true()"
      calculate="concat('uuid:', uuid())"/>

<!-- Instance name (for display in lists) -->
<bind nodeset="/data/meta/instanceName" type="string"
      calculate="concat('Survey: ', /data/respondent_name)"/>
```

---

## 12. Common Patterns

### Cascading Selects

```xml
<!-- Secondary instance with data -->
<instance id="districts">
    <root>
        <item><region>central</region><name>Kampala</name></item>
        <item><region>central</region><name>Wakiso</name></item>
        <item><region>eastern</region><name>Jinja</name></item>
    </root>
</instance>

<!-- Region select -->
<select1 ref="/data/region">
    <label>Region</label>
    <item><label>Central</label><value>central</value></item>
    <item><label>Eastern</label><value>eastern</value></item>
</select1>

<!-- Filtered district select -->
<select1 ref="/data/district">
    <label>District</label>
    <itemset nodeset="instance('districts')/root/item[region = /data/region]">
        <value ref="name"/>
        <label ref="name"/>
    </itemset>
</select1>
```

### Skip Logic

```xml
<!-- Show follow-up only if answer is yes -->
<bind nodeset="/data/has_children" type="string"/>
<bind nodeset="/data/num_children" type="int"
      relevant="/data/has_children = 'yes'"/>
```

### Validation with Custom Message

```xml
<bind nodeset="/data/phone" type="string"
      constraint="regex(., '^[0-9]{10}$')"
      jr:constraintMsg="Phone must be exactly 10 digits"/>
```

### Read-only Calculated Field

```xml
<bind nodeset="/data/bmi" type="decimal" readonly="true()"
      calculate="round(/data/weight div (/data/height * /data/height) * 100) div 100"/>
```

### Required with Condition

```xml
<!-- Required only if other field has value -->
<bind nodeset="/data/other_specify" type="string"
      required="/data/choice = 'other'"/>
```

---

## 13. Validation Checklist

Use this checklist when generating or validating XForm XML.

### Structure
- [ ] Root element is `<h:html>` with correct namespaces
- [ ] `<h:head>` contains `<h:title>` and `<model>`
- [ ] `<model>` contains at least one `<instance>`
- [ ] Primary instance has `id` attribute
- [ ] `<h:body>` contains form controls

### Data Consistency
- [ ] Every control `ref` points to existing instance node
- [ ] Every `<bind>` nodeset points to existing instance node
- [ ] XPath expressions use correct paths starting with `/data/`
- [ ] Group refs match their position in instance hierarchy

### Binds
- [ ] Type attribute uses valid XForms/ODK type
- [ ] Boolean expressions use `true()` / `false()` not `true` / `false`
- [ ] Constraint expressions return boolean
- [ ] Calculate expressions return appropriate type

### Controls
- [ ] Select items have both `<label>` and `<value>`
- [ ] Groups with children have corresponding instance structure
- [ ] Repeats use `nodeset` not `ref`

### Metadata
- [ ] `<meta><instanceID/></meta>` exists in instance
- [ ] instanceID bind has `calculate="concat('uuid:', uuid())"`

---

## Builder-Specific Notes

> This section documents ODK Form Builder-specific implementations and deviations.

### Document Structure (Implemented)

```
h:html (with all namespaces)
├── h:head
│   ├── h:title
│   └── model (odk:xforms-version="1.0.0")
│       ├── instance (primary)
│       │   └── data (id, version)
│       │       ├── start, end, today, username
│       │       ├── meta/instanceID
│       │       └── [user-created elements]
│       └── bind elements
└── h:body
    └── group / input / select1 / select
```

### Bind Attributes

| Attribute | Status | Notes |
|-----------|--------|-------|
| `nodeset` | Implemented | Path to data node |
| `type` | Implemented | All data types supported |
| `required` | Implemented | Uses `true()` / `false()` |
| `readonly` | Implemented | For system fields |
| `calculate` | Partial | Only for instanceID |
| `jr:preload` | Implemented | timestamp, date, property |
| `jr:preloadParams` | Implemented | start, end, today, username |
| `relevant` | Not implemented | Skip logic |
| `constraint` | Not implemented | Validation rules |
| `jr:constraintMsg` | Not implemented | Error messages |
| `jr:requiredMsg` | Not implemented | Required messages |

### Form Controls

| Control | Status | Notes |
|---------|--------|-------|
| `<input>` | Implemented | With label, hint |
| `<select1>` | Implemented | Single choice with predefined + custom options |
| `<select>` | Implemented | Multiple choice with predefined + custom options |
| `<group>` | Implemented | With `appearance="field-list"`, up to 4 levels |
| `<repeat>` | Not implemented | Repeating groups |
| `<upload>` | Not implemented | File/image capture |
| `<trigger>` | Not implemented | Button/acknowledge |
| `<range>` | Not implemented | Slider input |
| `<itemset>` | Not implemented | Dynamic options from secondary instance |

### Data Types

| Type | Status | Notes |
|------|--------|-------|
| `string` | Implemented | Default type |
| `int` | Implemented | Integer numbers |
| `decimal` | Implemented | Decimal numbers |
| `date` | Implemented | Date only |
| `dateTime` | Implemented | Date + time (system fields) |
| `time` | Implemented | Time only |
| `geopoint` | Implemented | GPS location |
| `barcode` | Implemented | Barcode scan |
| `binary` | Implemented | File/image |
| `boolean` | Not implemented | True/false |
| `geotrace` | Not implemented | Path/line |
| `geoshape` | Not implemented | Polygon |

### System Metadata (Implemented)

```xml
<!-- Auto-generated in every form -->
<start/>    <!-- jr:preload="timestamp" jr:preloadParams="start" -->
<end/>      <!-- jr:preload="timestamp" jr:preloadParams="end" -->
<today/>    <!-- jr:preload="date" jr:preloadParams="today" -->
<username/> <!-- jr:preload="property" jr:preloadParams="username" -->
<meta>
    <instanceID/> <!-- calculate="concat('uuid:', uuid())" -->
</meta>
```

### Custom Attributes (Non-spec)

The builder adds custom attributes for internal use:

| Attribute | Location | Purpose |
|-----------|----------|---------|
| `data-odk-code` | label | Display code `[N]` |
| `data-odk-title` | label | Element title |
| `data-odk-instance="primary"` | instance | Mark primary instance |
| `option` | bind | Track select option index |

### Planned Features

| Feature | Priority | Spec Reference |
|---------|----------|----------------|
| Skip logic (`relevant`) | High | Section 6 |
| Repeats | High | Section 7 |
| Constraints | Medium | Section 6 |
| User calculations | Medium | Section 6, 10 |
| Appearances | Medium | Section 8 |
| Cascading selects | Low | Section 12 |
| itext translations | Low | Section 9 |
| Media attachments | Low | Section 9 |

### Known Limitations

1. No repeat groups - cannot create dynamic lists
2. No skip logic - all questions always visible
3. No validation constraints - only required/optional
4. No user-defined calculations
5. No secondary instances for lookups
6. No cascading/filtered selects
7. Limited to `field-list` appearance for groups
8. No itext - single language only
9. No media in labels (images, audio, video)

---

*Last updated: 2026-01-26*
*Spec source: https://getodk.github.io/xforms-spec/*
